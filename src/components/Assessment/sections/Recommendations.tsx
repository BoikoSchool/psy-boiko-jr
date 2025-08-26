import React from 'react';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Loader2 } from 'lucide-react';
import { AssessmentData } from '../AssessmentForm';

interface RecommendationsProps {
  data: AssessmentData;
  updateData: (field: keyof AssessmentData, value: any) => void;
}

export const Recommendations: React.FC<RecommendationsProps> = ({ data, updateData }) => {
  const recommendations = [
    { key: 'psychology_consultation', label: 'Консультація психолога' },
    { key: 'work_with_rules', label: 'Робота з рамками та правилами, режим дня' },
    { key: 'additional_classes', label: 'Необхідні додаткові заняття' },
    { key: 'logic_development', label: 'Логіка' },
    { key: 'motor_development', label: 'Моторика' },
    { key: 'memory_development', label: "Пам'ять" },
    { key: 'speech_therapy', label: 'Логопед' },
    { key: 'attention_development', label: 'Увага' },
    { key: 'general_knowledge_development', label: 'Загальні знання' },
    { key: 'motivation_development', label: 'Розвивати мотивацію' },
    { key: 'adaptation_issues', label: 'Можливі проблеми з адаптацією' },
    { key: 'gadget_control', label: 'Контроль ТБ та гаджетів' },
    { key: 'parent_time', label: 'Проводити час з мамою/татом' },
  ];

  const { toast } = useToast();
  const [aiLoading, setAiLoading] = React.useState(false);

  const handleAnalyzeAI = async () => {
    try {
      setAiLoading(true);
      const { data: result } = await supabase.functions.invoke('generate-recommendations', {
        body: { assessment: data, language: 'uk' },
      });
      const payload = result as any;
      if (!payload || payload.success === false) {
        throw new Error(payload?.message || 'Помилка під час генерації рекомендацій');
      }
      const text: string = payload?.recommendations || payload?.analysis || payload?.text || '';
      if (!text) throw new Error('Не вдалося отримати рекомендації');

      const existing = (data.aiRecommendations || '').trim();
      const merged = existing ? `${existing}\n\n${text}` : text;
      updateData('aiRecommendations', merged);
      toast({ title: 'Готово', description: 'Рекомендації ШІ згенеровано' });
    } catch (e: any) {
      toast({ variant: 'destructive', title: 'Помилка', description: e?.message || 'Не вдалося згенерувати' });
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold">Рекомендації</h3>
      
      <div className="space-y-4">
        <Label>Оберіть необхідні рекомендації:</Label>
        <div className="grid grid-cols-2 gap-4">
          {recommendations.map((rec) => (
            <div key={rec.key} className="flex items-center space-x-2">
              <Checkbox
                id={rec.key}
                checked={Array.isArray(data.recommendations) && data.recommendations.includes(rec.label)}
                onCheckedChange={(checked) => {
                  const currentRecs = Array.isArray(data.recommendations) ? data.recommendations : [];
                  if (checked) {
                    updateData('recommendations', [...currentRecs, rec.label]);
                  } else {
                    updateData('recommendations', currentRecs.filter(r => r !== rec.label));
                  }
                }}
              />
              <Label
                htmlFor={rec.key}
                className="text-sm font-normal cursor-pointer"
              >
                {rec.label}
              </Label>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="aiRecommendations">Рекомендації ШІ</Label>
          <Button size="sm" onClick={handleAnalyzeAI} disabled={aiLoading}>
            {aiLoading ? (<><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Аналіз...</>) : 'Аналізувати за допомогою ШІ'}
          </Button>
        </div>
        <Textarea
          id="aiRecommendations"
          value={data.aiRecommendations || ''}
          onChange={(e) => updateData('aiRecommendations', e.target.value)}
          placeholder="Тут з’являться стислі рекомендації, згенеровані ШІ на основі всієї карти..."
          rows={6}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="otherRecommendations">Інші рекомендації</Label>
        <Textarea
          id="otherRecommendations"
          value={data.otherRecommendations || ''}
          onChange={(e) => updateData('otherRecommendations', e.target.value)}
          placeholder="Додаткові специфічні рекомендації для даної дитини..."
          rows={5}
        />
      </div>

      <div className="bg-muted p-4 rounded-lg">
        <p className="text-sm text-muted-foreground">
          <strong>Важливо:</strong> Рекомендації повинні бути конкретними та орієнтованими на потреби конкретної дитини. 
          Врахуйте результати всіх попередніх розділів при формуванні рекомендацій.
        </p>
      </div>
    </div>
  );
};