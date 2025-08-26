import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/components/Auth/AuthProvider';
import { AppLayout } from '@/components/Navigation/AppLayout';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer 
} from 'recharts';
import { 
  FileText, 
  Users, 
  TrendingUp, 
  Calendar,
  BarChart3,
  PieChart as PieChartIcon,
  Plus,
  User,
  LogOut
} from 'lucide-react';
import { format, subMonths, startOfMonth, endOfMonth } from 'date-fns';
import { uk } from 'date-fns/locale';

interface DashboardStats {
  totalAssessments: number;
  readyCount: number;
  notReadyCount: number;
  thisMonthCount: number;
  lastMonthCount: number;
}

interface MonthlyData {
  month: string;
  total: number;
  ready: number;
  notReady: number;
}

const Dashboard = () => {
  const navigate = useNavigate();
  const { user, userRole, signOut } = useAuth();
  const [stats, setStats] = useState<DashboardStats>({
    totalAssessments: 0,
    readyCount: 0,
    notReadyCount: 0,
    thisMonthCount: 0,
    lastMonthCount: 0
  });
  const [monthlyData, setMonthlyData] = useState<MonthlyData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Отримуємо всі анкети
      const { data: assessments, error } = await supabase.rpc('get_assessments_all');

      if (error) {
        console.error('Помилка завантаження даних:', error);
        return;
      }

      if (!assessments) {
        setLoading(false);
        return;
      }

      // Підраховуємо статистику
      const totalAssessments = assessments.length;
      let readyCount = 0;
      let notReadyCount = 0;

      assessments.forEach(assessment => {
        const data = assessment.assessment_data as any;
        const readinessStatus = data?.basicInfo?.readinessStatus;
        if (readinessStatus === 'ready') {
          readyCount++;
        } else if (readinessStatus === 'not_ready') {
          notReadyCount++;
        }
      });

      // Підраховуємо за поточний та минулий місяць
      const now = new Date();
      const thisMonthStart = startOfMonth(now);
      const lastMonthStart = startOfMonth(subMonths(now, 1));
      const lastMonthEnd = endOfMonth(subMonths(now, 1));

      const thisMonthCount = assessments.filter(a => 
        new Date(a.created_at) >= thisMonthStart
      ).length;

      const lastMonthCount = assessments.filter(a => {
        const date = new Date(a.created_at);
        return date >= lastMonthStart && date <= lastMonthEnd;
      }).length;

      setStats({
        totalAssessments,
        readyCount,
        notReadyCount,
        thisMonthCount,
        lastMonthCount
      });

      // Підготовка даних для графіків за останні 6 місяців
      const monthlyStats: MonthlyData[] = [];
      for (let i = 5; i >= 0; i--) {
        const monthDate = subMonths(now, i);
        const monthStart = startOfMonth(monthDate);
        const monthEnd = endOfMonth(monthDate);
        
        const monthAssessments = assessments.filter(a => {
          const date = new Date(a.created_at);
          return date >= monthStart && date <= monthEnd;
        });

        const monthReady = monthAssessments.filter(a => {
          const data = a.assessment_data as any;
          return data?.basicInfo?.readinessStatus === 'ready';
        }).length;
        
        const monthNotReady = monthAssessments.filter(a => {
          const data = a.assessment_data as any;
          return data?.basicInfo?.readinessStatus === 'not_ready';
        }).length;

        monthlyStats.push({
          month: format(monthDate, 'MMM yyyy', { locale: uk }),
          total: monthAssessments.length,
          ready: monthReady,
          notReady: monthNotReady
        });
      }

      setMonthlyData(monthlyStats);
    } catch (error) {
      console.error('Помилка:', error);
    } finally {
      setLoading(false);
    }
  };

  const readinessData = [
    { name: 'Готові', value: stats.readyCount, color: '#22c55e' },
    { name: 'Не готові', value: stats.notReadyCount, color: '#ef4444' }
  ].filter(item => item.value > 0);

  const growthPercentage = stats.lastMonthCount > 0 
    ? ((stats.thisMonthCount - stats.lastMonthCount) / stats.lastMonthCount) * 100 
    : 0;

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <header className="border-b border-border bg-card">
          <div className="container mx-auto px-4 py-4 flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <h1 className="text-2xl font-bold">Дашборд</h1>
              <Badge variant="secondary">Завантаження...</Badge>
            </div>
          </div>
        </header>
        <div className="container mx-auto px-4 py-8">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {[...Array(4)].map((_, i) => (
              <Card key={i} className="animate-pulse">
                <CardHeader className="pb-2">
                  <div className="h-4 bg-muted rounded w-3/4"></div>
                </CardHeader>
                <CardContent>
                  <div className="h-8 bg-muted rounded w-1/2 mb-2"></div>
                  <div className="h-3 bg-muted rounded w-full"></div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <AppLayout title="Дашборд">
      <div className="space-y-8">
        {/* Статистичні картки */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Всього карт</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalAssessments}</div>
              <p className="text-xs text-muted-foreground">
                Усі проведені оцінки
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Готові до школи</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{stats.readyCount}</div>
              <p className="text-xs text-muted-foreground">
                {stats.totalAssessments > 0 
                  ? `${Math.round((stats.readyCount / stats.totalAssessments) * 100)}% від загальної кількості`
                  : 'Немає даних'}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Цього місяця</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.thisMonthCount}</div>
              <p className="text-xs text-muted-foreground">
                {growthPercentage >= 0 ? '+' : ''}{growthPercentage.toFixed(1)}% від минулого місяця
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Потребують підтримки</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">{stats.notReadyCount}</div>
              <p className="text-xs text-muted-foreground">
                {stats.totalAssessments > 0 
                  ? `${Math.round((stats.notReadyCount / stats.totalAssessments) * 100)}% від загальної кількості`
                  : 'Немає даних'}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Графіки */}
        <div className="grid gap-6 md:grid-cols-2">
          {/* Стовпчаста діаграма за місяцями */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Динаміка по місяцях
              </CardTitle>
              <CardDescription>
                Кількість проведених оцінок за останні 6 місяців
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="ready" fill="#22c55e" name="Готові" />
                  <Bar dataKey="notReady" fill="#ef4444" name="Не готові" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Кругова діаграма готовності */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <PieChartIcon className="h-5 w-5" />
                Розподіл готовності
              </CardTitle>
              <CardDescription>
                Загальний розподіл результатів оцінки
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={readinessData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {readinessData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Швидкі дії */}
        <Card>
          <CardHeader>
            <CardTitle>Швидкі дії</CardTitle>
            <CardDescription>
              Часто використовувані функції
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-3">
              <Button variant="outline" onClick={() => navigate('/create-assessment')} className="h-auto p-4">
                <div className="flex flex-col items-center space-y-2">
                  <Plus className="h-6 w-6" />
                  <span>Створити нову карту</span>
                </div>
              </Button>
              
              <Button variant="outline" onClick={() => navigate('/assessments')} className="h-auto p-4">
                <div className="flex flex-col items-center space-y-2">
                  <FileText className="h-6 w-6" />
                  <span>Переглянути всі карти</span>
                </div>
              </Button>
              
              <Button variant="outline" onClick={fetchDashboardData} className="h-auto p-4">
                <div className="flex flex-col items-center space-y-2">
                  <TrendingUp className="h-6 w-6" />
                  <span>Оновити статистику</span>
                </div>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
};

export default Dashboard;