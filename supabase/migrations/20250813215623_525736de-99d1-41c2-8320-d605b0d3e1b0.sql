-- Перевіримо чи існують тригери для таблиці psychological_assessments
-- Створимо тригер для логування змін у анкетах
CREATE TRIGGER log_assessment_changes_trigger
  AFTER INSERT OR UPDATE OR DELETE ON public.psychological_assessments
  FOR EACH ROW
  EXECUTE FUNCTION public.log_assessment_changes();