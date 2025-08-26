-- Create enum for change types
CREATE TYPE public.change_type AS ENUM ('INSERT', 'UPDATE', 'DELETE');

-- Create enum for record types
CREATE TYPE public.record_type AS ENUM ('psychological_assessment', 'profile', 'user_role');

-- Create change log table
CREATE TABLE public.change_log (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  record_id UUID NOT NULL,
  record_type public.record_type NOT NULL,
  user_id UUID REFERENCES auth.users(id),
  change_type public.change_type NOT NULL,
  old_data JSONB,
  new_data JSONB,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.change_log ENABLE ROW LEVEL SECURITY;

-- Create policy for admins to view all change logs
CREATE POLICY "Адміни можуть переглядати всі зміни"
ON public.change_log
FOR SELECT
USING (check_user_role(auth.uid(), 'admin'::app_role));

-- Create function to log changes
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
AS $$
BEGIN
  INSERT INTO public.change_log (record_id, record_type, user_id, change_type, old_data, new_data)
  VALUES (_record_id, _record_type, auth.uid(), _change_type, _old_data, _new_data);
END;
$$;

-- Create trigger function for psychological_assessments
CREATE OR REPLACE FUNCTION public.log_assessment_changes()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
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

-- Create trigger for psychological_assessments
CREATE TRIGGER assessment_change_log_trigger
  AFTER INSERT OR UPDATE OR DELETE ON public.psychological_assessments
  FOR EACH ROW EXECUTE FUNCTION public.log_assessment_changes();

-- Create trigger function for user_roles
CREATE OR REPLACE FUNCTION public.log_user_role_changes()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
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

-- Create trigger for user_roles
CREATE TRIGGER user_role_change_log_trigger
  AFTER INSERT OR UPDATE OR DELETE ON public.user_roles
  FOR EACH ROW EXECUTE FUNCTION public.log_user_role_changes();

-- Create trigger function for profiles
CREATE OR REPLACE FUNCTION public.log_profile_changes()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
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

-- Create trigger for profiles
CREATE TRIGGER profile_change_log_trigger
  AFTER INSERT OR UPDATE OR DELETE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.log_profile_changes();