import React from 'react';
import { useAuth } from '@/components/Auth/AuthProvider';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from './AppSidebar';
import { User, LogOut } from 'lucide-react';

interface AppLayoutProps {
  children: React.ReactNode;
  title: string;
  initialCollapsed?: boolean;
}

export const AppLayout: React.FC<AppLayoutProps> = ({ children, title, initialCollapsed }) => {
  const { user, userRole, signOut } = useAuth();

  return (
    <SidebarProvider defaultOpen={!initialCollapsed}>
      <div className="min-h-screen flex w-full">
        <AppSidebar />
        
        <div className="flex-1 flex flex-col">
          {/* Header */}
          <header className="border-b border-border bg-card">
            <div className="flex items-center justify-between px-4 py-4">
              <div className="flex items-center space-x-4">
                <SidebarTrigger />
                <h1 className="text-2xl font-bold">{title}</h1>
                <Badge variant={userRole === 'admin' ? 'destructive' : 'secondary'}>
                  {userRole === 'admin' ? 'Адміністратор' : 'Психолог'}
                </Badge>
              </div>
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <User className="h-4 w-4" />
                  <span className="text-sm text-muted-foreground">{user?.email}</span>
                </div>
                <Button variant="outline" size="sm" onClick={signOut}>
                  <LogOut className="h-4 w-4 mr-2" />
                  Вийти
                </Button>
              </div>
            </div>
          </header>

          {/* Main Content */}
          <main className="flex-1 p-6">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};