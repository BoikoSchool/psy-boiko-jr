// Функція для перекладу значень з форми
export const translateValue = (field: string, value: string): string => {
  const translations: Record<string, Record<string, string>> = {
    readinessForClass: {
      'ready': 'Готовий',
      'not_ready': 'Не готовий',
      'partially_ready': 'Частково готовий'
    },
    readinessStatus: {
      'ready': 'Готовий',
      'not_ready': 'Не готовий'
    },
    selfEsteem: {
      'high': 'Висока',
      'adequate': 'Адекватна', 
      'low': 'Низька'
    },
    aggression: {
      'none': 'Відсутня',
      'low': 'Низький',
      'medium': 'Середній',
      'high': 'Високий'
    },
    anxiety: {
      'low': 'Низький',
      'medium': 'Середній',
      'high': 'Високий'
    },
    sociability: {
      'low': 'Замкнутий',
      'medium': 'Помірний',
      'high': 'Дуже товариський'
    },
    motivation: {
      'low': 'Низький',
      'medium': 'Середній',
      'high': 'Високий'
    },
    taskAcceptance: {
      'good': 'Добре',
      'medium': 'Середнє',
      'poor': 'Погане'
    },
    dominantHand: {
      'right': 'Права',
      'left': 'Ліва',
      'both': 'Обидві'
    },
    motorSkills: {
      'good': 'Добра',
      'medium': 'Середня',
      'poor': 'Потребує розвитку'
    },
    // Рівні знань для інтелектуальної сфери
    generalKnowledge: {
      'excellent': 'Відмінно',
      'good': 'Добре',
      'satisfactory': 'Задовільно',
      'needs_improvement': 'Потребує покращення',
      'poor': 'Погано'
    },
    generalization: {
      'excellent': 'Відмінно',
      'good': 'Добре',
      'satisfactory': 'Задовільно',
      'needs_improvement': 'Потребує покращення',
      'poor': 'Погано'
    },
    attention: {
      'excellent': 'Відмінно',
      'good': 'Добре',
      'satisfactory': 'Задовільно',
      'needs_improvement': 'Потребує покращення',
      'poor': 'Погано'
    },
    visualMemory: {
      'excellent': 'Відмінно',
      'good': 'Добре',
      'satisfactory': 'Задовільно',
      'needs_improvement': 'Потребує покращення',
      'poor': 'Погано'
    },
    verbalMemory: {
      'excellent': 'Відмінно',
      'good': 'Добре',
      'satisfactory': 'Задовільно',
      'needs_improvement': 'Потребує покращення',
      'poor': 'Погано'
    },
    longTermMemory: {
      'excellent': 'Відмінно',
      'good': 'Добре',
      'satisfactory': 'Задовільно',
      'needs_improvement': 'Потребує покращення',
      'poor': 'Погано'
    },
    logic: {
      'excellent': 'Відмінно',
      'good': 'Добре',
      'satisfactory': 'Задовільно',
      'needs_improvement': 'Потребує покращення',
      'poor': 'Погано'
    },
    daysOfWeek: {
      'excellent': 'Відмінно',
      'good': 'Добре',
      'satisfactory': 'Задовільно',
      'needs_improvement': 'Потребує покращення',
      'poor': 'Погано'
    },
    domesticAnimals: {
      'excellent': 'Відмінно',
      'good': 'Добре',
      'satisfactory': 'Задовільно',
      'needs_improvement': 'Потребує покращення',
      'poor': 'Погано'
    },
    geometricShapes: {
      'excellent': 'Відмінно',
      'good': 'Добре',
      'satisfactory': 'Задовільно',
      'needs_improvement': 'Потребує покращення',
      'poor': 'Погано'
    },
    letters: {
      'excellent': 'Відмінно',
      'good': 'Добре',
      'satisfactory': 'Задовільно',
      'needs_improvement': 'Потребує покращення',
      'poor': 'Погано'
    },
    numbers: {
      'excellent': 'Відмінно',
      'good': 'Добре',
      'satisfactory': 'Задовільно',
      'needs_improvement': 'Потребує покращення',
      'poor': 'Погано'
    },
    seasons: {
      'excellent': 'Відмінно',
      'good': 'Добре',
      'satisfactory': 'Задовільно',
      'needs_improvement': 'Потребує покращення',
      'poor': 'Погано'
    },
    wildAnimals: {
      'excellent': 'Відмінно',
      'good': 'Добре',
      'satisfactory': 'Задовільно',
      'needs_improvement': 'Потребує покращення',
      'poor': 'Погано'
    }
  };
  
  return translations[field]?.[value] || value;
};

// Функція для отримання варіанту Badge для готовності до школи
export const getReadinessBadgeVariant = (readiness: string): 'default' | 'destructive' | 'secondary' => {
  switch (readiness) {
    case 'ready':
      return 'default';
    case 'not_ready':
      return 'destructive';
    case 'partially_ready':
      return 'secondary';
    default:
      return 'secondary';
  }
};