import React from 'react';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AssessmentData } from '../AssessmentForm';

interface IntellectualSphereProps {
  data: AssessmentData;
  updateData: (field: keyof AssessmentData, value: any) => void;
}

export const IntellectualSphere: React.FC<IntellectualSphereProps> = ({ data, updateData }) => {
  const skillLevels = [
    { value: "excellent", label: "Відмінно" },
    { value: "good", label: "Добре" },
    { value: "satisfactory", label: "Задовільно" },
    { value: "needs_improvement", label: "Потребує покращення" },
    { value: "poor", label: "Погано" }
  ];

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold">Інтелектуальна сфера</h3>
      
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="generalKnowledge">Загальні знання</Label>
          <Select 
            value={data.generalKnowledge} 
            onValueChange={(value) => updateData('generalKnowledge', value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Оберіть рівень" />
            </SelectTrigger>
            <SelectContent>
              {skillLevels.map(level => (
                <SelectItem key={level.value} value={level.value}>
                  {level.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="seasons">Пори року</Label>
          <Select 
            value={data.seasons} 
            onValueChange={(value) => updateData('seasons', value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Знання пір року" />
            </SelectTrigger>
            <SelectContent>
              {skillLevels.map(level => (
                <SelectItem key={level.value} value={level.value}>
                  {level.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="daysOfWeek">Дні тижня</Label>
          <Select 
            value={data.daysOfWeek} 
            onValueChange={(value) => updateData('daysOfWeek', value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Знання днів тижня" />
            </SelectTrigger>
            <SelectContent>
              {skillLevels.map(level => (
                <SelectItem key={level.value} value={level.value}>
                  {level.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="letters">Літери</Label>
          <Select 
            value={data.letters} 
            onValueChange={(value) => updateData('letters', value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Знання літер" />
            </SelectTrigger>
            <SelectContent>
              {skillLevels.map(level => (
                <SelectItem key={level.value} value={level.value}>
                  {level.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="domesticAnimals">Домашні тварини</Label>
          <Select 
            value={data.domesticAnimals} 
            onValueChange={(value) => updateData('domesticAnimals', value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Знання домашніх тварин" />
            </SelectTrigger>
            <SelectContent>
              {skillLevels.map(level => (
                <SelectItem key={level.value} value={level.value}>
                  {level.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="wildAnimals">Дикі тварини</Label>
          <Select 
            value={data.wildAnimals} 
            onValueChange={(value) => updateData('wildAnimals', value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Знання диких тварин" />
            </SelectTrigger>
            <SelectContent>
              {skillLevels.map(level => (
                <SelectItem key={level.value} value={level.value}>
                  {level.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="geometricShapes">Геометричні фігури</Label>
          <Select 
            value={data.geometricShapes} 
            onValueChange={(value) => updateData('geometricShapes', value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Знання фігур" />
            </SelectTrigger>
            <SelectContent>
              {skillLevels.map(level => (
                <SelectItem key={level.value} value={level.value}>
                  {level.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="numbers">Цифри</Label>
          <Select 
            value={data.numbers} 
            onValueChange={(value) => updateData('numbers', value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Знання цифр" />
            </SelectTrigger>
            <SelectContent>
              {skillLevels.map(level => (
                <SelectItem key={level.value} value={level.value}>
                  {level.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="generalization">Узагальнення</Label>
          <Select 
            value={data.generalization} 
            onValueChange={(value) => updateData('generalization', value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Здатність узагальнювати" />
            </SelectTrigger>
            <SelectContent>
              {skillLevels.map(level => (
                <SelectItem key={level.value} value={level.value}>
                  {level.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="attention">Увага</Label>
          <Select 
            value={data.attention} 
            onValueChange={(value) => updateData('attention', value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Рівень уваги" />
            </SelectTrigger>
            <SelectContent>
              {skillLevels.map(level => (
                <SelectItem key={level.value} value={level.value}>
                  {level.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label htmlFor="visualMemory">Пам'ять зорова</Label>
          <Select 
            value={data.visualMemory} 
            onValueChange={(value) => updateData('visualMemory', value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Зорова пам'ять" />
            </SelectTrigger>
            <SelectContent>
              {skillLevels.map(level => (
                <SelectItem key={level.value} value={level.value}>
                  {level.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="verbalMemory">Пам'ять вербальна</Label>
          <Select 
            value={data.verbalMemory} 
            onValueChange={(value) => updateData('verbalMemory', value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Вербальна пам'ять" />
            </SelectTrigger>
            <SelectContent>
              {skillLevels.map(level => (
                <SelectItem key={level.value} value={level.value}>
                  {level.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="longTermMemory">Довготривала пам'ять</Label>
          <Select 
            value={data.longTermMemory} 
            onValueChange={(value) => updateData('longTermMemory', value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Довготривала пам'ять" />
            </SelectTrigger>
            <SelectContent>
              {skillLevels.map(level => (
                <SelectItem key={level.value} value={level.value}>
                  {level.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="logic">Логіка</Label>
        <Select 
          value={data.logic} 
          onValueChange={(value) => updateData('logic', value)}
        >
          <SelectTrigger>
            <SelectValue placeholder="Логічне мислення" />
          </SelectTrigger>
          <SelectContent>
            {skillLevels.map(level => (
              <SelectItem key={level.value} value={level.value}>
                {level.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
};