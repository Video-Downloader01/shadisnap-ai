import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import LandingPage from "./pages/LandingPage";
import SuperAdmin from "./pages/SuperAdmin";
import StudioHome from "./pages/StudioHome";
import WeddingControl from "./pages/WeddingControl";
import GuestPortal from "./pages/GuestPortal";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/admin" element={<SuperAdmin />} />
        <Route path="/s/:studioId" element={<StudioHome />} />
        <Route path="/s/:studioId/wedding/:id" element={<WeddingControl />} />
        <Route path="/studio" element={<StudioHome />} />
        <Route path="/studio/wedding/:id" element={<WeddingControl />} />
        <Route path="/e/:weddingId" element={<GuestPortal />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
