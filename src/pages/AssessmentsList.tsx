import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/components/Auth/AuthProvider';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ArrowLeft, Search, Eye, Edit, FileText, Download, Filter, CalendarIcon, X, Trash2 } from 'lucide-react';
import { format, isAfter, isBefore, startOfDay, endOfDay } from 'date-fns';
import { uk } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { generateAssessmentPDF } from '@/utils/pdfGenerator';
import { translateValue, getReadinessBadgeVariant } from '@/utils/translations';

interface Assessment {
  id: string;
  patient_name: string;
  patient_age: number | null;
  assessment_date: string;
  created_at: string;
  created_by: string;
  assessment_data: any;
  profiles: {
    first_name: string;
    last_name: string;
  } | null;
}

const AssessmentsList = () => {
  const navigate = useNavigate();
  const { userRole, user } = useAuth();
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('created_at');
  
  // Фільтри
  const [startDate, setStartDate] = useState<Date | undefined>();
  const [endDate, setEndDate] = useState<Date | undefined>();
  const [readinessFilter, setReadinessFilter] = useState<string>('');
  const [ageGroupFilter, setAgeGroupFilter] = useState<string>('');
  const [creatorFilter, setCreatorFilter] = useState<string>('');
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    fetchAssessments();
  }, [sortBy]);

  const fetchAssessments = async () => {
    try {
      setLoading(true);
      
      // Спочатку отримуємо анкети
      const { data: assessmentsData, error: assessmentsError } = await supabase.rpc('get_assessments_all');
      const sorted = (assessmentsData || []).sort((a: any, b: any) => {
        if (sortBy === 'patient_name') return (a.patient_name || '').localeCompare(b.patient_name || '');
        return a[sortBy] > b[sortBy] ? -1 : 1;
      });

      if (assessmentsError) {
        console.error('Помилка завантаження анкет:', assessmentsError);
        return;
      }

      // Потім отримуємо профілі створювачів
      if (sorted && sorted.length > 0) {
        const creatorIds = [...new Set(sorted.map(a => a.created_by))];
        const { data: profilesData, error: profilesError } = await supabase
          .from('profiles')
          .select('user_id, first_name, last_name')
          .in('user_id', creatorIds);

        if (profilesError) {
          console.error('Помилка завантаження профілів:', profilesError);
          setAssessments(assessmentsData.map(a => ({ ...a, profiles: null })) as Assessment[]);
          return;
        }

        // Об'єднуємо дані
        const profilesMap = new Map(profilesData?.map(p => [p.user_id, p]) || []);
        const assessmentsWithProfiles = sorted.map(assessment => ({
          ...assessment,
          profiles: profilesMap.get(assessment.created_by) || null
        }));

        setAssessments(assessmentsWithProfiles as Assessment[]);
      } else {
        setAssessments([]);
      }
    } catch (error) {
      console.error('Помилка:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredAssessments = assessments.filter(assessment => {
    // Фільтр по імені
    const matchesName = assessment.patient_name.toLowerCase().includes(searchTerm.toLowerCase());
    
    // Фільтр по датах
    let matchesDateRange = true;
    if (startDate || endDate) {
      const assessmentDate = new Date(assessment.assessment_date);
      if (startDate && isBefore(assessmentDate, startOfDay(startDate))) {
        matchesDateRange = false;
      }
      if (endDate && isAfter(assessmentDate, endOfDay(endDate))) {
        matchesDateRange = false;
      }
    }
    
    // Фільтр по готовності
    let matchesReadiness = true;
    if (readinessFilter && readinessFilter !== 'all') {
      const readiness = assessment.assessment_data?.basicInfo?.readinessStatus;
      matchesReadiness = readiness === readinessFilter;
    }
    
    // Фільтр по віковій групі
    let matchesAgeGroup = true;
    if (ageGroupFilter && ageGroupFilter !== 'all' && assessment.patient_age) {
      const age = assessment.patient_age;
      switch (ageGroupFilter) {
        case '5-6':
          matchesAgeGroup = age >= 5 && age <= 6;
          break;
        case '7-8':
          matchesAgeGroup = age >= 7 && age <= 8;
          break;
        case '9+':
          matchesAgeGroup = age >= 9;
          break;
        default:
          matchesAgeGroup = true;
      }
    }
    
    // Фільтр по створювачу
    let matchesCreator = true;
    if (creatorFilter && creatorFilter !== 'all') {
      matchesCreator = assessment.created_by === creatorFilter;
    }
    
    return matchesName && matchesDateRange && matchesReadiness && matchesAgeGroup && matchesCreator;
  });

  const getReadinessLabel = (assessmentData: any) => {
    const basicInfo = assessmentData?.basicInfo;
    if (!basicInfo?.readinessStatus) return 'Не вказано';
    
    if (basicInfo.readinessStatus === 'ready' && basicInfo.readinessForClass) {
      return `Готовий до ${basicInfo.readinessForClass} класу`;
    }
    
    return translateValue('readinessStatus', basicInfo.readinessStatus);
  };

  const getReadinessVariant = (assessmentData: any) => {
    const basicInfo = assessmentData?.basicInfo;
    if (!basicInfo?.readinessStatus) return 'secondary';
    return getReadinessBadgeVariant(basicInfo.readinessStatus);
  };

  const handleDownloadPDF = async (assessment: Assessment) => {
    if (assessment.assessment_data) {
      try {
        await generateAssessmentPDF(
          assessment.assessment_data,
          assessment.patient_name,
          format(new Date(assessment.assessment_date), 'dd.MM.yyyy', { locale: uk })
        );
      } catch (error) {
        console.error('Помилка при створенні PDF:', error);
      }
    }
  };

  const handleDeleteAssessment = async (assessmentId: string) => {
    if (!confirm('Ви впевнені, що хочете видалити цю карту? Цю дію неможливо скасувати.')) {
      return;
    }

    try {
      const { data, error } = await supabase.functions.invoke('delete-assessment', {
        body: { assessmentId },
      });

      if (error) {
        console.error('Помилка видалення карти (edge):', error);
        alert('Помилка при видаленні карти');
        return;
      }

      // Оновлюємо список карт
      setAssessments(prev => prev.filter(a => a.id !== assessmentId));
      alert('Карту успішно видалено');
    } catch (error) {
      console.error('Помилка:', error);
      alert('Помилка при видаленні карти');
    }
  };

  const clearAllFilters = () => {
    setSearchTerm('');
    setStartDate(undefined);
    setEndDate(undefined);
    setReadinessFilter('all');
    setAgeGroupFilter('all');
    setCreatorFilter('all');
  };

  const hasActiveFilters = searchTerm || startDate || endDate || (readinessFilter && readinessFilter !== 'all') || (ageGroupFilter && ageGroupFilter !== 'all') || (creatorFilter && creatorFilter !== 'all');

  // Отримуємо унікальних створювачів для фільтра
  const uniqueCreators = assessments.reduce((acc, assessment) => {
    if (assessment.profiles && !acc.find(c => c.id === assessment.created_by)) {
      acc.push({
        id: assessment.created_by,
        name: `${assessment.profiles.first_name} ${assessment.profiles.last_name}`
      });
    }
    return acc;
  }, [] as Array<{ id: string; name: string }>);

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <header className="border-b border-border bg-card">
          <div className="container mx-auto px-4 py-4 flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <Button variant="ghost" onClick={() => navigate('/')}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Назад
              </Button>
              <h1 className="text-2xl font-bold">Список карт</h1>
            </div>
          </div>
        </header>

        <main className="container mx-auto px-4 py-8">
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <Button variant="ghost" onClick={() => navigate('/')}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Назад
            </Button>
            <h1 className="text-2xl font-bold">Список карт</h1>
            <Badge variant="secondary">{filteredAssessments.length} карт</Badge>
          </div>
          <Button onClick={() => navigate('/create-assessment')}>
            <FileText className="h-4 w-4 mr-2" />
            Нова карта
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Основні фільтри */}
        <Card className="mb-6">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Пошук та фільтри</CardTitle>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowFilters(!showFilters)}
                >
                  <Filter className="h-4 w-4 mr-2" />
                  Розширені фільтри
                </Button>
                {hasActiveFilters && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={clearAllFilters}
                  >
                    <X className="h-4 w-4 mr-2" />
                    Очистити
                  </Button>
                )}
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* Основний пошук та сортування */}
              <div className="flex gap-4 flex-col md:flex-row">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Пошук за іменем дитини..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-full md:w-48">
                    <SelectValue placeholder="Сортувати за..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="created_at">Датою створення</SelectItem>
                    <SelectItem value="assessment_date">Датою оцінки</SelectItem>
                    <SelectItem value="patient_name">Іменем дитини</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Розширені фільтри */}
              {showFilters && (
                <div className="border-t pt-4">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    {/* Фільтр по датах */}
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Період оцінки</label>
                      <div className="flex gap-2">
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button
                              variant="outline"
                              className={cn(
                                "flex-1 justify-start text-left font-normal",
                                !startDate && "text-muted-foreground"
                              )}
                            >
                              <CalendarIcon className="mr-2 h-4 w-4" />
                              {startDate ? format(startDate, "dd.MM.yyyy") : "Від"}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                              mode="single"
                              selected={startDate}
                              onSelect={setStartDate}
                              initialFocus
                              className="pointer-events-auto"
                            />
                          </PopoverContent>
                        </Popover>
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button
                              variant="outline"
                              className={cn(
                                "flex-1 justify-start text-left font-normal",
                                !endDate && "text-muted-foreground"
                              )}
                            >
                              <CalendarIcon className="mr-2 h-4 w-4" />
                              {endDate ? format(endDate, "dd.MM.yyyy") : "До"}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                              mode="single"
                              selected={endDate}
                              onSelect={setEndDate}
                              initialFocus
                              className="pointer-events-auto"
                            />
                          </PopoverContent>
                        </Popover>
                      </div>
                    </div>

                    {/* Фільтр по готовності */}
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Готовність до класу</label>
                      <Select value={readinessFilter} onValueChange={setReadinessFilter}>
                        <SelectTrigger>
                          <SelectValue placeholder="Всі статуси" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">Всі статуси</SelectItem>
                          <SelectItem value="ready">Готовий</SelectItem>
                          <SelectItem value="not_ready">Не готовий</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Фільтр по віковій групі */}
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Вікова група</label>
                      <Select value={ageGroupFilter} onValueChange={setAgeGroupFilter}>
                        <SelectTrigger>
                          <SelectValue placeholder="Всі вікові групи" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">Всі вікові групи</SelectItem>
                          <SelectItem value="5-6">5-6 років</SelectItem>
                          <SelectItem value="7-8">7-8 років</SelectItem>
                          <SelectItem value="9+">9+ років</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Фільтр по створювачу */}
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Створив</label>
                      <Select value={creatorFilter} onValueChange={setCreatorFilter}>
                        <SelectTrigger>
                          <SelectValue placeholder="Всі створювачі" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">Всі створювачі</SelectItem>
                          {uniqueCreators.map((creator) => (
                            <SelectItem key={creator.id} value={creator.id}>
                              {creator.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Таблиця анкет */}
        {filteredAssessments.length === 0 ? (
          <Card>
            <CardContent className="text-center py-8">
              <FileText className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-lg font-semibold mb-2">Карт не знайдено</h3>
              <p className="text-muted-foreground mb-4">
                {searchTerm ? 'Спробуйте змінити критерії пошуку' : 'Створіть свою першу карту'}
              </p>
              {!searchTerm && (
                <Button onClick={() => navigate('/create-assessment')}>
                  Створити карту
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <Card>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Ім'я дитини</TableHead>
                  <TableHead>Вік</TableHead>
                  <TableHead>Готовність</TableHead>
                  <TableHead>Дата оцінки</TableHead>
                  <TableHead>Створив</TableHead>
                  <TableHead>Створено</TableHead>
                  <TableHead className="text-right">Дії</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredAssessments.map((assessment) => (
                  <TableRow key={assessment.id}>
                    <TableCell className="font-medium">
                      {assessment.patient_name}
                    </TableCell>
                    <TableCell>
                      {assessment.patient_age ? `${assessment.patient_age} років` : '—'}
                    </TableCell>
                    <TableCell>
                      <Badge variant={getReadinessVariant(assessment.assessment_data)}>
                        {getReadinessLabel(assessment.assessment_data)}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {format(new Date(assessment.assessment_date), 'dd.MM.yyyy', { locale: uk })}
                    </TableCell>
                    <TableCell>
                      {assessment.profiles ? `${assessment.profiles.first_name} ${assessment.profiles.last_name}` : '—'}
                    </TableCell>
                    <TableCell>
                      {format(new Date(assessment.created_at), 'dd.MM.yyyy HH:mm', { locale: uk })}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex gap-2 justify-end">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDownloadPDF(assessment)}
                          title="Завантажити PDF"
                        >
                          <Download className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => navigate(`/assessment/${assessment.id}`)}
                          title="Переглянути"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        {(userRole === 'admin' || assessment.created_by === user?.id) && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => navigate(`/assessment/${assessment.id}/edit`)}
                            title="Редагувати"
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                        )}
                        {userRole === 'admin' && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDeleteAssessment(assessment.id)}
                            title="Видалити"
                            className="text-destructive hover:text-destructive"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        )}
      </main>
    </div>
  );
};

export default AssessmentsList;