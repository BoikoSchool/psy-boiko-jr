import React from 'react';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { AssessmentData } from '../AssessmentForm';

interface FamilySphereProps {
  data: AssessmentData;
  updateData: (field: keyof AssessmentData, value: any) => void;
}

export const FamilySphere: React.FC<FamilySphereProps> = ({ data, updateData }) => {
  return (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold">Сімейна сфера</h3>
      
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="parentsImpression">Враження про батьків</Label>
          <Textarea
            id="parentsImpression"
            value={data.parentsImpression}
            onChange={(e) => updateData('parentsImpression', e.target.value)}
            placeholder="Опишіть загальне враження про батьків"
            rows={3}
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="childImpression">Враження про дитину</Label>
          <Textarea
            id="childImpression"
            value={data.childImpression}
            onChange={(e) => updateData('childImpression', e.target.value)}
            placeholder="Опишіть загальне враження про дитину"
            rows={3}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="previousEducation">Попередній навчальний заклад</Label>
        <Input
          id="previousEducation"
          value={data.previousEducation}
          onChange={(e) => updateData('previousEducation', e.target.value)}
          placeholder="Назва дитячого садка або іншого закладу"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="familyComposition">Склад сім'ї, взаємини</Label>
        <Textarea
          id="familyComposition"
          value={data.familyComposition}
          onChange={(e) => updateData('familyComposition', e.target.value)}
          placeholder="Опишіть склад родини та характер взаємин"
          rows={3}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="praiseStyle">За що хвалять і як</Label>
          <Textarea
            id="praiseStyle"
            value={data.praiseStyle}
            onChange={(e) => updateData('praiseStyle', e.target.value)}
            placeholder="Опишіть систему заохочень"
            rows={3}
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="punishmentStyle">За що і як карають/сварять</Label>
          <Textarea
            id="punishmentStyle"
            value={data.punishmentStyle}
            onChange={(e) => updateData('punishmentStyle', e.target.value)}
            placeholder="Опишіть систему покарань"
            rows={3}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="homeActivitiesMom">Разом з мамою</Label>
          <Textarea
            id="homeActivitiesMom"
            value={data.homeActivitiesMom}
            onChange={(e) => updateData('homeActivitiesMom', e.target.value)}
            placeholder="Спільні заняття з мамою"
            rows={2}
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="homeActivitiesDad">Разом з татом</Label>
          <Textarea
            id="homeActivitiesDad"
            value={data.homeActivitiesDad}
            onChange={(e) => updateData('homeActivitiesDad', e.target.value)}
            placeholder="Спільні заняття з татом"
            rows={2}
          />
        </div>
      </div>
    </div>
  );
};