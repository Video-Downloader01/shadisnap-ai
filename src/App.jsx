import React, { Suspense, lazy } from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import ShadiSnapLoader from "./components/ShadiSnapLoader";
import Luxury3DBackground from "./components/Luxury3DBackground";

const LandingPage = lazy(() => import("./pages/LandingPage"));
const LiveDemo = lazy(() => import("./pages/LiveDemo"));
const SuperAdmin = lazy(() => import("./pages/SuperAdmin"));
const StudioHome = lazy(() => import("./pages/StudioHome"));
const WeddingControl = lazy(() => import("./pages/WeddingControl"));
const GuestPortal = lazy(() => import("./pages/GuestPortal"));

function RestrictedPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#050816] px-4 text-center">
      <p className="font-mono text-xs font-bold tracking-widest text-rose-400">404 • RESTRICTED</p>
      <h1 className="font-royal-serif mt-2 text-2xl font-bold text-white">Page Not Found</h1>
      <a
        href="/"
        className="mt-5 rounded-full border border-[#FBBF24]/40 bg-[#FBBF24]/10 px-6 py-2.5 text-xs font-bold text-[#FBBF24] hover:bg-[#FBBF24]/20"
      >
        Return Home
      </a>
    </div>
  );
}

function AnimatedRoutes() {
  const location = useLocation();
  const isHome = location.pathname === "/";

  return (
    <>
      {!isHome && <Luxury3DBackground subtle />}
      <div key={location.pathname} className="animate-page-enter min-h-screen">
        <Routes location={location}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/demo" element={<LiveDemo />} />
          <Route path="/hq-nexaflow" caseSensitive element={<SuperAdmin />} />
          <Route path="/s/:studioId" caseSensitive element={<StudioHome />} />
          <Route path="/s/:studioId/wedding/:id" caseSensitive element={<WeddingControl />} />
          <Route path="/e/:weddingId" caseSensitive element={<GuestPortal />} />
          <Route path="/admin" element={<RestrictedPage />} />
          <Route path="*" element={<RestrictedPage />} />
        </Routes>
      </div>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<ShadiSnapLoader fullScreen label="ShadiSnap AI" sublabel="Loading..." />}>
        <AnimatedRoutes />
      </Suspense>
    </BrowserRouter>
  );
}
