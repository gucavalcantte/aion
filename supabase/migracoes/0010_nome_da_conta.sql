-- =============================================================================
-- AION — Nome da conta
-- Cole inteiro no SQL Editor do Supabase e rode de uma vez, ANTES de publicar
-- o app que usa a coluna.
--
-- Apelido opcional para reconhecer a conta nos seletores. O número continua
-- sendo o identificador e segue obrigatório. Nulo = conta sem nome.
-- =============================================================================

alter table public.contas
  add column nome text
  check (nome is null or char_length(btrim(nome)) between 1 and 40);
