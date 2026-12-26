import { TEMPOS_GRAFICOS } from "./opcoes";

/** O que o visualizador precisa de um estudo (subconjunto de `EstudoComImagem`). */
export type EstudoVisivel = {
  id: string;
  data: string;
  ativo: string;
  tempo_grafico: string;
  observacao: string | null;
  imagem: string | null;
};

/** "Todos" em um campo significa sem filtro nele. */
export type Filtros = { ativo: string; tempo: string };

/** Estudo sem print não tem o que mostrar: fica fora da navegação. */
export function comPrint<T extends EstudoVisivel>(estudos: T[]): T[] {
  return estudos.filter((e) => e.imagem !== null);
}

export function filtrar<T extends EstudoVisivel>(estudos: T[], f: Filtros): T[] {
  return estudos.filter(
    (e) => (f.ativo === "Todos" || e.ativo === f.ativo) && (f.tempo === "Todos" || e.tempo_grafico === f.tempo),
  );
}

/** Só o que existe na lista: não adianta oferecer um filtro que zera a tela. */
export function opcoesDeFiltro(estudos: EstudoVisivel[]) {
  const ativos = [...new Set(estudos.map((e) => e.ativo))].sort();
  const tempos = [...new Set(estudos.map((e) => e.tempo_grafico))].sort(
    (x, y) => (TEMPOS_GRAFICOS as readonly string[]).indexOf(x) - (TEMPOS_GRAFICOS as readonly string[]).indexOf(y),
  );
  return { ativos, tempos };
}

export function limitarIndice(indice: number, total: number): number {
  if (total <= 0) return 0;
  return Math.min(Math.max(0, indice), total - 1);
}

export function mover(indice: number, passo: number, total: number): number {
  return limitarIndice(indice + passo, total);
}

export function indiceInicial(estudos: EstudoVisivel[], id: string | undefined): number {
  if (!id) return 0;
  const i = estudos.findIndex((e) => e.id === id);
  return i < 0 ? 0 : i;
}
