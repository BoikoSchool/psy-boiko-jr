import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowLeft, Edit, FileText, Calendar, User, Download } from 'lucide-react';
import { format } from 'date-fns';
import { uk } from 'date-fns/locale';
import { generateAssessmentPDF } from '@/utils/pdfGenerator';
import { translateValue, getReadinessBadgeVariant } from '@/utils/translations';
import { useAuth } from '@/components/Auth/AuthProvider';

interface Assessment {
  id: string;
  patient_name: string;
  patient_age: number | null;
  assessment_date: string;
  created_at: string;
  created_by: string;
  assessment_data: any;
  notes: string | null;
}

const AssessmentView = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [assessment, setAssessment] = useState<Assessment | null>(null);
  const [loading, setLoading] = useState(true);
  const { user, userRole } = useAuth();

  const handleDownloadPDF = () => {
    if (assessment && assessment.assessment_data) {
      generateAssessmentPDF(
        assessment.assessment_data,
        assessment.patient_name,
        format(new Date(assessment.assessment_date), 'dd.MM.yyyy', { locale: uk })
      );
    }
  };

  useEffect(() => {
    if (id) {
      fetchAssessment(id);
    }
  }, [id]);

  const fetchAssessment = async (assessmentId: string) => {
    try {
      setLoading(true);
      const { data, error } = await supabase.rpc('get_assessment_by_id', { _id: assessmentId });

      if (error) {
        console.error('Помилка завантаження карти:', error);
        return;
      }

      setAssessment(data);
    } catch (error) {
      console.error('Помилка:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderSection = (title: string, data: any, icon: React.ReactNode) => {
    if (!data || Object.keys(data).length === 0) return null;

    return (
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center">
            {icon}
            {title}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {title === 'Основна інформація' ? 
            // Для основної інформації використовуємо кастомний порядок полів
            (() => {
              const fieldsOrder = ['lastName', 'firstName', 'birthDate', 'parentPhone', 'readinessStatus', 'previousEducation'];
              return fieldsOrder.map((key) => {
                const value = data[key];
                if (!value || (Array.isArray(value) && value.length === 0)) return null;

                // Ховаємо окремий рядок класу — відображаємо його разом зі статусом готовності
                if (key === 'readinessForClass') return null;
                
                // Ховаємо ID дитини — не важлива інформація для психолога
                if (key === 'studentId') return null;

                // Спеціальний рендер для готовності
                if (key === 'readinessStatus') {
                  const status = String(value);
                  const labelText = status === 'ready' && data?.readinessForClass
                    ? `Готовий до ${data.readinessForClass} класу`
                    : translateValue('readinessStatus', status);

                  return (
                    <div key={key} className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="font-medium text-sm text-muted-foreground">
                        {getFieldLabel('readinessStatus')}
                      </div>
                      <div className="md:col-span-2">
                        <Badge variant={getReadinessBadgeVariant(status)}>
                          {labelText}
                        </Badge>
                      </div>
                    </div>
                  );
                }
                
                return (
                  <div key={key} className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="font-medium text-sm text-muted-foreground">
                      {getFieldLabel(key)}
                    </div>
                    <div className="md:col-span-2">
                      {Array.isArray(value) ? (
                        <div className="flex flex-wrap gap-2">
                          {value.map((item, index) => (
                            <Badge key={index} variant="secondary">{item}</Badge>
                          ))}
                        </div>
                      ) : typeof value === 'boolean' ? (
                        <Badge variant={value ? 'default' : 'secondary'}>
                          {value ? 'Так' : 'Ні'}
                        </Badge>
                      ) : (
                        <span className="text-sm">
                          {translateValue(key, String(value)) || String(value)}
                        </span>
                      )}
                    </div>
                  </div>
                );
              }).filter(Boolean);
            })() :
            // Для інших розділів використовуємо звичайну логіку
            Object.entries(data).map(([key, value]) => {
              if (!value || (Array.isArray(value) && value.length === 0)) return null;

              // Ховаємо поля коментарів, щоб показувати їх разом з основними значеннями
              if (key.endsWith('Comment')) return null;

              // Ховаємо окремий рядок класу — відображаємо його разом зі статусом готовності
              if (key === 'readinessForClass') return null;
              
              // Ховаємо ID дитини — не важлива інформація для психолога
              if (key === 'studentId') return null;

              // Спеціальний рендер для готовності
              if (key === 'readinessStatus') {
                const status = String(value);
                const labelText = status === 'ready' && data?.readinessForClass
                  ? `Готовий до ${data.readinessForClass} класу`
                  : translateValue('readinessStatus', status);

                return (
                  <div key={key} className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="font-medium text-sm text-muted-foreground">
                      {getFieldLabel('readinessStatus')}
                    </div>
                    <div className="md:col-span-2">
                      <Badge variant={getReadinessBadgeVariant(status)}>
                        {labelText}
                      </Badge>
                    </div>
                  </div>
                );
              }

              // Функція для отримання комбінованого значення з коментарем
              const getCombinedValue = (mainKey: string, mainValue: any) => {
                const commentKey = `${mainKey}Comment`;
                const comment = data[commentKey];
                
                if (comment && comment.trim()) {
                  const translatedValue = translateValue(mainKey, String(mainValue)) || String(mainValue);
                  return `${translatedValue}. ${comment}`;
                }
                
                return translateValue(mainKey, String(mainValue)) || String(mainValue);
              };
              
              return (
                <div key={key} className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="font-medium text-sm text-muted-foreground">
                    {getFieldLabel(key)}
                  </div>
                  <div className="md:col-span-2">
                    {Array.isArray(value) ? (
                      <div className="flex flex-wrap gap-2">
                        {value.map((item, index) => (
                          <Badge key={index} variant="secondary">{item}</Badge>
                        ))}
                      </div>
                    ) : key === 'drawing_image_path' && typeof value === 'string' ? (
                      (() => {
                        const url = supabase.storage.from('drawings').getPublicUrl(value).data.publicUrl;
                        return (
                          <div className="space-y-2">
                            <img
                              src={url}
                              alt="Малюнок дитини — перегляд карти"
                              className="max-h-64 rounded-md object-contain border"
                              loading="lazy"
                            />
                            <a href={url} target="_blank" rel="noopener noreferrer" className="text-sm underline">
                              Відкрити оригінал
                            </a>
                          </div>
                        );
                      })()
                    ) : typeof value === 'boolean' ? (
                      <Badge variant={value ? 'default' : 'secondary'}>
                        {value ? 'Так' : 'Ні'}
                      </Badge>
                    ) : (
                      <span className="text-sm">
                        {getCombinedValue(key, value)}
                      </span>
                    )}
                  </div>
                </div>
              );
            })
          }
        </CardContent>
      </Card>
    );
  };

  const getFieldLabel = (key: string): string => {
    const labels: Record<string, string> = {
      // Основна інформація
      studentId: 'ID дитини',
      parentPhone: 'Телефон батьків',
      lastName: 'Прізвище',
      firstName: 'Ім\'я',
      birthDate: 'Дата народження',
      readinessStatus: 'Готовність',
      
      // Сімейна сфера
      parentsImpression: 'Враження про батьків',
      childImpression: 'Враження про дитину',
      previousEducation: 'Попередній навчальний заклад',
      familyComposition: 'Склад сімї',
      praiseStyle: 'Стиль похвали',
      punishmentStyle: 'Стиль покарання',
      homeActivitiesMom: 'Заняття з мамою',
      homeActivitiesDad: 'Заняття з татом',
      
      // Особистість та поведінка
      tvComputer: 'ТВ/Комп`ютер',
      selfEsteem: 'Самооцінка',
      fears: 'Страхи',
      aggression: 'Агресія',
      anxiety: 'Тривожність',
      sociability: 'Товариськість',
      fatigue: 'Стомлюваність',
      drawingDiagnostics: 'Діагностика малюнка',
      drawing_image_path: 'Малюнок дитини',
      childQuotes: 'Цитати дитини',
      motivation: 'Мотивація',
      taskAcceptance: 'Прийняття завдань',
      rulesResponsibilities: 'Правила та обовязки',
      favoriteSubjects: 'Улюблені предмети',
      difficultSubjects: 'Важкі предмети',
      dominantHand: 'Провідна рука',
      speechFeatures: 'Особливості мови',
      motorSkills: 'Моторика',
      
      // Інтелектуальна сфера
      generalKnowledge: 'Загальні знання',
      seasons: 'Пори року',
      daysOfWeek: 'Дні тижня',
      letters: 'Літери',
      domesticAnimals: 'Домашні тварини',
      wildAnimals: 'Дикі тварини',
      geometricShapes: 'Геометричні фігури',
      numbers: 'Цифри',
      generalization: 'Узагальнення',
      attention: 'Увага',
      visualMemory: 'Зорова память',
      verbalMemory: 'Вербальна память',
      longTermMemory: 'Довготривала память',
      logic: 'Логіка',
      
      // Висновки та рекомендації
      conclusion: 'Висновок',
      recommendations: 'Рекомендації',
      otherRecommendations: 'Інші рекомендації'
    };
    
    return labels[key] || key;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <header className="border-b border-border bg-card">
          <div className="container mx-auto px-4 py-4">
            <Skeleton className="h-8 w-64" />
          </div>
        </header>
        <main className="container mx-auto px-4 py-8">
          <div className="space-y-6">
            {[...Array(4)].map((_, i) => (
              <Skeleton key={i} className="h-32 w-full" />
            ))}
          </div>
        </main>
      </div>
    );
  }

  if (!assessment) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card>
          <CardContent className="text-center py-8">
            <FileText className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-lg font-semibold mb-2">Карту не знайдено</h3>
            <p className="text-muted-foreground mb-4">
              Карта з вказаним ID не існує або була видалена
            </p>
            <Button onClick={() => navigate('/assessments')}>
              Повернутися до списку
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const data = assessment.assessment_data;
  const canEdit = userRole === 'admin' || assessment.created_by === user?.id;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <Button variant="ghost" onClick={() => navigate('/assessments')}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Назад до списку
            </Button>
            <div>
              <h1 className="text-2xl font-bold">{assessment.patient_name}</h1>
              <p className="text-sm text-muted-foreground">
                Психологічна карта • {format(new Date(assessment.assessment_date), 'dd MMMM yyyy', { locale: uk })}
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleDownloadPDF}>
              <Download className="h-4 w-4 mr-2" />
              Завантажити PDF
            </Button>
            {canEdit && (
              <Button onClick={() => navigate(`/assessment/${assessment.id}/edit`)}>
                <Edit className="h-4 w-4 mr-2" />
                Редагувати
              </Button>
            )}
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Загальна інформація */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center">
              <User className="h-5 w-5 mr-2" />
              Загальна інформація
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Повне ім'я</p>
                <p className="text-sm">{assessment.patient_name}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Вік</p>
                <p className="text-sm">{assessment.patient_age ? `${assessment.patient_age} років` : '—'}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Готовність</p>
                <Badge variant={getReadinessBadgeVariant(data?.basicInfo?.readinessStatus || '')}>
                  {data?.basicInfo?.readinessStatus === 'ready' && data?.basicInfo?.readinessForClass
                    ? `Готовий до ${data.basicInfo.readinessForClass} класу`
                    : translateValue('readinessStatus', data?.basicInfo?.readinessStatus || '')}
                </Badge>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Дата створення</p>
                <p className="text-sm">{format(new Date(assessment.created_at), 'dd.MM.yyyy HH:mm', { locale: uk })}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Розділи анкети */}
        {renderSection('Основна інформація', data?.basicInfo, <User className="h-5 w-5 mr-2" />)}
        {renderSection('Сімейна сфера', data?.familySphere, <User className="h-5 w-5 mr-2" />)}
        {renderSection('Особистість та поведінка', data?.personalityBehavior, <User className="h-5 w-5 mr-2" />)}
        {renderSection('Інтелектуальна сфера', data?.intellectualSphere, <User className="h-5 w-5 mr-2" />)}
        
        {/* Висновки */}
        {data?.conclusion && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center">
                <FileText className="h-5 w-5 mr-2" />
                Висновки
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm whitespace-pre-wrap">{data.conclusion}</p>
            </CardContent>
          </Card>
        )}

        {/* Рекомендації */}
        {data?.recommendations && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <FileText className="h-5 w-5 mr-2" />
                Рекомендації
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {Array.isArray(data.recommendations) && data.recommendations.length > 0 && (
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-2">Вибрані рекомендації:</p>
                  <div className="flex flex-wrap gap-2">
                    {data.recommendations.map((rec: string, index: number) => (
                      <Badge key={index} variant="secondary">{rec}</Badge>
                    ))}
                  </div>
                </div>
              )}
              
              {data.otherRecommendations && (
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-2">Додаткові рекомендації:</p>
                  <p className="text-sm whitespace-pre-wrap">{data.otherRecommendations}</p>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Нотатки */}
        {assessment.notes && (
          <Card className="mt-6">
            <CardHeader>
              <CardTitle className="flex items-center">
                <FileText className="h-5 w-5 mr-2" />
                Додаткові нотатки
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm whitespace-pre-wrap">{assessment.notes}</p>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
};

export default AssessmentView;