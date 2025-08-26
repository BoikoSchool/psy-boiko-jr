import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/components/Auth/AuthProvider';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Save } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { BasicInfo } from './sections/BasicInfo';
import { FamilySphere } from './sections/FamilySphere';
import { PersonalityBehavior } from './sections/PersonalityBehavior';
import { IntellectualSphere } from './sections/IntellectualSphere';
import { Conclusions } from './sections/Conclusions';
import { Recommendations } from './sections/Recommendations';

export interface AssessmentData {
  // Основна інформація
  studentId: string;
  parentPhone: string;
  lastName: string;
  firstName: string;
  birthDate: string;
  assessmentDate: string;
  readinessStatus: string;
  readinessForClass: string;
  
  // Сімейна сфера
  parentsImpression: string;
  childImpression: string;
  previousEducation: string;
  familyComposition: string;
  praiseStyle: string;
  punishmentStyle: string;
  homeActivitiesMom: string;
  homeActivitiesDad: string;
  
  // Особистість та поведінка
  tvComputer: string;
  selfEsteem: string;
  selfEsteemComment?: string;
  fears: string;
  aggression: string;
  aggressionComment?: string;
  anxiety: string;
  anxietyComment?: string;
  sociability: string;
  sociabilityComment?: string;
  fatigue: string;
  drawingDiagnostics: string;
  drawing_image_path?: string | null;
  childQuotes: string;
  motivation: string;
  motivationComment?: string;
  taskAcceptance: string;
  taskAcceptanceComment?: string;
  rulesResponsibilities: string;
  favoriteSubjects: string;
  difficultSubjects: string;
  dominantHand: string;
  speechFeatures: string;
  motorSkills: string;
  
  // Інтелектуальна сфера
  generalKnowledge: string;
  seasons: string;
  daysOfWeek: string;
  letters: string;
  domesticAnimals: string;
  wildAnimals: string;
  geometricShapes: string;
  numbers: string;
  generalization: string;
  attention: string;
  visualMemory: string;
  verbalMemory: string;
  longTermMemory: string;
  logic: string;
  
  // Висновки та рекомендації
  conclusion: string;
  recommendations: string[];
  aiRecommendations?: string;
  otherRecommendations: string;
}

interface AssessmentFormProps {
  initialData?: AssessmentData;
  assessmentId?: string;
  mode?: 'create' | 'edit';
}

