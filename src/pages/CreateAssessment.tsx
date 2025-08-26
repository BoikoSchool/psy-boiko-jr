import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/components/Auth/AuthProvider';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { User } from 'lucide-react';
import AssessmentForm from '@/components/Assessment/AssessmentForm';

const CreateAssessment = () => {
  const navigate = useNavigate();
  const { user, userRole } = useAuth();

  return (
    <div className="min-h-screen bg-background">
      {/* Шапка */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold">Створення нової карти</h1>
          <div className="flex items-center space-x-4">
            <Badge variant={userRole === 'admin' ? 'destructive' : 'secondary'}>
              {userRole === 'admin' ? 'Адміністратор' : 'Психолог'}
            </Badge>
            <div className="flex items-center space-x-2">
              <User className="h-4 w-4" />
              <span className="text-sm text-muted-foreground">{user?.email}</span>
            </div>
          </div>
        </div>
      </header>

      {/* Основний контент */}
      <main className="container mx-auto px-4 py-8">
        <AssessmentForm />
      </main>
    </div>
  );
};

export default CreateAssessment;