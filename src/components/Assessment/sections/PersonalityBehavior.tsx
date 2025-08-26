import React, { useState } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { AssessmentData } from '../AssessmentForm';

interface PersonalityBehaviorProps {
  data: AssessmentData;
  updateData: (field: keyof AssessmentData, value: any) => void;
}

export const PersonalityBehavior: React.FC<PersonalityBehaviorProps> = ({ data, updateData }) => {
  const { toast } = useToast();
  const [uploading, setUploading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);

  const handleUpload = async (selected: File) => {
    try {
      setUploading(true);
      const { data: auth } = await supabase.auth.getUser();
      const user = auth?.user;
      if (!user) {
        toast({ variant: 'destructive', title: 'Помилка', description: 'Потрібно увійти, щоб завантажити файл' });
        return;
      }
      const ext = selected.name.split('.').pop();
      const path = `${user.id}/${crypto.randomUUID()}.${ext}`;
      const { error } = await supabase.storage.from('drawings').upload(path, selected, {
        contentType: selected.type,
      });
      if (error) throw error;
      updateData('drawing_image_path', path as any);
      toast({ title: 'Завантажено', description: 'Малюнок додано до карти' });
    } catch (e) {
      console.error(e);
      toast({ variant: 'destructive', title: 'Помилка завантаження', description: 'Спробуйте інший файл' });
    } finally {
      setUploading(false);
    }
  };

  const handleAnalyze = async () => {
    try {
      if (!data.drawing_image_path) {
        toast({ variant: 'destructive', title: 'Немає зображення', description: 'Додайте малюнок для аналізу' });
        return;
      }
      setAnalyzing(true);
      const { data: pub } = supabase.storage
        .from('drawings')
        .getPublicUrl(data.drawing_image_path as string);
      const imageUrl = pub.publicUrl;

      const { data: result } = await supabase.functions.invoke('analyze-drawing', {
        body: { imageUrl, language: 'uk' },
      });

      const payload = result as any;
      if (!payload || payload.success === false) {
        throw new Error(payload?.message || 'Недостатньо квоти або помилка провайдера');
      }
      const analysis = payload.analysis as string;
      if (!analysis) throw new Error('Не вдалось отримати аналіз');

      const existing = data.drawingDiagnostics?.trim();
      const merged = existing ? `${existing}\n\n— Аналіз ШІ —\n${analysis}` : analysis;
      updateData('drawingDiagnostics', merged);

      toast({ title: 'Готово', description: 'Аналіз малюнка додано' });
    } catch (e: any) {
      console.error(e);
      toast({ variant: 'destructive', title: 'Помилка аналізу', description: e?.message || 'Спробуйте пізніше' });
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold">Особистість та поведінка</h3>
      
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="tvComputer">ТБ комп'ютер</Label>
          <Textarea
            id="tvComputer"
            value={data.tvComputer}
            onChange={(e) => updateData('tvComputer', e.target.value)}
            placeholder="Відношення до телевізора та комп'ютера"
            rows={2}
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="selfEsteem">Самооцінка</Label>
          <Select 
            value={data.selfEsteem} 
            onValueChange={(value) => updateData('selfEsteem', value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Оберіть рівень" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="high">Висока</SelectItem>
              <SelectItem value="adequate">Адекватна</SelectItem>
              <SelectItem value="low">Низька</SelectItem>
            </SelectContent>
          </Select>
          <Textarea
            value={data.selfEsteemComment || ''}
            onChange={(e) => updateData('selfEsteemComment', e.target.value)}
            placeholder="Коментар до самооцінки"
            rows={2}
            className="mt-2"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="fears">Страхи</Label>
          <Textarea
            id="fears"
            value={data.fears}
            onChange={(e) => updateData('fears', e.target.value)}
            placeholder="Основні страхи дитини"
            rows={2}
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="aggression">Агресія</Label>
          <Select 
            value={data.aggression} 
            onValueChange={(value) => updateData('aggression', value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Рівень агресії" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">Відсутня</SelectItem>
              <SelectItem value="low">Низький</SelectItem>
              <SelectItem value="medium">Середній</SelectItem>
              <SelectItem value="high">Високий</SelectItem>
            </SelectContent>
          </Select>
          <Textarea
            value={data.aggressionComment || ''}
            onChange={(e) => updateData('aggressionComment', e.target.value)}
            placeholder="Коментар до агресії"
            rows={2}
            className="mt-2"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="anxiety">Тривожність</Label>
          <Select 
            value={data.anxiety} 
            onValueChange={(value) => updateData('anxiety', value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Рівень тривожності" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="low">Низький</SelectItem>
              <SelectItem value="medium">Середній</SelectItem>
              <SelectItem value="high">Високий</SelectItem>
            </SelectContent>
          </Select>
          <Textarea
            value={data.anxietyComment || ''}
            onChange={(e) => updateData('anxietyComment', e.target.value)}
            placeholder="Коментар до тривожності"
            rows={2}
            className="mt-2"
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="sociability">Товариськість</Label>
          <Select 
            value={data.sociability} 
            onValueChange={(value) => updateData('sociability', value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Рівень товариськості" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="low">Замкнутий</SelectItem>
              <SelectItem value="medium">Помірний</SelectItem>
              <SelectItem value="high">Дуже товариський</SelectItem>
            </SelectContent>
          </Select>
          <Textarea
            value={data.sociabilityComment || ''}
            onChange={(e) => updateData('sociabilityComment', e.target.value)}
            placeholder="Коментар до товариськості"
            rows={2}
            className="mt-2"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="fatigue">Стомлюваність, активність</Label>
        <Textarea
          id="fatigue"
          value={data.fatigue}
          onChange={(e) => updateData('fatigue', e.target.value)}
          placeholder="Швидкість втоми, рівень активності"
          rows={2}
        />
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="drawingDiagnostics">Діагностика малюнка</Label>
          <Button
            type="button"
            size="sm"
            variant="secondary"
            onClick={handleAnalyze}
            disabled={analyzing || !data.drawing_image_path}
          >
            {analyzing ? 'Аналізуємо…' : 'Аналізувати за допомогою ШІ'}
          </Button>
        </div>
        <Textarea
          id="drawingDiagnostics"
          value={data.drawingDiagnostics}
          onChange={(e) => updateData('drawingDiagnostics', e.target.value)}
          placeholder="Результати аналізу малюнків дитини"
          rows={4}
        />
        {!data.drawing_image_path && (
          <p className="text-xs text-muted-foreground">Щоб запустити аналіз, додайте малюнок вище.</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="drawingImage">Малюнок дитини (фото/скан)</Label>
        {data.drawing_image_path ? (
          (() => {
            const url = supabase.storage.from('drawings').getPublicUrl(data.drawing_image_path as string).data.publicUrl;
            return (
              <div className="space-y-2">
                <img
                  src={url}
                  alt="Малюнок дитини — оцінювання"
                  className="max-h-56 rounded-md object-contain border"
                  loading="lazy"
                />
                <div className="flex items-center gap-3">
                  <a href={url} target="_blank" rel="noopener noreferrer" className="text-sm underline">
                    Відкрити оригінал
                  </a>
                  <Button
                    variant="outline"
                    type="button"
                    onClick={() => updateData('drawing_image_path', null)}
                  >
                    Видалити
                  </Button>
                </div>
              </div>
            );
          })()
        ) : (
          <Input
            id="drawingImage"
            type="file"
            accept="image/*"
            disabled={uploading}
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleUpload(f);
            }}
          />
        )}
        <p className="text-xs text-muted-foreground">Формати: JPG, PNG, HEIC. До 10MB.</p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="childQuotes">Цитати дитини</Label>
        <Textarea
          id="childQuotes"
          value={data.childQuotes}
          onChange={(e) => updateData('childQuotes', e.target.value)}
          placeholder="Характерні вислови дитини"
          rows={2}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="motivation">Мотивація</Label>
          <Select 
            value={data.motivation} 
            onValueChange={(value) => updateData('motivation', value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Рівень мотивації" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="low">Низький</SelectItem>
              <SelectItem value="medium">Середній</SelectItem>
              <SelectItem value="high">Високий</SelectItem>
            </SelectContent>
          </Select>
          <Textarea
            value={data.motivationComment || ''}
            onChange={(e) => updateData('motivationComment', e.target.value)}
            placeholder="Коментар до мотивації"
            rows={2}
            className="mt-2"
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="taskAcceptance">Прийняття завдання, інструкцій</Label>
          <Select 
            value={data.taskAcceptance} 
            onValueChange={(value) => updateData('taskAcceptance', value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Рівень прийняття" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="good">Добре</SelectItem>
              <SelectItem value="medium">Середнє</SelectItem>
              <SelectItem value="poor">Погане</SelectItem>
            </SelectContent>
          </Select>
          <Textarea
            value={data.taskAcceptanceComment || ''}
            onChange={(e) => updateData('taskAcceptanceComment', e.target.value)}
            placeholder="Коментар до прийняття завдань"
            rows={2}
            className="mt-2"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="rulesResponsibilities">Правила, рамки, обов'язки</Label>
        <Textarea
          id="rulesResponsibilities"
          value={data.rulesResponsibilities}
          onChange={(e) => updateData('rulesResponsibilities', e.target.value)}
          placeholder="Ставлення до правил та обов'язків"
          rows={2}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="favoriteSubjects">Улюблені предмети</Label>
          <Textarea
            id="favoriteSubjects"
            value={data.favoriteSubjects}
            onChange={(e) => updateData('favoriteSubjects', e.target.value)}
            placeholder="Що подобається вивчати"
            rows={2}
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="difficultSubjects">Важкі предмети</Label>
          <Textarea
            id="difficultSubjects"
            value={data.difficultSubjects}
            onChange={(e) => updateData('difficultSubjects', e.target.value)}
            placeholder="Що важко дається"
            rows={2}
          />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label htmlFor="dominantHand">Провідна рука</Label>
          <Select 
            value={data.dominantHand} 
            onValueChange={(value) => updateData('dominantHand', value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Оберіть руку" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="right">Права</SelectItem>
              <SelectItem value="left">Ліва</SelectItem>
              <SelectItem value="both">Обидві</SelectItem>
            </SelectContent>
          </Select>
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="speechFeatures">Особливості мови</Label>
          <Textarea
            id="speechFeatures"
            value={data.speechFeatures}
            onChange={(e) => updateData('speechFeatures', e.target.value)}
            placeholder="Особливості мовлення"
            rows={2}
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="motorSkills">Моторика</Label>
          <Select 
            value={data.motorSkills} 
            onValueChange={(value) => updateData('motorSkills', value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Рівень розвитку" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="good">Добра</SelectItem>
              <SelectItem value="medium">Середня</SelectItem>
              <SelectItem value="poor">Потребує розвитку</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
};
