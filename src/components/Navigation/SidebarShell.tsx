import React from 'react';
import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { AppSidebar } from './AppSidebar';

interface SidebarShellProps {
  children: React.ReactNode;
  title?: string;
  startCollapsed?: boolean;
}

export const SidebarShell: React.FC<SidebarShellProps> = ({ children, title, startCollapsed }) => {
  return (
    <SidebarProvider defaultOpen={!startCollapsed}>
      <div className="min-h-screen flex w-full">
        <AppSidebar />
        <div className="flex-1 flex flex-col">
          <header className="border-b border-border bg-card">
            <div className="flex items-center px-4 py-4">
              <SidebarTrigger />
              {title && <h1 className="ml-4 text-2xl font-bold">{title}</h1>}
            </div>
          </header>
          <main className="flex-1 p-6">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};
