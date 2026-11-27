import { useEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import Ticker from "./components/Ticker";
import Footer from "./components/Footer";
import CursorGlow from "./components/CursorGlow";
import useReveal from "./hooks/useReveal";
import Home from "./pages/Home";
import Register from "./pages/Register";
import Status from "./pages/Status";
import Admin from "./pages/Admin";

export default function App() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  useReveal(pathname);

  return (
    <>
      <div className="bg-grid" aria-hidden="true" />
      <CursorGlow />
      <Navbar />
      <Ticker />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/register" element={<Register />} />
          <Route path="/status" element={<Status />} />
          <Route path="/login" element={<Admin />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}
