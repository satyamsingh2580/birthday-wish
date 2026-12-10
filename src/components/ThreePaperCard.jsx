import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { getTheme } from '../constants/themes';
import { buildCardTexture } from '../utils/buildCardTexture';

const IRON_MS = 3000;
const CARD_W = 3.0;
const CARD_H = 4.1;
const SEG_W = 96;
const SEG_H = 132;

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
const easeOutCubic = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);

function computeCreaseOffsets(bx, by) {
  const n1 = Math.sin(bx * 2.5 + by * 1.9 + 0.4);
  const n2 = Math.cos(bx * 4.1 - by * 3.3 + 1.2);
  const n3 = Math.sin(bx * 6.8 + by * 5.7 - 0.7);
  const n4 = Math.cos(bx * 10.2 - by * 8.9 + 2.1);

  const r1 = 1 - Math.abs(n1);
  const r2 = 1 - Math.abs(n2);
  const r3 = 1 - Math.abs(n3);

  const z =
    0.08 +
    r1 * 0.28 +
    r2 * 0.16 +
    r3 * 0.08 +
    Math.abs(n4) * 0.04 +
    Math.sin(bx * 1.4) * Math.cos(by * 1.2) * 0.1;

  const distNorm = Math.hypot(bx / (CARD_W * 0.5), by / (CARD_H * 0.5));
  const bunchFactor = 0.18 + 0.08 * distNorm;
  const dx = -bx * bunchFactor + n2 * 0.065 + n3 * 0.028;
  const dy = -by * bunchFactor + n1 * 0.075 + n4 * 0.028;

  return { dx, dy, dz: z };
}

function createOrganicWaxGeometry() {
  const geo = new THREE.CylinderGeometry(0.142, 0.168, 0.044, 48, 1);
  geo.rotateX(Math.PI / 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const angle = Math.atan2(y, x);
    const r = Math.hypot(x, y);
    const wobble =
      1 +
      0.055 * Math.sin(angle * 3 + 0.7) +
      0.035 * Math.cos(angle * 5 - 1.1) +
      0.02 * Math.sin(angle * 7 + 2.0);
    pos.setX(i, x * wobble);
    pos.setY(i, y * wobble);
    // Subtle raised poured-wax outer rim lip on front face
    if (z > 0.01 && r > 0.095) {
      pos.setZ(i, z + 0.008);
    }
  }
  geo.computeVertexNormals();
  return geo;
}

