/** Regras do nome (apelido) da conta. */

const MAXIMO = 40;

type ContaNomeavel = { nome: string | null; numero: string };

/** O campo do formulário. Vazio ou só espaços vira `null` (conta sem nome). */
export function lerNomeDaConta(valor: unknown): { nome: string | null } | { erro: string } {
  const nome = String(valor ?? "").trim();
  if (nome.length > MAXIMO) return { erro: `O nome da conta pode ter até ${MAXIMO} caracteres.` };
  return { nome: nome || null };
}

/** Como a conta se chama na tela: o nome, ou o número quando não há nome. */
export function nomeDaConta(conta: ContaNomeavel): string {
  return conta.nome || conta.numero;
}

/** Texto da opção nos seletores de conta. */
export function rotuloDaConta(conta: ContaNomeavel & { tipo_conta: string }): string {
  return conta.nome ? `${conta.nome} · ${conta.numero}` : `${conta.numero} · ${conta.tipo_conta}`;
}
