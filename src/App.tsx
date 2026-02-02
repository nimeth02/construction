import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import { AuthProvider } from "@/contexts/AuthContext";
import { AuthGuard, PublicGuard } from "@/components/auth/AuthGuard";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { PWAProvider } from "@/components/pwa";
import { NotificationNavigationProvider } from "@/components/notifications";

// Pages
import Login from "./pages/Login";
import Unauthorized from "./pages/Unauthorized";
import Dashboard from "./pages/Dashboard";
import Projects from "./pages/Projects";
import ProjectDetail from "./pages/ProjectDetail";
import Tasks from "./pages/Tasks";
import MyTasks from "./pages/MyTasks";
import Notifications from "./pages/Notifications";
import Departments from "./pages/Departments";
import Templates from "./pages/Templates";
import Users from "./pages/Users";
import Settings from "./pages/Settings";
import Profile from "./pages/Profile";
import RoleManagement from "./pages/RoleManagement";
import NotFound from "./pages/NotFound";
import TaskPerformanceReport from "./pages/TaskPerformanceReport";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider defaultTheme="system" storageKey="levohub-theme">
      <AuthProvider>
        <TooltipProvider>
          <PWAProvider>
            <Toaster />
            <Sonner />
            <BrowserRouter>
              <NotificationNavigationProvider>
              <Routes>
                {/* Public Routes */}
                <Route 
                  path="/login" 
                  element={
                    <PublicGuard>
                      <Login />
                    </PublicGuard>
                  } 
                />
              <Route path="/unauthorized" element={<Unauthorized />} />

              {/* Protected Routes - All Roles */}
              <Route 
                path="/my-tasks" 
                element={
                  <AuthGuard>
                    <MyTasks />
                  </AuthGuard>
                } 
              />
              <Route 
                path="/profile" 
                element={
                  <AuthGuard>
                    <Profile />
                  </AuthGuard>
                } 
              />
              <Route 
                path="/notifications" 
                element={
                  <AuthGuard>
                    <Notifications />
                  </AuthGuard>
                } 
              />

              {/* Protected Routes - Admin & Super Admin */}
              <Route 
                path="/" 
                element={
                  <RoleGuard 
                    allowedRoles={['SUPER_ADMIN', 'ADMIN']}
                    redirectTo="/my-tasks"
                  >
                    <Dashboard />
                  </RoleGuard>
                } 
              />
              <Route 
                path="/projects" 
                element={
                  <RoleGuard 
                    requiredPermissions={['projects:read_all']}
                    redirectTo="/my-tasks"
                  >
                    <Projects />
                  </RoleGuard>
                } 
              />
              <Route 
                path="/projects/:id" 
                element={
                  <RoleGuard 
                    requiredPermissions={['projects:read_all']}
                    redirectTo="/my-tasks"
                  >
                    <ProjectDetail />
                  </RoleGuard>
                } 
              />
              <Route 
                path="/tasks" 
                element={
                  <RoleGuard 
                    requiredPermissions={['tasks:read_all']}
                    redirectTo="/my-tasks"
                  >
                    <Tasks />
                  </RoleGuard>
                } 
              />

              {/* Protected Routes - Management */}
              <Route 
                path="/departments" 
                element={
                  <RoleGuard requiredPermissions={['departments:update']}>
                    <Departments />
                  </RoleGuard>
                } 
              />
              <Route 
                path="/templates" 
                element={
                  <RoleGuard requiredPermissions={['templates:update']}>
                    <Templates />
                  </RoleGuard>
                } 
              />
              <Route 
                path="/users" 
                element={
                  <RoleGuard requiredPermissions={['users:read']}>
                    <Users />
                  </RoleGuard>
                } 
              />
              <Route 
                path="/settings" 
                element={
                  <RoleGuard requiredPermissions={['settings:view']}>
                    <Settings />
                  </RoleGuard>
                } 
              />
              <Route 
                path="/reports/task-performance" 
                element={
                  <RoleGuard 
                    allowedRoles={['SUPER_ADMIN', 'ADMIN']}
                    redirectTo="/my-tasks"
                  >
                    <TaskPerformanceReport />
                  </RoleGuard>
                } 
              />

              {/* Super Admin Only Routes */}
              <Route 
                path="/roles" 
                element={
                  <RoleGuard allowedRoles={['SUPER_ADMIN']}>
                    <RoleManagement />
                  </RoleGuard>
                } 
              />

              {/* Catch-all */}
              <Route path="*" element={<NotFound />} />
            </Routes>
            </NotificationNavigationProvider>
          </BrowserRouter>
          </PWAProvider>
        </TooltipProvider>
      </AuthProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
