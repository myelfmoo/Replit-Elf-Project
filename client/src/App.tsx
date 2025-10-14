import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import NotFound from "@/pages/not-found";
import Welcome from "@/pages/Welcome";
import CoppaConsent from "@/pages/CoppaConsent";
import CharacterCreate from "@/pages/CharacterCreate";
import Dashboard from "@/pages/Dashboard";
import Globe from "@/pages/Globe";
import Quest from "@/pages/Quest";
import QuestComplete from "@/pages/QuestComplete";
import Inventory from "@/pages/Inventory";
import Store from "@/pages/Store";
import Awards from "@/pages/Awards";
import Loading from "@/pages/Loading";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  // Show loading while checking auth status
  if (isLoading) {
    return <Loading />;
  }

  return (
    <Switch>
      {/* Public routes - shown when NOT authenticated */}
      {!isAuthenticated ? (
        <>
          <Route path="/" component={Welcome} />
        </>
      ) : (
        <>
          {/* Protected routes - shown when authenticated */}
          <Route path="/" component={Dashboard} />
          <Route path="/dashboard" component={Dashboard} />
          <Route path="/globe" component={Globe} />
          <Route path="/quest/:id" component={Quest} />
          <Route path="/quest-complete/:id" component={QuestComplete} />
          <Route path="/inventory" component={Inventory} />
          <Route path="/store" component={Store} />
          <Route path="/profile" component={Inventory} />
          <Route path="/profile/:id" component={Inventory} />
          <Route path="/awards/:id" component={Awards} />
        </>
      )}
      
      {/* Onboarding routes - available to authenticated users */}
      <Route path="/coppa-consent" component={CoppaConsent} />
      <Route path="/character-create" component={CharacterCreate} />
      
      {/* Utility routes */}
      <Route path="/loading" component={Loading} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
