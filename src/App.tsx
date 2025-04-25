
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/context/AuthContext";
import BannerAd from "@/components/BannerAd";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import ProjectDetails from "./pages/ProjectDetails";
import ProjectEdit from "./pages/ProjectEdit";
import FreelancerDetails from "./pages/FreelancerDetails";
import ClientDetails from "./pages/ClientDetails";
import ClientProjects from "./pages/ClientProjects";
import Register from "./pages/Register";
import Auth from "./pages/Auth";
import ProfileEdit from "./pages/ProfileEdit";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <BannerAd position="top" />
        <div className="pt-24 pb-24">
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/projects/:id" element={<ProjectDetails />} />
              <Route path="/projects/:id/edit" element={<ProjectEdit />} />
              <Route path="/freelancers/:id" element={<FreelancerDetails />} />
              <Route path="/clients/:id" element={<ClientDetails />} />
              <Route path="/client/projects" element={<ClientProjects />} />
              <Route path="/register" element={<Register />} />
              <Route path="/auth" element={<Auth />} />
              <Route path="/profile/edit" element={<ProfileEdit />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </div>
        <BannerAd position="bottom" />
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
