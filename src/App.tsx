import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "next-themes";
import { AuthProvider } from "@/components/Auth/AuthProvider";
import { ProtectedRoute } from "@/components/Auth/ProtectedRoute";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import CreateAssessment from "./pages/CreateAssessment";
import AssessmentsList from "./pages/AssessmentsList";
import AssessmentView from "./pages/AssessmentView";
import AssessmentEdit from "./pages/AssessmentEdit";
import UserManagement from "./pages/UserManagement";
import ChangeLog from "./pages/ChangeLog";
import NotFound from "./pages/NotFound";
import ChildrenList from "./pages/ChildrenList";
import { SidebarShell } from "@/components/Navigation/SidebarShell";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/auth" element={<Auth />} />
            <Route 
              path="/" 
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/create-assessment" 
              element={
                <ProtectedRoute>
                  <SidebarShell title="Створити карту">
                    <CreateAssessment />
                  </SidebarShell>
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/assessments" 
              element={
                <ProtectedRoute>
                  <SidebarShell startCollapsed>
                    <AssessmentsList />
                  </SidebarShell>
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/children" 
              element={
                <ProtectedRoute>
                  <ChildrenList />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/assessment/:id" 
              element={
                <ProtectedRoute>
                  <SidebarShell>
                    <AssessmentView />
                  </SidebarShell>
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/assessment/:id/edit" 
              element={
                <ProtectedRoute>
                  <SidebarShell>
                    <AssessmentEdit />
                  </SidebarShell>
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/users" 
              element={
                <ProtectedRoute requiredRole="admin">
                  <UserManagement />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/changelog" 
              element={
                <ProtectedRoute 
                  requiredRole="admin" 
                  restrictToEmail="ustimenko.k@boiko.com.ua"
                >
                  <SidebarShell startCollapsed>
                    <ChangeLog />
                  </SidebarShell>
                </ProtectedRoute>
              } 
            />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
