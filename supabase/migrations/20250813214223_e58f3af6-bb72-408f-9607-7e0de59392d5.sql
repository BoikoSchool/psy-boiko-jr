-- Fix security warnings by setting search_path for all functions
CREATE OR REPLACE FUNCTION public.log_change(
  _record_id UUID,
  _record_type public.record_type,
  _change_type public.change_type,
  _old_data JSONB DEFAULT NULL,
  _new_data JSONB DEFAULT NULL
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
BEGIN
  INSERT INTO public.change_log (record_id, record_type, user_id, change_type, old_data, new_data)
  VALUES (_record_id, _record_type, auth.uid(), _change_type, _old_data, _new_data);
END;
$$;

-- Fix trigger functions
CREATE OR REPLACE FUNCTION public.log_assessment_changes()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    PERFORM public.log_change(NEW.id, 'psychological_assessment'::public.record_type, 'INSERT'::public.change_type, NULL, to_jsonb(NEW));
    RETURN NEW;
  ELSIF TG_OP = 'UPDATE' THEN
    PERFORM public.log_change(NEW.id, 'psychological_assessment'::public.record_type, 'UPDATE'::public.change_type, to_jsonb(OLD), to_jsonb(NEW));
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    PERFORM public.log_change(OLD.id, 'psychological_assessment'::public.record_type, 'DELETE'::public.change_type, to_jsonb(OLD), NULL);
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$;

CREATE OR REPLACE FUNCTION public.log_user_role_changes()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    PERFORM public.log_change(NEW.id, 'user_role'::public.record_type, 'INSERT'::public.change_type, NULL, to_jsonb(NEW));
    RETURN NEW;
  ELSIF TG_OP = 'UPDATE' THEN
    PERFORM public.log_change(NEW.id, 'user_role'::public.record_type, 'UPDATE'::public.change_type, to_jsonb(OLD), to_jsonb(NEW));
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    PERFORM public.log_change(OLD.id, 'user_role'::public.record_type, 'DELETE'::public.change_type, to_jsonb(OLD), NULL);
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$;

CREATE OR REPLACE FUNCTION public.log_profile_changes()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    PERFORM public.log_change(NEW.id, 'profile'::public.record_type, 'INSERT'::public.change_type, NULL, to_jsonb(NEW));
    RETURN NEW;
  ELSIF TG_OP = 'UPDATE' THEN
    PERFORM public.log_change(NEW.id, 'profile'::public.record_type, 'UPDATE'::public.change_type, to_jsonb(OLD), to_jsonb(NEW));
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    PERFORM public.log_change(OLD.id, 'profile'::public.record_type, 'DELETE'::public.change_type, to_jsonb(OLD), NULL);
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$;