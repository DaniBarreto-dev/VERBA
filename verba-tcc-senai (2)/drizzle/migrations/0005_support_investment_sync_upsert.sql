DROP INDEX public.investments_user_external_id_unique;
CREATE UNIQUE INDEX investments_user_external_id_unique ON public.investments (user_id, external_id);