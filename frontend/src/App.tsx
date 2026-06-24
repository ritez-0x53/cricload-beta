import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AppLayout } from "@/layouts/AppLayout";
import Home from "@/pages/Home";
import Live from "@/pages/Live";
import Upcoming from "@/pages/Upcoming";
import Completed from "@/pages/Completed";
import Analytics from "@/pages/Analytics";
import MatchDetail from "@/pages/MatchDetail";
import NotFound from "@/pages/NotFound";

export default function App() {
  return (
    <BrowserRouter>
      <AppLayout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/live" element={<Live />} />
          <Route path="/upcoming" element={<Upcoming />} />
          <Route path="/completed" element={<Completed />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/match/:id" element={<MatchDetail />} />
          <Route path="/index.html" element={<Navigate to="/" replace />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </AppLayout>
    </BrowserRouter>
  );
}