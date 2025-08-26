import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { AssessmentForm, AssessmentData } from '@/components/Assessment/AssessmentForm';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowLeft, FileText } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const AssessmentEdit = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [assessment, setAssessment] = useState<AssessmentData | null>(null);
  const [loading, setLoading] = useState(true);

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
        toast({
          variant: "destructive",
          title: "Помилка",
          description: "Не вдалося завантажити карту",
        });
        navigate('/assessments');
        return;
      }

      // Конвертуємо дані з бази у формат AssessmentData
      const dbData = data.assessment_data as any;
      const assessmentData: AssessmentData = {
        // Основна інформація
        studentId: dbData?.basicInfo?.studentId || '',
        parentPhone: dbData?.basicInfo?.parentPhone || '',
        lastName: dbData?.basicInfo?.lastName || '',
        firstName: dbData?.basicInfo?.firstName || '',
        birthDate: dbData?.basicInfo?.birthDate || '',
        assessmentDate: data.assessment_date || new Date().toISOString().split('T')[0],
        readinessStatus: dbData?.basicInfo?.readinessStatus || '',
        readinessForClass: dbData?.basicInfo?.readinessForClass || '',
        
        // Сімейна сфера
        parentsImpression: dbData?.familySphere?.parentsImpression || '',
        childImpression: dbData?.familySphere?.childImpression || '',
        previousEducation: dbData?.familySphere?.previousEducation || '',
        familyComposition: dbData?.familySphere?.familyComposition || '',
        praiseStyle: dbData?.familySphere?.praiseStyle || '',
        punishmentStyle: dbData?.familySphere?.punishmentStyle || '',
        homeActivitiesMom: dbData?.familySphere?.homeActivitiesMom || '',
        homeActivitiesDad: dbData?.familySphere?.homeActivitiesDad || '',
        
        // Особистість та поведінка
        tvComputer: dbData?.personalityBehavior?.tvComputer || '',
        selfEsteem: dbData?.personalityBehavior?.selfEsteem || '',
        selfEsteemComment: dbData?.personalityBehavior?.selfEsteemComment || '',
        fears: dbData?.personalityBehavior?.fears || '',
        aggression: dbData?.personalityBehavior?.aggression || '',
        aggressionComment: dbData?.personalityBehavior?.aggressionComment || '',
        anxiety: dbData?.personalityBehavior?.anxiety || '',
        anxietyComment: dbData?.personalityBehavior?.anxietyComment || '',
        sociability: dbData?.personalityBehavior?.sociability || '',
        sociabilityComment: dbData?.personalityBehavior?.sociabilityComment || '',
        fatigue: dbData?.personalityBehavior?.fatigue || '',
        drawingDiagnostics: dbData?.personalityBehavior?.drawingDiagnostics || '',
        drawing_image_path: dbData?.personalityBehavior?.drawing_image_path || null,
        childQuotes: dbData?.personalityBehavior?.childQuotes || '',
        motivation: dbData?.personalityBehavior?.motivation || '',
        motivationComment: dbData?.personalityBehavior?.motivationComment || '',
        taskAcceptance: dbData?.personalityBehavior?.taskAcceptance || '',
        taskAcceptanceComment: dbData?.personalityBehavior?.taskAcceptanceComment || '',
        rulesResponsibilities: dbData?.personalityBehavior?.rulesResponsibilities || '',
        favoriteSubjects: dbData?.personalityBehavior?.favoriteSubjects || '',
        difficultSubjects: dbData?.personalityBehavior?.difficultSubjects || '',
        dominantHand: dbData?.personalityBehavior?.dominantHand || '',
        speechFeatures: dbData?.personalityBehavior?.speechFeatures || '',
        motorSkills: dbData?.personalityBehavior?.motorSkills || '',
        
        // Інтелектуальна сфера
        generalKnowledge: dbData?.intellectualSphere?.generalKnowledge || '',
        seasons: dbData?.intellectualSphere?.seasons || '',
        daysOfWeek: dbData?.intellectualSphere?.daysOfWeek || '',
        letters: dbData?.intellectualSphere?.letters || '',
        domesticAnimals: dbData?.intellectualSphere?.domesticAnimals || '',
        wildAnimals: dbData?.intellectualSphere?.wildAnimals || '',
        geometricShapes: dbData?.intellectualSphere?.geometricShapes || '',
        numbers: dbData?.intellectualSphere?.numbers || '',
        generalization: dbData?.intellectualSphere?.generalization || '',
        attention: dbData?.intellectualSphere?.attention || '',
        visualMemory: dbData?.intellectualSphere?.visualMemory || '',
        verbalMemory: dbData?.intellectualSphere?.verbalMemory || '',
        longTermMemory: dbData?.intellectualSphere?.longTermMemory || '',
        logic: dbData?.intellectualSphere?.logic || '',
        
        // Висновки та рекомендації
        conclusion: dbData?.conclusion || '',
        recommendations: dbData?.recommendations || [],
        aiRecommendations: dbData?.aiRecommendations || '',
        otherRecommendations: dbData?.otherRecommendations || ''
      };

      setAssessment(assessmentData);
    } catch (error) {
      console.error('Помилка:', error);
      toast({
        variant: "destructive",
        title: "Помилка",
        description: "Не вдалося завантажити карту",
      });
      navigate('/assessments');
    } finally {
      setLoading(false);
    }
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
          <Skeleton className="h-96 w-full" />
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

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <Button variant="ghost" onClick={() => navigate(`/assessment/${id}`)}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Назад до перегляду
            </Button>
            <div>
              <h1 className="text-2xl font-bold">Редагування карти</h1>
              <p className="text-sm text-muted-foreground">
                {assessment.firstName} {assessment.lastName}
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <AssessmentForm
          initialData={assessment}
          assessmentId={id}
          mode="edit"
        />
      </main>
    </div>
  );
};

export default AssessmentEdit;