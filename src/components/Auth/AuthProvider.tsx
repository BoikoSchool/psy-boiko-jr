import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  userRole: 'admin' | 'psychologist' | null;
  loading: boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: React.ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [userRole, setUserRole] = useState<'admin' | 'psychologist' | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Налаштовуємо слухач змін аутентифікації
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        
        if (session?.user) {
          // Перевіряємо активність користувача та отримуємо роль
          setTimeout(async () => {
            try {
              // Перевіряємо чи користувач активний
              const { data: profileData, error: profileError } = await supabase
                .from('profiles')
                .select('is_active')
                .eq('user_id', session.user.id)
                .single();
              
              if (profileError) {
                console.error('Помилка перевірки профілю:', profileError);
                await supabase.auth.signOut({ scope: 'global' });
                window.location.href = '/auth';
                return;
              }
              
              if (!profileData?.is_active) {
                toast.error('Ваш обліковий запис деактивовано');
                await supabase.auth.signOut({ scope: 'global' });
                window.location.href = '/auth';
                return;
              }
              
              // Отримуємо роль користувача
              const { data, error } = await supabase
                .from('user_roles')
                .select('role')
                .eq('user_id', session.user.id)
                .single();
              
              if (!error && data) {
                setUserRole(data.role as 'admin' | 'psychologist');
              }
            } catch (error) {
              console.error('Помилка отримання ролі користувача:', error);
            }
          }, 0);
        } else {
          setUserRole(null);
        }
        
        setLoading(false);
      }
    );

    // Перевіряємо поточну сесію
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      
      if (session?.user) {
        setTimeout(async () => {
          try {
            // Перевіряємо чи користувач активний
            const { data: profileData, error: profileError } = await supabase
              .from('profiles')
              .select('is_active')
              .eq('user_id', session.user.id)
              .single();
            
            if (profileError) {
              console.error('Помилка перевірки профілю:', profileError);
              await supabase.auth.signOut({ scope: 'global' });
              window.location.href = '/auth';
              setLoading(false);
              return;
            }
            
            if (!profileData?.is_active) {
              await supabase.auth.signOut({ scope: 'global' });
              window.location.href = '/auth';
              setLoading(false);
              return;
            }
            
            const { data, error } = await supabase
              .from('user_roles')
              .select('role')
              .eq('user_id', session.user.id)
              .single();
            
            if (!error && data) {
              setUserRole(data.role as 'admin' | 'psychologist');
            }
          } catch (error) {
            console.error('Помилка отримання ролі користувача:', error);
          }
          setLoading(false);
        }, 0);
      } else {
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const signOut = async () => {
    try {
      // Очищаємо локальний стан
      const cleanupAuthState = () => {
        localStorage.removeItem('supabase.auth.token');
        Object.keys(localStorage).forEach((key) => {
          if (key.startsWith('supabase.auth.') || key.includes('sb-')) {
            localStorage.removeItem(key);
          }
        });
      };

      cleanupAuthState();
      await supabase.auth.signOut({ scope: 'global' });
      
      // Перенаправляємо на сторінку аутентифікації
      window.location.href = '/auth';
    } catch (error) {
      console.error('Помилка виходу:', error);
      window.location.href = '/auth';
    }
  };

  const value = {
    user,
    session,
    userRole,
    loading,
    signOut,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};