export default function ThreePaperCard({
  recipientName = '',
  senderName = '',
  message = '',
  themeId = 'parchment',
  font = 'editorial',
  createdAt,
  stickers = [],
  replayKey = 0,
  onIronComplete,
}) {
  const mountRef = useRef(null);
  const onCompleteRef = useRef(onIronComplete);
  onCompleteRef.current = onIronComplete;

  const [stage, setStage] = useState('crumpled'); // 'crumpled' | 'ironing' | 'flat'
  const startUnfoldRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return undefined;

    setStage('crumpled');

    let disposed = false;
    let rafId = null;

    // 1. Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    // 2. Scene & Camera
    const scene = new THREE.Scene();
    const width = container.clientWidth || 420;
    const height = container.clientHeight || 540;
    renderer.setSize(width, height, false);

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 30);
    camera.position.set(0, -0.35, 8.2);
    camera.lookAt(0, 0, 0);

    // 3. Lighting
    const ambient = new THREE.AmbientLight(0xfff1f2, 0.72);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfff8f0, 1.85);
    keyLight.position.set(2.4, 3.6, 6.2);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 2048;
    keyLight.shadow.mapSize.height = 2048;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 16;
    keyLight.shadow.camera.left = -3.2;
    keyLight.shadow.camera.right = 3.2;
    keyLight.shadow.camera.top = 3.6;
    keyLight.shadow.camera.bottom = -3.6;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xfda4af, 0.45);
    rimLight.position.set(-3.2, -2.0, 3.5);
    scene.add(rimLight);

    const sweepLight = new THREE.PointLight(0xfff1f2, 0, 3.5, 2);
    sweepLight.position.set(0, 2.2, 1.1);
    scene.add(sweepLight);

    // 4. Matte shadow-receiving surface
    const floorGeo = new THREE.PlaneGeometry(14, 14);
    const floorMat = new THREE.ShadowMaterial({ opacity: 0.48 });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.position.set(0, 0, -0.08);
    floorMesh.receiveShadow = true;
    scene.add(floorMesh);

    // 5. Subtle Crimson Depth Motes (THREE.Points, #7f1d1d)
    const moteCount = 48;
    const moteGeo = new THREE.BufferGeometry();
    const motePos = new Float32Array(moteCount * 3);
    const moteVel = new Float32Array(moteCount * 2);
    for (let i = 0; i < moteCount; i += 1) {
      motePos[i * 3] = (Math.random() - 0.5) * 7.5;
      motePos[i * 3 + 1] = (Math.random() - 0.5) * 8.5;
      motePos[i * 3 + 2] = -0.5 - Math.random() * 1.4;
      moteVel[i * 2] = (Math.random() - 0.5) * 0.0018;
      moteVel[i * 2 + 1] = 0.001 + Math.random() * 0.0022;
    }
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
    const moteMat = new THREE.PointsMaterial({
      color: 0x7f1d1d,
      size: 0.055,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
    });
    const motePoints = new THREE.Points(moteGeo, moteMat);
    scene.add(motePoints);

    // 6. Card Group
    const cardGroup = new THREE.Group();
    scene.add(cardGroup);

    const paperGeo = new THREE.PlaneGeometry(CARD_W, CARD_H, SEG_W, SEG_H);
    const posAttr = paperGeo.attributes.position;
    const basePositions = new Float32Array(posAttr.array);
    const creaseOffsets = new Float32Array(posAttr.count * 3);

    let sealAnchorIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < posAttr.count; i += 1) {
      const bx = basePositions[i * 3];
      const by = basePositions[i * 3 + 1];
      const { dx, dy, dz } = computeCreaseOffsets(bx, by);
      creaseOffsets[i * 3] = dx;
      creaseOffsets[i * 3 + 1] = dy;
      creaseOffsets[i * 3 + 2] = dz;

      const d = Math.hypot(bx - 0, by - -1.68);
      if (d < bestDist) {
        bestDist = d;
        sealAnchorIdx = i;
      }
    }

    const paperMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.86,
      metalness: 0.02,
      side: THREE.DoubleSide,
    });

    const paperMesh = new THREE.Mesh(paperGeo, paperMat);
    paperMesh.castShadow = true;
    paperMesh.receiveShadow = true;
    cardGroup.add(paperMesh);

    // 350gsm Cardstock Edge Thickness Mesh (tinted to match theme paper / graphite on Obsidian)
    const activeTheme = getTheme(themeId);
    const edgeGeo = new THREE.BoxGeometry(CARD_W, CARD_H, 0.024);
    const edgeMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(activeTheme.edgeColor || activeTheme.swatch || '#FBF6EC'),
      roughness: 0.85,
      metalness: 0.04,
      transparent: true,
      opacity: 0,
    });
    const edgeMesh = new THREE.Mesh(edgeGeo, edgeMat);
    edgeMesh.position.set(0, 0, -0.013);
    edgeMesh.castShadow = true;
    cardGroup.add(edgeMesh);

    // Poured Wax Seal Mesh (#7f1d1d, clearcoat gloss, zero symbols)
    const waxGeo = createOrganicWaxGeometry();
    const waxMat = new THREE.MeshPhysicalMaterial({
      color: 0x7f1d1d,
      emissive: new THREE.Color(0x220404),
      emissiveIntensity: 0.35,
      roughness: 0.2,
      metalness: 0.06,
      clearcoat: 0.92,
      clearcoatRoughness: 0.12,
    });
    const waxMesh = new THREE.Mesh(waxGeo, waxMat);
    waxMesh.castShadow = true;
    waxMesh.receiveShadow = true;
    cardGroup.add(waxMesh);

    // Precompute ~8% residual crease normals for unfolded cardstock
    const crumpledNormals = new Float32Array(posAttr.count * 3);
    for (let i = 0; i < posAttr.count; i += 1) {
      const bx = basePositions[i * 3];
      const by = basePositions[i * 3 + 1];
      posAttr.setXYZ(i, bx, by, creaseOffsets[i * 3 + 2] * 0.28);
    }
    paperGeo.computeVertexNormals();
    crumpledNormals.set(paperGeo.attributes.normal.array);

    const applyPaperState = (progress) => {
      const sweepY = 2.45 - progress * 4.9;
      for (let i = 0; i < posAttr.count; i += 1) {
        const bx = basePositions[i * 3];
        const by = basePositions[i * 3 + 1];
        const bz = basePositions[i * 3 + 2];

        const localFlat = clamp((by - sweepY) / 0.78, 0, 1);
        const localCrumple = 1 - localFlat;

        posAttr.setXYZ(
          i,
          bx + creaseOffsets[i * 3] * localCrumple,
          by + creaseOffsets[i * 3 + 1] * localCrumple,
          bz + creaseOffsets[i * 3 + 2] * localCrumple
        );
      }
      posAttr.needsUpdate = true;
      paperGeo.computeVertexNormals();

      if (progress >= 1) {
        const normAttr = paperGeo.attributes.normal;
        for (let i = 0; i < normAttr.count; i += 1) {
          const nx = crumpledNormals[i * 3] * 0.08;
          const ny = crumpledNormals[i * 3 + 1] * 0.08;
          const nz = 0.92 + crumpledNormals[i * 3 + 2] * 0.08;
          const len = Math.hypot(nx, ny, nz) || 1;
          normAttr.setXYZ(i, nx / len, ny / len, nz / len);
        }
        normAttr.needsUpdate = true;
      }

      edgeMat.opacity = clamp((progress - 0.84) / 0.16, 0, 1);

      const sx = posAttr.getX(sealAnchorIdx);
      const sy = posAttr.getY(sealAnchorIdx);
      const sz = posAttr.getZ(sealAnchorIdx);
      waxMesh.position.set(sx, sy, sz + 0.021);

      if (progress > 0 && progress < 1) {
        sweepLight.position.set(0, sweepY, 1.05);
        sweepLight.intensity = Math.sin(progress * Math.PI) * 1.4;
      } else {
        sweepLight.intensity = 0;
      }
    };

    applyPaperState(0);

    const targetTilt = { rx: 0.05, ry: 0 };
    const currentTilt = { rx: 0.05, ry: 0 };
    let isFlat = false;
    let ironStart = null;
    let completedFired = false;

    startUnfoldRef.current = () => {
      if (ironStart === null && !isFlat) {
        ironStart = performance.now();
        setStage('ironing');
      }
    };

    const updateTiltFromClient = (clientX, clientY) => {
      if (!isFlat) return;
      const rect = container.getBoundingClientRect();
      const nx = clamp((clientX - rect.left) / rect.width, 0, 1) - 0.5;
      const ny = clamp((clientY - rect.top) / rect.height, 0, 1) - 0.5;
      targetTilt.ry = nx * 0.2;
      targetTilt.rx = 0.05 - ny * 0.16;
    };

    const handlePointerMove = (e) => {
      updateTiltFromClient(e.clientX, e.clientY);
    };

    const handleTouchMove = (e) => {
      if (!isFlat || e.touches.length === 0) return;
      updateTiltFromClient(e.touches[0].clientX, e.touches[0].clientY);
    };

    const resetTilt = () => {
      targetTilt.rx = 0.05;
      targetTilt.ry = 0;
    };

    container.addEventListener('pointermove', handlePointerMove);
    container.addEventListener('pointerleave', resetTilt);
    container.addEventListener('pointerup', resetTilt);
    container.addEventListener('touchmove', handleTouchMove, { passive: true });
    container.addEventListener('touchend', resetTilt);
    container.addEventListener('touchcancel', resetTilt);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(1, Math.floor(entry.contentRect.width));
        const h = Math.max(1, Math.floor(entry.contentRect.height));
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
      }
    });
    resizeObserver.observe(container);

    let colorTex = null;
    let bumpTex = null;

    const animate = (now) => {
      if (disposed) return;

      // Drift crimson depth motes & apply tilt parallax
      const mPos = moteGeo.attributes.position;
      for (let i = 0; i < moteCount; i += 1) {
        let mx = mPos.getX(i) + moteVel[i * 2];
        let my = mPos.getY(i) + moteVel[i * 2 + 1];
        if (my > 4.4) my = -4.4;
        if (mx > 3.8) mx = -3.8;
        if (mx < -3.8) mx = 3.8;
        mPos.setXY(i, mx, my);
      }
      mPos.needsUpdate = true;

      if (ironStart !== null && !isFlat) {
        const elapsed = now - ironStart;
        const rawT = clamp(elapsed / IRON_MS, 0, 1);
        const eased = easeOutCubic(rawT);
        applyPaperState(eased);

        if (rawT >= 1) {
          isFlat = true;
          setStage('flat');
          if (!completedFired) {
            completedFired = true;
            onCompleteRef.current?.();
          }
        }
      }

      if (isFlat) {
        currentTilt.rx += (targetTilt.rx - currentTilt.rx) * 0.08;
        currentTilt.ry += (targetTilt.ry - currentTilt.ry) * 0.08;
        cardGroup.rotation.x = currentTilt.rx;
        cardGroup.rotation.y = currentTilt.ry;
        motePoints.position.x = -currentTilt.ry * 0.45;
        motePoints.position.y = currentTilt.rx * 0.45;
      } else {
        cardGroup.rotation.x = 0.08;
        cardGroup.rotation.y = -0.04;
      }

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    buildCardTexture({
      recipientName,
      senderName,
      message,
      themeId,
      font,
      createdAt,
      stickers,
      maxAnisotropy: renderer.capabilities.getMaxAnisotropy(),
    }).then(({ colorTexture, bumpTexture }) => {
      if (disposed) {
        colorTexture.dispose();
        bumpTexture.dispose();
        return;
      }
      colorTex = colorTexture;
      bumpTex = bumpTexture;
      paperMat.map = colorTexture;
      paperMat.bumpMap = bumpTexture;
      paperMat.bumpScale = 0.016;
      paperMat.roughnessMap = bumpTexture;
      paperMat.needsUpdate = true;

      rafId = requestAnimationFrame(animate);
    });

    return () => {
      disposed = true;
      if (rafId) cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      container.removeEventListener('pointermove', handlePointerMove);
      container.removeEventListener('pointerleave', resetTilt);
      container.removeEventListener('pointerup', resetTilt);
      container.removeEventListener('touchmove', handleTouchMove);
      container.removeEventListener('touchend', resetTilt);
      container.removeEventListener('touchcancel', resetTilt);

      paperGeo.dispose();
      paperMat.dispose();
      edgeGeo.dispose();
      edgeMat.dispose();
      waxGeo.dispose();
      waxMat.dispose();
      floorGeo.dispose();
      floorMat.dispose();
      moteGeo.dispose();
      moteMat.dispose();
      if (colorTex) colorTex.dispose();
      if (bumpTex) bumpTex.dispose();
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [recipientName, senderName, message, themeId, font, createdAt, stickers, replayKey]);

  return (
    <div className="relative w-full">
      <div
        ref={mountRef}
        onClick={() => stage === 'crumpled' && startUnfoldRef.current?.()}
        className={`relative mx-auto w-full aspect-[4/5] touch-pan-y ${
          stage === 'crumpled' ? 'cursor-pointer' : ''
        }`}
        aria-label="3D Birthday Card"
      />
      {stage === 'crumpled' && (
        <p className="mt-1 text-center text-xs font-medium uppercase tracking-[0.22em] text-[#F5E6E8]/80 animate-pulse">
          Tap to Unfold
        </p>
      )}
    </div>
  );
}
