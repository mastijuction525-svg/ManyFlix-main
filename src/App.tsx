import { useEffect } from "react";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import Splash from "./components/Splash";
import Sidebar, { BottomNav } from "./components/Sidebar";
import DetailModal from "./components/DetailModal";
import ToastHost from "./components/ToastHost";
import HomePage from "./pages/HomePage";
import BrowsePage from "./pages/BrowsePage";
import SearchPage from "./pages/SearchPage";
import MyListPage from "./pages/MyListPage";
import WatchPage from "./pages/WatchPage";
import AboutPage from "./pages/AboutPage";
import NotFoundPage from "./pages/NotFoundPage";
import { closeDetail } from "./lib/hooks";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
    closeDetail();
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <Splash />
      <ScrollToTop />
      <Sidebar />
      <BottomNav />

      <div className="relative min-h-screen md:ml-[84px]">
        {/* ambient aurora */}
        <div className="aurora-blob left-[10%] top-[8%] -z-10 h-[420px] w-[420px] bg-aur-violet/[0.07]" />
        <div className="aurora-blob right-[5%] top-[45%] -z-10 h-[360px] w-[360px] bg-aur-cyan/[0.05]" />
        <div className="aurora-blob bottom-[5%] left-[35%] -z-10 h-[300px] w-[300px] bg-aur-pink/[0.04]" />

        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/browse" element={<BrowsePage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/list" element={<MyListPage />} />
          <Route path="/watch/:id" element={<WatchPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </div>

      <DetailModal />
      <ToastHost />
    </BrowserRouter>
  );
}
