import React from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { AssessmentData } from '../AssessmentForm';

interface BasicInfoProps {
  data: AssessmentData;
  updateData: (field: keyof AssessmentData, value: any) => void;
}

export const BasicInfo: React.FC<BasicInfoProps> = ({ data, updateData }) => {
  return (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold">Основна інформація про дитину</h3>
      
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="student_id">ID дитини</Label>
          <Input
            id="student_id"
            value={data.studentId}
            placeholder="Автоматично згенерований ID"
            disabled
            className="bg-muted"
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="parent_phone">Телефон батьків</Label>
          <Input
            id="parent_phone"
          value={data.parentPhone}
          onChange={(e) => updateData('parentPhone', e.target.value)}
            placeholder="+380XXXXXXXXX"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="last_name">
            Прізвище <span className="text-destructive">*</span>
          </Label>
          <Input
            id="last_name"
          value={data.lastName}
          onChange={(e) => updateData('lastName', e.target.value)}
            placeholder="Прізвище дитини"
            required
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="first_name">
            Ім'я <span className="text-destructive">*</span>
          </Label>
          <Input
            id="first_name"
          value={data.firstName}
          onChange={(e) => updateData('firstName', e.target.value)}
            placeholder="Ім'я дитини"
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="birth_date">Дата народження</Label>
          <Input
            id="birth_date"
            type="date"
          value={data.birthDate}
          onChange={(e) => updateData('birthDate', e.target.value)}
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="assessment_date">Дата оцінки</Label>
          <Input
            id="assessment_date"
            type="date"
            value={data.assessmentDate}
            onChange={(e) => updateData('assessmentDate', e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Готовність</Label>
          <RadioGroup
            value={data.readinessStatus}
            onValueChange={(value) => {
              updateData('readinessStatus', value);
              if (value === 'not_ready') {
                updateData('readinessForClass', '');
              }
            }}
            className="flex items-center space-x-4"
          >
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="ready" id="ready" />
              <Label htmlFor="ready">Готовий</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="not_ready" id="not_ready" />
              <Label htmlFor="not_ready">Не готовий</Label>
            </div>
          </RadioGroup>
        </div>
      </div>

      {data.readinessStatus === 'ready' && (
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="class_for_readiness">Клас (для готовності)</Label>
            <Select 
              value={data.readinessForClass}
              onValueChange={(value) => updateData('readinessForClass', value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Оберіть клас" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1">1</SelectItem>
                <SelectItem value="2">2</SelectItem>
                <SelectItem value="3">3</SelectItem>
                <SelectItem value="4">4</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            {/* Пуста колонка для вирівнювання */}
          </div>
        </div>
      )}
    </div>
  );
};