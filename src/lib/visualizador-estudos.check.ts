/**
 * Conferência rápida da lógica do visualizador de estudos. Roda com:
 *   npx tsx src/lib/visualizador-estudos.check.ts
 * Não é suíte de teste — é o mínimo para não mostrar índice fora da lista
 * nem filtro que deixa passar estudo sem print.
 */

import assert from "node:assert/strict";

import {
  comPrint,
  filtrar,
  indiceInicial,
  limitarIndice,
  mover,
  opcoesDeFiltro,
  type EstudoVisivel,
} from "./visualizador-estudos";

const a: EstudoVisivel = { id: "a", data: "2026-12-10", ativo: "MES", tempo_grafico: "5m", observacao: null, imagem: "u/a" };
const b: EstudoVisivel = { id: "b", data: "2026-12-09", ativo: "MNQ", tempo_grafico: "1m", observacao: "x", imagem: "u/b" };
const c: EstudoVisivel = { id: "c", data: "2026-12-08", ativo: "MES", tempo_grafico: "1D", observacao: null, imagem: null };

// Estudo sem imagem fica fora da navegação; a ordem recebida é preservada.
assert.deepEqual(comPrint([a, b, c]).map((e) => e.id), ["a", "b"]);

// Filtros: "Todos" não filtra aquele campo; os dois se combinam.
assert.deepEqual(filtrar([a, b], { ativo: "MES", tempo: "Todos" }).map((e) => e.id), ["a"]);
assert.deepEqual(filtrar([a, b], { ativo: "Todos", tempo: "1m" }).map((e) => e.id), ["b"]);
assert.deepEqual(filtrar([a, b], { ativo: "MES", tempo: "1m" }), []);
assert.deepEqual(filtrar([a, b], { ativo: "Todos", tempo: "Todos" }).map((e) => e.id), ["a", "b"]);

// Opções do filtro: só o que existe no mês; ativos em ordem alfabética, tempos na ordem do gráfico.
assert.deepEqual(opcoesDeFiltro([a, b, c]), { ativos: ["MES", "MNQ"], tempos: ["1m", "5m", "1D"] });

// Índice nunca sai da lista, nem com lista vazia.
assert.equal(limitarIndice(5, 3), 2);
assert.equal(limitarIndice(-1, 3), 0);
assert.equal(limitarIndice(0, 0), 0);
assert.equal(mover(0, -1, 3), 0);
assert.equal(mover(2, 1, 3), 2);
assert.equal(mover(1, 1, 3), 2);
assert.equal(mover(0, 1, 0), 0);

// Abrir pelo print da galeria cai no estudo certo; id desconhecido ou ausente abre no primeiro.
assert.equal(indiceInicial([a, b], "b"), 1);
assert.equal(indiceInicial([a, b], "zzz"), 0);
assert.equal(indiceInicial([a, b], undefined), 0);

console.log("ok");