export const AssessmentForm: React.FC<AssessmentFormProps> = ({ 
  initialData, 
  assessmentId, 
  mode = 'create' 
}) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('basic');
  
  const [formData, setFormData] = useState<AssessmentData>(initialData || {
    // Основна інформація
    studentId: initialData?.studentId || `STUD-${Date.now()}-${Math.random().toString(36).substr(2, 5).toUpperCase()}`,
    parentPhone: '',
    lastName: '',
    firstName: '',
    birthDate: '',
    assessmentDate: new Date().toISOString().split('T')[0],
    readinessStatus: '',
    readinessForClass: '',
    
    // Сімейна сфера
    parentsImpression: '',
    childImpression: '',
    previousEducation: '',
    familyComposition: '',
    praiseStyle: '',
    punishmentStyle: '',
    homeActivitiesMom: '',
    homeActivitiesDad: '',
    
    // Особистість та поведінка
    tvComputer: '',
    selfEsteem: '',
    selfEsteemComment: '',
    fears: '',
    aggression: '',
    aggressionComment: '',
    anxiety: '',
    anxietyComment: '',
    sociability: '',
    sociabilityComment: '',
    fatigue: '',
    drawingDiagnostics: '',
    drawing_image_path: null,
    childQuotes: '',
    motivation: '',
    motivationComment: '',
    taskAcceptance: '',
    taskAcceptanceComment: '',
    rulesResponsibilities: '',
    favoriteSubjects: '',
    difficultSubjects: '',
    dominantHand: '',
    speechFeatures: '',
    motorSkills: '',
    
    // Інтелектуальна сфера
    generalKnowledge: '',
    seasons: '',
    daysOfWeek: '',
    letters: '',
    domesticAnimals: '',
    wildAnimals: '',
    geometricShapes: '',
    numbers: '',
    generalization: '',
    attention: '',
    visualMemory: '',
    verbalMemory: '',
    longTermMemory: '',
    logic: '',
    
    // Висновки та рекомендації
    conclusion: '',
    recommendations: [],
    aiRecommendations: '',
    otherRecommendations: ''
  });

  const updateFormData = (field: keyof AssessmentData, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async () => {
    // Валідація обов'язкових полів
    if (!formData.firstName || !formData.lastName) {
      toast({
        variant: "destructive",
        title: "Помилка валідації",
        description: "Будь ласка, заповніть ім'я та прізвище дитини",
      });
      return;
    }

    setLoading(true);
    
    try {
      // Розрахунок віку
      let patientAge = null;
      if (formData.birthDate) {
        const birthDate = new Date(formData.birthDate);
        const today = new Date();
        patientAge = today.getFullYear() - birthDate.getFullYear();
        
        if (today.getMonth() < birthDate.getMonth() || 
            (today.getMonth() === birthDate.getMonth() && today.getDate() < birthDate.getDate())) {
          patientAge--;
        }
      }

      // Підготовка даних для збереження
      const assessmentData = {
        basicInfo: {
          studentId: formData.studentId,
          parentPhone: formData.parentPhone,
          lastName: formData.lastName,
          firstName: formData.firstName,
          birthDate: formData.birthDate,
          assessmentDate: formData.assessmentDate,
          readinessStatus: formData.readinessStatus,
          readinessForClass: formData.readinessForClass
        },
        familySphere: {
          parentsImpression: formData.parentsImpression,
          childImpression: formData.childImpression,
          previousEducation: formData.previousEducation,
          familyComposition: formData.familyComposition,
          praiseStyle: formData.praiseStyle,
          punishmentStyle: formData.punishmentStyle,
          homeActivitiesMom: formData.homeActivitiesMom,
          homeActivitiesDad: formData.homeActivitiesDad
        },
        personalityBehavior: {
          tvComputer: formData.tvComputer,
          selfEsteem: formData.selfEsteem,
          selfEsteemComment: formData.selfEsteemComment,
          fears: formData.fears,
          aggression: formData.aggression,
          aggressionComment: formData.aggressionComment,
          anxiety: formData.anxiety,
          anxietyComment: formData.anxietyComment,
          sociability: formData.sociability,
          sociabilityComment: formData.sociabilityComment,
          fatigue: formData.fatigue,
          drawingDiagnostics: formData.drawingDiagnostics,
          drawing_image_path: formData.drawing_image_path,
          childQuotes: formData.childQuotes,
          motivation: formData.motivation,
          motivationComment: formData.motivationComment,
          taskAcceptance: formData.taskAcceptance,
          taskAcceptanceComment: formData.taskAcceptanceComment,
          rulesResponsibilities: formData.rulesResponsibilities,
          favoriteSubjects: formData.favoriteSubjects,
          difficultSubjects: formData.difficultSubjects,
          dominantHand: formData.dominantHand,
          speechFeatures: formData.speechFeatures,
          motorSkills: formData.motorSkills
        },
        intellectualSphere: {
          generalKnowledge: formData.generalKnowledge,
          seasons: formData.seasons,
          daysOfWeek: formData.daysOfWeek,
          letters: formData.letters,
          domesticAnimals: formData.domesticAnimals,
          wildAnimals: formData.wildAnimals,
          geometricShapes: formData.geometricShapes,
          numbers: formData.numbers,
          generalization: formData.generalization,
          attention: formData.attention,
          visualMemory: formData.visualMemory,
          verbalMemory: formData.verbalMemory,
          longTermMemory: formData.longTermMemory,
          logic: formData.logic
        },
        conclusion: formData.conclusion,
        recommendations: formData.recommendations,
        aiRecommendations: formData.aiRecommendations,
        otherRecommendations: formData.otherRecommendations
      };

      if (mode === 'edit' && assessmentId) {
        // Оновлення існуючої анкети
        const { error } = await supabase
          .from('psychological_assessments')
          .update({
            patient_name: `${formData.firstName} ${formData.lastName}`,
            patient_age: patientAge,
            assessment_date: formData.assessmentDate,
            assessment_data: assessmentData
          })
          .eq('id', assessmentId);

        if (error) {
          throw error;
        }

        toast({
          title: "Успіх",
          description: "Карту успішно оновлено",
        });

        navigate(`/assessment/${assessmentId}`);
      } else {
        // Створення нової анкети
        const userId = (await supabase.auth.getUser()).data.user?.id;
        const { data, error } = await supabase
          .from('psychological_assessments')
          .insert([
            {
              patient_name: `${formData.firstName} ${formData.lastName}`,
              patient_age: patientAge,
              assessment_date: formData.assessmentDate,
              assessment_data: assessmentData,
              created_by: userId
            }
          ])
          .select()
          .single();

        if (error) {
          throw error;
        }

        // Створюємо запис дитини
        const fullName = `${formData.firstName} ${formData.lastName}`;
        const { error: childError } = await supabase
          .from('children')
          .insert([{
            child_name: fullName,
            assessment_id: data.id,
            created_by: userId
          }]);

        if (childError) {
          console.error('Помилка створення запису дитини:', childError);
          // Не блокуємо процес, але логуємо помилку
        }

        toast({
          title: "Успіх",
          description: "Карту успішно створено",
        });

        navigate('/');
      }
    } catch (error) {
      console.error('Помилка збереження карти:', error);
      toast({
        variant: "destructive",
        title: "Помилка",
        description: `Не вдалося ${mode === 'edit' ? 'оновити' : 'створити'} карту. Спробуйте ще раз.`,
      });
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: 'basic', title: 'Основна інформація', component: BasicInfo },
    { id: 'family', title: 'Сімейна сфера', component: FamilySphere },
    { id: 'personality', title: 'Особистість та поведінка', component: PersonalityBehavior },
    { id: 'intellectual', title: 'Інтелектуальна сфера', component: IntellectualSphere },
    { id: 'conclusions', title: 'Висновки', component: Conclusions },
    { id: 'recommendations', title: 'Рекомендації', component: Recommendations },
  ];

  return (
    <Card className="max-w-4xl mx-auto">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-xl">
              {mode === 'edit' ? 'Редагування карти' : 'Комплексна оцінка готовності дитини до школи'}
            </CardTitle>
            <CardDescription>
              {mode === 'edit' ? 'Редагування психологічної карти' : 'Комплексна оцінка готовності дитини до школи'}
            </CardDescription>
          </div>
          <Button variant="ghost" onClick={() => navigate('/')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Назад
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-2 md:grid-cols-3 lg:grid-cols-6 h-auto gap-1">
            {tabs.map(tab => (
              <TabsTrigger 
                key={tab.id} 
                value={tab.id}
                className="text-xs h-auto py-3 px-2 text-center leading-tight whitespace-normal"
              >
                {tab.title}
              </TabsTrigger>
            ))}
          </TabsList>
          
          {tabs.map(tab => {
            const Component = tab.component;
            return (
              <TabsContent key={tab.id} value={tab.id} className="mt-6">
                <Component 
                  data={formData} 
                  updateData={updateFormData}
                />
              </TabsContent>
            );
          })}
        </Tabs>

        <div className="flex gap-3 pt-6 border-t mt-6">
          <Button
            variant="outline"
            onClick={() => navigate('/')}
            className="flex-1"
          >
            Скасувати
          </Button>
          <Button
            disabled={loading}
            onClick={handleSubmit}
            className="flex-1"
          >
            {mode === 'edit' ? 'Оновити карту' : 'Зберегти карту'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default AssessmentForm;