import { Switch, Route, Router } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/hooks/use-theme";
import Home from "@/pages/home";
import NotFound from "@/pages/not-found";
import Chatbot from "@/components/chatbot";
import ScrollToTop from "@/components/scroll-to-top";
import React from "react";

// Custom location function for GitHub Pages
const useHashLocation = () => {
  const [location, setLocation] = React.useState(() => {
    const path = window.location.pathname;
    // Remove the base path for GitHub Pages
    const basePath = import.meta.env.PROD ? '/utsavmehta' : '';
    return path.replace(basePath, '') || '/';
  });

  React.useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname;
      const basePath = import.meta.env.PROD ? '/utsavmehta' : '';
      setLocation(path.replace(basePath, '') || '/');
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = React.useCallback((to: string) => {
    const basePath = import.meta.env.PROD ? '/utsavmehta' : '';
    const fullPath = basePath + to;
    window.history.pushState(null, '', fullPath);
    setLocation(to);
  }, []);

  return [location, navigate];
};

function AppRouter() {
  return (
    <Router hook={useHashLocation}>
      <Switch>
        <Route path="/" component={Home} />
        <Route component={NotFound} />
      </Switch>
    </Router>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <TooltipProvider>
          <Toaster />
          <AppRouter />
          <Chatbot />
          <ScrollToTop />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
