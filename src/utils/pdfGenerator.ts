import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

interface AssessmentData {
  basicInfo?: {
    firstName?: string;
    lastName?: string;
    birthDate?: string;
    parentPhone?: string;
    readinessForClass?: string;
    studentId?: string;
  };
  familySphere?: {
    familyComposition?: string;
    parentsImpression?: string;
    childImpression?: string;
    previousEducation?: string;
    praiseStyle?: string;
    punishmentStyle?: string;
    homeActivitiesMom?: string;
    homeActivitiesDad?: string;
  };
  personalityBehavior?: {
    tvComputer?: string;
    selfEsteem?: string;
    selfEsteemComment?: string;
    fears?: string;
    aggression?: string;
    aggressionComment?: string;
    anxiety?: string;
    anxietyComment?: string;
    sociability?: string;
    sociabilityComment?: string;
    fatigue?: string;
    drawingDiagnostics?: string;
    childQuotes?: string;
    motivation?: string;
    motivationComment?: string;
    taskAcceptance?: string;
    taskAcceptanceComment?: string;
    rulesResponsibilities?: string;
    favoriteSubjects?: string;
    difficultSubjects?: string;
    dominantHand?: string;
    speechFeatures?: string;
    motorSkills?: string;
  };
  intellectualSphere?: {
    generalKnowledge?: string;
    generalization?: string;
    attention?: string;
    visualMemory?: string;
    verbalMemory?: string;
    longTermMemory?: string;
    logic?: string;
    daysOfWeek?: string;
    domesticAnimals?: string;
    geometricShapes?: string;
    letters?: string;
    numbers?: string;
    seasons?: string;
    wildAnimals?: string;
  };
  conclusion?: string;
  otherRecommendations?: string;
  recommendations?: string[];
}

export const generateAssessmentPDF = async (
  assessmentData: AssessmentData,
  patientName: string,
  assessmentDate: string
) => {
  // Створюємо HTML контент
  const htmlContent = createHTMLContent(assessmentData, patientName, assessmentDate);
  
  // Створюємо тимчасовий div для рендерингу
  const tempDiv = document.createElement('div');
  tempDiv.innerHTML = htmlContent;
  tempDiv.style.position = 'absolute';
  tempDiv.style.left = '-9999px';
  tempDiv.style.top = '0';
  tempDiv.style.width = '210mm';
  tempDiv.style.fontFamily = 'Arial, sans-serif';
  tempDiv.style.fontSize = '12px';
  tempDiv.style.lineHeight = '1.4';
  tempDiv.style.color = '#000';
  tempDiv.style.backgroundColor = '#fff';
  tempDiv.style.padding = '20px';
  
  document.body.appendChild(tempDiv);
  
  try {
    // Налаштування для високої якості зображень
    const canvas = await html2canvas(tempDiv, {
      scale: 2.5, // Збільшили для кращої якості логотипу
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#ffffff',
      width: tempDiv.scrollWidth,
      height: tempDiv.scrollHeight,
      imageTimeout: 0,
      logging: false,
      onclone: (clonedDoc) => {
        const clonedElement = clonedDoc.querySelector('div');
        if (clonedElement) {
          clonedElement.style.fontFamily = 'Arial, sans-serif';
          // Покращуємо рендеринг зображень
          const images = clonedElement.querySelectorAll('img');
          images.forEach(img => {
            img.style.imageRendering = 'crisp-edges';
            img.style.imageRendering = '-webkit-crisp-edges';
          });
        }
      }
    });
    
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
      compress: true // Увімкнули стиснення
    });
    
    const imgData = canvas.toDataURL('image/png'); // Використовуємо PNG для кращої якості логотипу
    const imgWidth = 210;
    const pageHeight = 297;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;
    
    let heightLeft = imgHeight;
    let position = 0;
    
    pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight, undefined, 'FAST'); // PNG з швидким рендерингом
    heightLeft -= pageHeight;
    
    while (heightLeft >= 0) {
      position = heightLeft - imgHeight;
      pdf.addPage();
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight, undefined, 'FAST');
      heightLeft -= pageHeight;
    }
    
    const fileName = `Anketa_${patientName.replace(/[^a-zA-Zа-яА-ЯІіЇїЄє0-9]/g, '_')}_${assessmentDate.replace(/\./g, '_')}.pdf`;
    pdf.save(fileName);
    
  } finally {
    document.body.removeChild(tempDiv);
  }
};

