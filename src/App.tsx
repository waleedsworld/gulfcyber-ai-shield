import { Suspense, lazy } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";

// Heavy, interactive routes are code-split so the landing page ships a
// smaller initial bundle. They are only fetched when their route is visited.
const ApiTest = lazy(() => import("./pages/ApiTest"));
const ComplianceCheck = lazy(() => import("./pages/ComplianceCheck"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Readiness = lazy(() => import("./pages/Readiness"));
const NotFound = lazy(() => import("./pages/NotFound"));

const queryClient = new QueryClient();

const RouteFallback = () => (
  <div
    role="status"
    aria-live="polite"
    className="min-h-screen flex items-center justify-center bg-background"
  >
    <span className="sr-only">Loading…</span>
    <div
      aria-hidden="true"
      className="h-8 w-8 rounded-full border-2 border-muted border-t-cyber-teal motion-safe:animate-spin"
    />
  </div>
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/api-test" element={<ApiTest />} />
            <Route path="/compliance-check" element={<ComplianceCheck />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/readiness" element={<Readiness />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
