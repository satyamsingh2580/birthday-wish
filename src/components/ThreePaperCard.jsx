import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { buildCardTexture } from '../utils/buildCardTexture';

const HOLD_MS = 800;
const IRON_MS = 3000;
const CARD_W = 3.0;
const CARD_H = 4.1;
const SEG_W = 96;
const SEG_H = 132;

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
const easeOutCubic = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);

/**
 * Multi-octave ridged crease math for realistic 3D crumpled paper peaks & valleys.
 */
function computeCreaseOffsets(bx, by) {
  const n1 = Math.sin(bx * 2.5 + by * 1.9 + 0.4);
  const n2 = Math.cos(bx * 4.1 - by * 3.3 + 1.2);
  const n3 = Math.sin(bx * 6.8 + by * 5.7 - 0.7);
  const n4 = Math.cos(bx * 10.2 - by * 8.9 + 2.1);

  // Ridged folds: 1 - |sin| creates sharp crease ridges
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

  // Inward-bunched edges & corners for true 3D crumpled volume
  const distNorm = Math.hypot(bx / (CARD_W * 0.5), by / (CARD_H * 0.5));
  const bunchFactor = 0.18 + 0.08 * distNorm;
  const dx = -bx * bunchFactor + n2 * 0.065 + n3 * 0.028;
  const dy = -by * bunchFactor + n1 * 0.075 + n4 * 0.028;

  return { dx, dy, dz: z };
}

function createOrganicWaxGeometry() {
  const geo = new THREE.CylinderGeometry(0.145, 0.165, 0.044, 40, 1);
  geo.rotateX(Math.PI / 2); // Align cylinder axis with +Z (facing camera)
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const angle = Math.atan2(y, x);
    const wobble =
      1 +
      0.045 * Math.sin(angle * 3 + 0.7) +
      0.03 * Math.cos(angle * 5 - 1.1);
    pos.setX(i, x * wobble);
    pos.setY(i, y * wobble);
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
  stickers = [],
  replayKey = 0,
  onIronComplete,
}) {
  const mountRef = useRef(null);
  const onCompleteRef = useRef(onIronComplete);
  onCompleteRef.current = onIronComplete;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return undefined;

    let disposed = false;
    let rafId = null;
    let holdTimer = null;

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

    // 3. Lighting (overhead key light with soft shadows + warm rim fill)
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

    // Subtle pressing highlight light that sweeps top-to-bottom during ironing
    const sweepLight = new THREE.PointLight(0xfff1f2, 0, 3.5, 2);
    sweepLight.position.set(0, 2.2, 1.1);
    scene.add(sweepLight);

    // 4. Matte shadow-receiving surface blending into the dark-crimson vignette
    const floorGeo = new THREE.PlaneGeometry(14, 14);
    const floorMat = new THREE.ShadowMaterial({ opacity: 0.48 });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.position.set(0, 0, -0.06);
    floorMesh.receiveShadow = true;
    scene.add(floorMesh);

    // 5. Card Group (for gentle post-ironing 3D pointer tilt)
    const cardGroup = new THREE.Group();
    scene.add(cardGroup);

    // Dense 3D Paper Geometry
    const paperGeo = new THREE.PlaneGeometry(CARD_W, CARD_H, SEG_W, SEG_H);
    const posAttr = paperGeo.attributes.position;
    const basePositions = new Float32Array(posAttr.array);
    const creaseOffsets = new Float32Array(posAttr.count * 3);

    // Find the vertex closest to the wax seal anchor (0, -1.68)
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

    // Plain Solid Dark-Red 3D Wax Seal Mesh (#7f1d1d, low roughness 0.26, zero symbols)
    const waxGeo = createOrganicWaxGeometry();
    const waxMat = new THREE.MeshStandardMaterial({
      color: 0x7f1d1d,
      roughness: 0.26,
      metalness: 0.06,
    });
    const waxMesh = new THREE.Mesh(waxGeo, waxMat);
    waxMesh.castShadow = true;
    waxMesh.receiveShadow = true;
    cardGroup.add(waxMesh);

    // Precompute crumpled normals at ~8% relief so flat card retains faint paper-fold memory
    const crumpledNormals = new Float32Array(posAttr.count * 3);
    for (let i = 0; i < posAttr.count; i += 1) {
      const bx = basePositions[i * 3];
      const by = basePositions[i * 3 + 1];
      posAttr.setXYZ(i, bx, by, creaseOffsets[i * 3 + 2] * 0.28);
    }
    paperGeo.computeVertexNormals();
    crumpledNormals.set(paperGeo.attributes.normal.array);

    // Helper to apply vertex displacement for progress in [0, 1]
    const applyPaperState = (progress) => {
      const sweepY = 2.45 - progress * 4.9; // +2.45 (top) -> -2.45 (bottom)
      for (let i = 0; i < posAttr.count; i += 1) {
        const bx = basePositions[i * 3];
        const by = basePositions[i * 3 + 1];
        const bz = basePositions[i * 3 + 2];

        // Above sweepY, localCrumple relaxes smoothly to 0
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

      // Retain ~8% subtle crease-line normal relief when flat (z = 0)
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

      // Pin the 3D wax seal to the bottom-center paper vertex
      const sx = posAttr.getX(sealAnchorIdx);
      const sy = posAttr.getY(sealAnchorIdx);
      const sz = posAttr.getZ(sealAnchorIdx);
      waxMesh.position.set(sx, sy, sz + 0.02);

      // Update pressing highlight light
      if (progress > 0 && progress < 1) {
        sweepLight.position.set(0, sweepY, 1.05);
        sweepLight.intensity = Math.sin(progress * Math.PI) * 1.4;
      } else {
        sweepLight.intensity = 0;
      }
    };

    // Start in fully crumpled state (progress = 0)
    applyPaperState(0);

    // Subtle pointer tilt state after ironing
    const targetTilt = { rx: 0.06, ry: 0 };
    const currentTilt = { rx: 0.06, ry: 0 };
    let isFlat = false;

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

    // ResizeObserver for crisp responsive rendering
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
    let ironStart = null;
    let completedFired = false;

    const animate = (now) => {
      if (disposed) return;

      if (ironStart !== null && !isFlat) {
        const elapsed = now - ironStart;
        const rawT = clamp(elapsed / IRON_MS, 0, 1);
        const eased = easeOutCubic(rawT);
        applyPaperState(eased);

        if (rawT >= 1) {
          isFlat = true;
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
      } else {
        cardGroup.rotation.x = 0.08;
        cardGroup.rotation.y = -0.04;
      }

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    // Build High-DPI Card Texture after fonts load, then start 0.8s hold + 3.0s sweep
    buildCardTexture({
      recipientName,
      senderName,
      message,
      themeId,
      font,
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

      holdTimer = setTimeout(() => {
        if (!disposed) {
          ironStart = performance.now();
        }
      }, HOLD_MS);
    });

    return () => {
      disposed = true;
      if (holdTimer) clearTimeout(holdTimer);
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
      waxGeo.dispose();
      waxMat.dispose();
      floorGeo.dispose();
      floorMat.dispose();
      if (colorTex) colorTex.dispose();
      if (bumpTex) bumpTex.dispose();
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [recipientName, senderName, message, themeId, font, stickers, replayKey]);

  return (
    <div
      ref={mountRef}
      className="relative mx-auto w-full aspect-[4/5] touch-pan-y"
      aria-label="3D Birthday Card"
    />
  );
}
