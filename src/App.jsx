import React from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import CreatorStudio from './pages/CreatorStudio';
import RecipientView from './pages/RecipientView';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<CreatorStudio />} />
        <Route path="/open/:id" element={<RecipientView />} />
        <Route path="/wish/:id" element={<RecipientView />} />
        <Route
          path="*"
          element={
            <div className="flex min-h-screen items-center justify-center bg-[#FAF7F2] px-6 text-center">
              <p className="font-serif-editorial text-xl text-[#5C5046]">
                This page could not be found.
              </p>
            </div>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
