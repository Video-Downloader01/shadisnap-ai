import React, { Suspense, lazy } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import ShadiSnapLoader from "./components/ShadiSnapLoader";

// Code-Split Lazy Loading for Ultra-Fast Mobile & Desktop Load Speed
const LandingPage = lazy(() => import("./pages/LandingPage"));
const LiveDemo = lazy(() => import("./pages/LiveDemo"));
const SuperAdmin = lazy(() => import("./pages/SuperAdmin"));
const StudioHome = lazy(() => import("./pages/StudioHome"));
const WeddingControl = lazy(() => import("./pages/WeddingControl"));
const GuestPortal = lazy(() => import("./pages/GuestPortal"));

function RestrictedPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#05070E] px-4 text-center">
      <p className="font-mono text-xs font-bold tracking-widest text-rose-400">404 • RESTRICTED</p>
      <h1 className="font-royal-serif mt-2 text-2xl font-bold text-white">Page Not Found</h1>
      <a
        href="/"
        className="mt-5 rounded-xl border border-[#FFD54F]/40 bg-[#FFD54F]/10 px-5 py-2.5 text-xs font-bold text-[#FFD54F] hover:bg-[#FFD54F]/20"
      >
        Return Home
      </a>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<ShadiSnapLoader fullScreen label="ShadiSnap AI" sublabel="Loading..." />}>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/demo" element={<LiveDemo />} />

          {/* Secret Case-Sensitive Super Admin HQ (Blocks /ADMIN, /Admin, /admin!) */}
          <Route path="/hq-nexaflow" caseSensitive element={<SuperAdmin />} />

          {/* Private Per-Studio SaaS Dashboard (Case-Sensitive) */}
          <Route path="/s/:studioId" caseSensitive element={<StudioHome />} />
          <Route path="/s/:studioId/wedding/:id" caseSensitive element={<WeddingControl />} />

          {/* Guest & Family Mobile Portal (Case-Sensitive) */}
          <Route path="/e/:weddingId" caseSensitive element={<GuestPortal />} />

          {/* Any wrong case or guessed /admin /ADMIN route -> Blocked 404 */}
          <Route path="/admin" element={<RestrictedPage />} />
          <Route path="*" element={<RestrictedPage />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
