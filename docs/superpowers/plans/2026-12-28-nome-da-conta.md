# Nome da conta — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** dar um nome opcional à conta e mostrá-lo, junto do número, na hora de selecioná-la.

**Architecture:** coluna nova `contas.nome`; a regra de validação e de rótulo vive em um módulo puro (`src/lib/conta.ts`) com check; as telas só consomem. As consultas já usam `select("*")`, então `nome` chega sem mudar nenhuma.

**Tech Stack:** Next.js (App Router), TypeScript, Supabase, checks com `tsx`.

**Spec:** `docs/superpowers/specs/2026-12-28-nome-da-conta-design.md`

## Global Constraints

- Nome opcional, até 40 caracteres; vazio grava `null`.
- O número continua obrigatório.
- Dropdown: com nome, `nome · número`; sem nome, `número · tipo`.
- A migração `0010` precisa estar aplicada no Supabase antes do deploy.
- Interface e mensagens em português.

## Review Focus

- Nome só com espaços: tratado como sem nome (nunca ` · 512-4471`). Teste na Task 1.
- Nome com mais de 40 caracteres: mensagem em português, não erro do banco. Teste na Task 1.
- Apagar o nome de uma conta já nomeada: volta ao rótulo antigo (grava `null`). Teste na Task 1.
- Nome longo sem espaços no card da Conta: não empurra os botões de editar/remover para fora. Conferência visual na Task 2.
- App publicado antes da migração: salvar conta falha. Aviso na entrega; não há teste.

---

### Task 1: Dado, validação e formulário

**Files:**
- Create: `supabase/migracoes/0010_nome_da_conta.sql`, `src/lib/conta.ts`, `src/lib/conta.check.ts`
- Modify: `src/lib/tipos.ts` (`Conta`), `src/app/(app)/conta/acoes.ts` (`salvarConta`), `src/app/(app)/conta/formulario.tsx`, `package.json` (script `check`)

**Interfaces — Produces:**
- `Conta.nome: string | null`
- `lerNomeDaConta(valor: unknown): { nome: string | null } | { erro: string }`
- `nomeDaConta(conta: { nome: string | null; numero: string }): string` — nome, ou número
- `rotuloDaConta(conta: { nome: string | null; numero: string; tipo_conta: string }): string`

- [ ] **Step 1: Escrever `src/lib/conta.check.ts`** (mesmo formato de `eq` dos outros checks, saindo com código 1 se houver falha) e acrescentar `&& tsx src/lib/conta.check.ts` ao script `check`.

```ts
const c = { numero: "512-4471", tipo_conta: "Remunerada" };
eq("com nome", rotuloDaConta({ ...c, nome: "Ylos principal" }), "Ylos principal · 512-4471");
eq("sem nome", rotuloDaConta({ ...c, nome: null }), "512-4471 · Remunerada");
eq("nome exibido", nomeDaConta({ ...c, nome: "Ylos principal" }), "Ylos principal");
eq("nome ausente", nomeDaConta({ ...c, nome: null }), "512-4471");
eq("apara espaços", lerNomeDaConta("  Ylos  "), { nome: "Ylos" });
eq("só espaços", lerNomeDaConta("   "), { nome: null });
eq("campo ausente", lerNomeDaConta(null), { nome: null });
eq("40 passa", lerNomeDaConta("a".repeat(40)), { nome: "a".repeat(40) });
eq("41 recusa", lerNomeDaConta("a".repeat(41)), { erro: "O nome da conta pode ter até 40 caracteres." });
```

- [ ] **Step 2:** `npm run check` — esperado: FALHA (módulo `./conta` não existe).
- [ ] **Step 3: Implementar as três funções em `src/lib/conta.ts`.**
- [ ] **Step 4:** `npm run check` — esperado: PASSA.
- [ ] **Step 5: Migração** — `alter table public.contas add column nome text` com `check (nome is null or char_length(btrim(nome)) between 1 and 40)`; cabeçalho comentado como o de `0007`.
- [ ] **Step 6: Tipo, ação e formulário.** `salvarConta` usa `lerNomeDaConta(dados.get("nome"))`, devolve o erro dele e inclui `nome` em `campos`. No formulário, campo `id="nome" name="nome"` antes de "Número da conta", rótulo `Nome da conta (opcional)`, `maxLength={40}`, `placeholder="Ylos principal"`, `defaultValue={conta?.nome ?? ""}`.
- [ ] **Step 7: Commit** — `feat(conta): nome opcional na conta`.

### Task 2: Exibição e especificação

**Files:**
- Modify: `src/app/(app)/perfomance/seletores.tsx`, `src/app/(app)/conta/page.tsx` (`CartaoConta`), `src/app/(app)/plano/page.tsx`, `src/app/(app)/plano/editar/formulario.tsx`, `src/app/imprimir/plano/page.tsx`, `CLAUDE.md`

**Interfaces — Consumes:** `nomeDaConta`, `rotuloDaConta`, `Conta.nome` da Task 1.

- [ ] **Step 1: Dropdown** — o tipo da prop `contas` ganha `nome: string | null`; a opção vira `rotuloDaConta(c)`.
- [ ] **Step 2: Card** — destaque `nomeDaConta(conta)`; com nome, o número aparece ao lado, menor (`num text-[13px] text-ink-3`). Os `aria-label`, `rotulo` e `titulo` de editar/remover usam `nomeDaConta`. O cabeçalho quebra linha e o nome longo não empurra os botões.
- [ ] **Step 3: Plano, editar pré-mercado e impressão** — trocar `conta.numero` por `nomeDaConta(conta)`.
- [ ] **Step 4: CLAUDE.md** — em `### contas`, acrescentar: `` `nome` (text, nullable) — apelido opcional, até 40 caracteres; nos seletores aparece como "nome · número" `` e, em 5.1, citar o nome entre os campos do CRUD.
- [ ] **Step 5: Verificar** — `npm run check`, `npx tsc --noEmit`, `npm run lint`, `npm run build`: todos sem erro novo.
- [ ] **Step 6: Commit** — `feat(conta): exibir o nome da conta no seletor, na Conta e no Plano`.
