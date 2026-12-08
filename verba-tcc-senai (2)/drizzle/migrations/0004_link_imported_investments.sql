ALTER TABLE public.investments ADD COLUMN external_id text;
CREATE UNIQUE INDEX investments_user_external_id_unique ON public.investments (user_id, external_id) WHERE external_id IS NOT NULL;
COMMENT ON COLUMN public.investments.external_id IS 'Identificador do ativo na instituição conectada; nulo em lançamentos manuais.';