import { translateValue } from './translations';

const createHTMLContent = (
  assessmentData: AssessmentData,
  patientName: string,
  assessmentDate: string
): string => {
  const lastName = assessmentData.basicInfo?.lastName || '_________________';
  const firstName = assessmentData.basicInfo?.firstName || '_________________';
  const birthDate = assessmentData.basicInfo?.birthDate || '_________________';
  const readinessValue = assessmentData.basicInfo?.readinessForClass || '';
  const readinessText = readinessValue ? `Готовий до ${translateValue('readinessForClass', readinessValue)} класу` : 'Готовність до навчання: ___________';
  
  return `
    <div style="max-width: 210mm; margin: 0 auto; padding: 20px; font-family: Arial, sans-serif; background: white;">
      <div style="position: relative; margin-bottom: 20px; min-height: 80px;">
        <img src="/lovable-uploads/1f417c3b-ab08-40b6-a066-ee97afd435e2.png" alt="School Logo" crossorigin="anonymous" style="position: absolute; left: 0; top: 0; height: 80px; width: auto; object-fit: contain;" />
        <div style="text-align: right; font-size: 16px; font-weight: bold;">
          МОЛОДША ШКОЛА
        </div>
      </div>
      
      <div style="text-align: center; font-size: 18px; font-weight: bold; margin-bottom: 20px;">
        КАРТА ОБСТЕЖЕННЯ ДИТИНИ
      </div>
      
      <div style="margin-bottom: 20px;">
        <p><strong>Прізвище:</strong> ${lastName} &nbsp;&nbsp;&nbsp;&nbsp; <strong>Ім'я:</strong> ${firstName}</p>
        <p style="text-align: center;"><strong>Дата народження:</strong> ${birthDate}</p>
        <p style="text-align: center;">${readinessText}</p>
      </div>
      
      <div style="margin-bottom: 30px;">
        <h3 style="font-size: 14px; font-weight: bold; margin-bottom: 15px;">Сімейна сфера</h3>
        <div style="font-size: 10px;">
          ${createField('Враження про батьків:', assessmentData.familySphere?.parentsImpression)}
          ${createField('Враження про дитину:', assessmentData.familySphere?.childImpression)}
          ${createField('Попередній навчальний заклад:', assessmentData.familySphere?.previousEducation)}
          ${createField('Склад сім\'ї, взаємини:', assessmentData.familySphere?.familyComposition)}
          ${createField('За що хвалять і як:', assessmentData.familySphere?.praiseStyle)}
          ${createField('За що і як карають/сварять:', assessmentData.familySphere?.punishmentStyle)}
          ${createField('Разом з мамою:', assessmentData.familySphere?.homeActivitiesMom)}
          ${createField('Разом з татом:', assessmentData.familySphere?.homeActivitiesDad)}
        </div>
      </div>
      
      <div style="margin-bottom: 30px;">
        <h3 style="font-size: 14px; font-weight: bold; margin-bottom: 15px;">Особистість і поведінка</h3>
        <div style="font-size: 10px;">
          ${createField('ТБ, комп\'ютер:', assessmentData.personalityBehavior?.tvComputer)}
          ${createField('Самооцінка:', assessmentData.personalityBehavior?.selfEsteem, 'selfEsteem', assessmentData.personalityBehavior?.selfEsteemComment)}
          ${createField('Страхи:', assessmentData.personalityBehavior?.fears)}
          ${createField('Агресія:', assessmentData.personalityBehavior?.aggression, 'aggression', assessmentData.personalityBehavior?.aggressionComment)}
          ${createField('Тривожність:', assessmentData.personalityBehavior?.anxiety, 'anxiety', assessmentData.personalityBehavior?.anxietyComment)}
          ${createField('Товариськість:', assessmentData.personalityBehavior?.sociability, 'sociability', assessmentData.personalityBehavior?.sociabilityComment)}
          ${createField('Стомлюваність, активність:', assessmentData.personalityBehavior?.fatigue)}
          ${createField('Прийняття завдань:', assessmentData.personalityBehavior?.taskAcceptance, 'taskAcceptance', assessmentData.personalityBehavior?.taskAcceptanceComment)}
          ${createField('Мотивація:', assessmentData.personalityBehavior?.motivation, 'motivation', assessmentData.personalityBehavior?.motivationComment)}
          ${createField('Улюблені предмети:', assessmentData.personalityBehavior?.favoriteSubjects)}
          ${createField('Важкі предмети:', assessmentData.personalityBehavior?.difficultSubjects)}
          ${createField('Провідна рука:', assessmentData.personalityBehavior?.dominantHand, 'dominantHand')}
          ${createField('Особливості мови:', assessmentData.personalityBehavior?.speechFeatures)}
          ${createField('Моторика:', assessmentData.personalityBehavior?.motorSkills, 'motorSkills')}
        </div>
      </div>
      
      <div style="margin-bottom: 30px;">
        <h3 style="font-size: 14px; font-weight: bold; margin-bottom: 15px;">Інтелектуальна сфера</h3>
        <div style="font-size: 10px;">
          ${createField('Загальні знання:', assessmentData.intellectualSphere?.generalKnowledge, 'generalKnowledge')}
          ${createField('Узагальнення:', assessmentData.intellectualSphere?.generalization, 'generalization')}
          ${createField('Увага:', assessmentData.intellectualSphere?.attention, 'attention')}
          ${createField('Пам\'ять зорова:', assessmentData.intellectualSphere?.visualMemory, 'visualMemory')}
          ${createField('Пам\'ять вербальна:', assessmentData.intellectualSphere?.verbalMemory, 'verbalMemory')}
          ${createField('Довготривала пам\'ять:', assessmentData.intellectualSphere?.longTermMemory, 'longTermMemory')}
          ${createField('Логіка:', assessmentData.intellectualSphere?.logic, 'logic')}
          ${createField('Дні тижня:', assessmentData.intellectualSphere?.daysOfWeek, 'daysOfWeek')}
          ${createField('Домашні тварини:', assessmentData.intellectualSphere?.domesticAnimals, 'domesticAnimals')}
          ${createField('Геометричні фігури:', assessmentData.intellectualSphere?.geometricShapes, 'geometricShapes')}
          ${createField('Літери:', assessmentData.intellectualSphere?.letters, 'letters')}
          ${createField('Цифри:', assessmentData.intellectualSphere?.numbers, 'numbers')}
          ${createField('Пори року:', assessmentData.intellectualSphere?.seasons, 'seasons')}
          ${createField('Дикі тварини:', assessmentData.intellectualSphere?.wildAnimals, 'wildAnimals')}
        </div>
      </div>
      
      <div style="margin-bottom: 30px;">
        <h3 style="font-size: 14px; font-weight: bold; text-align: center; margin-bottom: 15px;">Висновок:</h3>
        <div style="font-size: 10px;">
          <p>${assessmentData.conclusion || '_'.repeat(100)}</p>
        </div>
      </div>
      
      <div style="margin-bottom: 30px;">
        <h3 style="font-size: 14px; font-weight: bold; text-align: center; margin-bottom: 15px;">Рекомендації:</h3>
        <div style="font-size: 10px;">
          ${createRecommendationsList(assessmentData.recommendations)}
        </div>
      </div>
      
      <div style="margin-bottom: 30px;">
        <h3 style="font-size: 14px; font-weight: bold; text-align: center; margin-bottom: 15px;">Інші рекомендації</h3>
        <div style="font-size: 10px;">
          <p>${assessmentData.otherRecommendations || '_'.repeat(100)}</p>
        </div>
      </div>
      
      <div style="margin-top: 40px;">
        <p style="font-weight: bold;">Психолог _________________________________</p>
      </div>
    </div>
  `;
};

const createField = (label: string, value?: string, fieldKey?: string, comment?: string): string => {
  const translatedValue = fieldKey ? translateValue(fieldKey, value || '') : value;
  const displayValue = translatedValue || '_'.repeat(50);
  const fullValue = comment ? `${displayValue}. ${comment}` : displayValue;
  return `
    <div style="margin-bottom: 12px;">
      <strong>${label}</strong> ${fullValue}
    </div>
  `;
};

const createRecommendationsList = (recommendations?: string[]): string => {
  if (!recommendations || recommendations.length === 0) {
    return '<p>Рекомендації не обрано</p>';
  }
  
  return recommendations.map((recommendation, index) => 
    `<p>${index + 1}. ${recommendation}</p>`
  ).join('');
};
