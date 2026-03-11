import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { DataProvider } from "@/context/DataContext";
import { CityProvider } from "@/context/CityContext";
import { CitySelector } from "@/components/CitySelector";
import LandingPage from "./pages/LandingPage";
import DashboardPage from "./pages/DashboardPage";
import PredictionPage from "./pages/PredictionPage";
import InsightsPage from "./pages/InsightsPage";
import CityMapPage from "./pages/CityMapPage";
import NotFound from "./pages/NotFound";
import { Bell, Wifi } from "lucide-react";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <DataProvider>
        <CityProvider>
          <BrowserRouter>
            <SidebarProvider>
              <div className="min-h-screen flex w-full">
                <AppSidebar />
                <div className="flex-1 flex flex-col">
                  <header className="h-14 flex items-center justify-between border-b border-border bg-card/80 backdrop-blur-lg px-4">
                    <div className="flex items-center gap-3">
                      <SidebarTrigger />
                      <span className="text-sm font-display font-semibold text-muted-foreground hidden sm:block">
                        Smart City Transport Intelligence
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1.5 text-xs text-accent">
                        <Wifi className="h-3 w-3" />
                        <span className="hidden sm:inline">Live</span>
                      </div>
                      <CitySelector />
                      <button className="p-2 rounded-lg hover:bg-secondary transition-colors relative">
                        <Bell className="h-4 w-4 text-muted-foreground" />
                        <span className="absolute top-1 right-1 h-2 w-2 bg-destructive rounded-full" />
                      </button>
                    </div>
                  </header>
                  <main className="flex-1 overflow-auto">
                    <Routes>
                      <Route path="/" element={<LandingPage />} />
                      <Route path="/dashboard" element={<DashboardPage />} />
                      <Route path="/prediction" element={<PredictionPage />} />
                      <Route path="/map" element={<CityMapPage />} />
                      <Route path="/insights" element={<InsightsPage />} />
                      <Route path="*" element={<NotFound />} />
                    </Routes>
                  </main>
                </div>
              </div>
            </SidebarProvider>
          </BrowserRouter>
        </CityProvider>
      </DataProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
