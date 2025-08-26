import React from 'react';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { AssessmentData } from '../AssessmentForm';

interface ConclusionsProps {
  data: AssessmentData;
  updateData: (field: keyof AssessmentData, value: any) => void;
}

export const Conclusions: React.FC<ConclusionsProps> = ({ data, updateData }) => {
  return (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold">Висновки</h3>
      
      <div className="space-y-2">
        <Label htmlFor="conclusion">Загальний висновок</Label>
        <Textarea
          id="conclusion"
          value={data.conclusion}
          onChange={(e) => updateData('conclusion', e.target.value)}
          placeholder="Опишіть загальний висновок щодо готовності дитини до школи, її сильні сторони, області для розвитку та рекомендації..."
          rows={10}
          className="min-h-[200px]"
        />
      </div>
      
      <div className="bg-muted p-4 rounded-lg">
        <p className="text-sm text-muted-foreground">
          <strong>Рекомендації для висновку:</strong>
        </p>
        <ul className="text-sm text-muted-foreground mt-2 space-y-1">
          <li>• Оцініть загальну готовність дитини до навчання</li>
          <li>• Відзначте сильні сторони та таланти</li>
          <li>• Вкажіть області, що потребують додаткової уваги</li>
          <li>• Надайте конкретні рекомендації для батьків та вчителів</li>
          <li>• Опишіть очікувані труднощі та способи їх подолання</li>
        </ul>
      </div>
    </div>
  );
};