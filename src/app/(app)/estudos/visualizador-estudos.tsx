"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";

import type { EstudoComImagem } from "@/lib/dados/estudos";
import { data as fData } from "@/lib/formato";
import {
  comPrint,
  filtrar,
  indiceInicial,
  limitarIndice,
  mover as moverIndice,
  opcoesDeFiltro,
  type Filtros,
} from "@/lib/visualizador-estudos";

type Contexto = { abrir: (id?: string) => void; temPrints: boolean };

const VisualizadorContexto = createContext<Contexto | null>(null);

export function useVisualizador(): Contexto {
  const ctx = useContext(VisualizadorContexto);
  if (!ctx) throw new Error("useVisualizador precisa estar dentro de <VisualizadorProvider>.");
  return ctx;
}

/**
 * Guarda se o painel está aberto e em qual estudo ele começa. O botão do topo
 * e os cliques na galeria só chamam `abrir` — por isso o estado mora aqui, acima dos dois.
 * Recebe os estudos do mês inteiro (não só do dia selecionado).
 */
export function VisualizadorProvider({ estudos, children }: { estudos: EstudoComImagem[]; children: React.ReactNode }) {
  const comImagem = useMemo(() => comPrint(estudos), [estudos]);
  const [aberto, setAberto] = useState<{ idInicial?: string } | null>(null);

  const valor = useMemo<Contexto>(
    () => ({ abrir: (id) => setAberto({ idInicial: id }), temPrints: comImagem.length > 0 }),
    [comImagem.length],
  );

  return (
    <VisualizadorContexto.Provider value={valor}>
      {children}
      {aberto && <Painel estudos={comImagem} idInicial={aberto.idInicial} aoFechar={() => setAberto(null)} />}
    </VisualizadorContexto.Provider>
  );
}

export function BotaoVisualizar() {
  const { abrir, temPrints } = useVisualizador();

  return (
    <button
      type="button"
      onClick={() => abrir()}
      disabled={!temPrints}
      title={temPrints ? undefined : "Nenhum estudo deste mês tem print"}
      className="inline-flex h-[38px] items-center gap-2 rounded-lg border border-line-strong bg-raised px-3.5 text-[14px] font-medium text-ink-2 hover:text-ink disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:text-ink-2"
    >
      <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <rect x="1.8" y="2.8" width="12.4" height="10.4" rx="1.6" />
        <circle cx="5.6" cy="6.4" r="1.2" />
        <path d="M2 11.6l3.6-3.4 2.8 2.6 2.2-2 3.4 3" />
      </svg>
      Visualizar meus estudos
    </button>
  );
}

const TODOS = "Todos";

function Painel({
  estudos,
  idInicial,
  aoFechar,
}: {
  estudos: EstudoComImagem[];
  idInicial: string | undefined;
  aoFechar: () => void;
}) {
  const [filtros, setFiltros] = useState<Filtros>({ ativo: TODOS, tempo: TODOS });
  const [comparando, setComparando] = useState(false);
  const [indices, setIndices] = useState<[number, number]>(() => {
    const primeiro = indiceInicial(estudos, idInicial);
    return [primeiro, limitarIndice(primeiro + 1, estudos.length)];
  });
  const [lado, setLado] = useState<0 | 1>(0);

  const opcoes = useMemo(() => opcoesDeFiltro(estudos), [estudos]);
  const lista = useMemo(() => filtrar(estudos, filtros), [estudos, filtros]);
  const total = lista.length;
  const idx = (l: 0 | 1) => limitarIndice(indices[l], total);

  function mover(alvo: 0 | 1, passo: number) {
    if (total === 0) return;
    setIndices((atual) => {
      const novo: [number, number] = [atual[0], atual[1]];
      novo[alvo] = moverIndice(limitarIndice(atual[alvo], total), passo, total);
      return novo;
    });
  }

  function trocarFiltro(campo: keyof Filtros, valor: string) {
    setFiltros((atual) => ({ ...atual, [campo]: valor }));
    setIndices([0, 1]);
  }

  // Teclado: ←/→ andam no lado ativo, Esc fecha. O listener é refeito a cada
  // render porque `mover` lê o filtro e o total atuais.
  useEffect(() => {
    function aoTeclar(e: KeyboardEvent) {
      if (e.key === "Escape") aoFechar();
      else if (e.key === "ArrowLeft") { e.preventDefault(); mover(lado, -1); }
      else if (e.key === "ArrowRight") { e.preventDefault(); mover(lado, 1); }
    }
    window.addEventListener("keydown", aoTeclar);
    return () => window.removeEventListener("keydown", aoTeclar);
  });

  // Trava a rolagem da página por trás enquanto o painel está aberto.
  useEffect(() => {
    const anterior = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = anterior; };
  }, []);

  const lados: (0 | 1)[] = comparando ? [0, 1] : [0];
  const filtrando = filtros.ativo !== TODOS || filtros.tempo !== TODOS;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Visualizar meus estudos"
      className="fixed inset-0 z-50 flex flex-col bg-black/90"
    >
      <header className="flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-white/10 px-6 py-3.5 tab:px-4">
        <h2 className="display text-[18px] text-white">Meus estudos</h2>

        <Chips rotulo="Ativo" valor={filtros.ativo} opcoes={opcoes.ativos} aoEscolher={(v) => trocarFiltro("ativo", v)} />
        <Chips rotulo="Tempo" valor={filtros.tempo} opcoes={opcoes.tempos} aoEscolher={(v) => trocarFiltro("tempo", v)} />

        <span className="num text-[13px] text-white/50">
          {total === 0 ? "nenhum print" : `${total} ${total === 1 ? "print" : "prints"}`}
        </span>

        <div className="ml-auto flex items-center gap-3">
          <button
            type="button"
            onClick={() => { setComparando((c) => !c); setLado(0); }}
            aria-pressed={comparando}
            className={`h-[30px] rounded-md px-3 text-[13px] font-medium ${comparando ? "bg-accent text-white" : "bg-white/10 text-white/70 hover:text-white"}`}
          >
            Comparar
          </button>
          <button type="button" onClick={aoFechar} aria-label="Fechar" className="text-white/70 hover:text-white">
            <svg width="20" height="20" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
              <path d="M3 3l10 10M13 3L3 13" />
            </svg>
          </button>
        </div>
      </header>

      {total === 0 ? (
        <p className="m-auto text-[14px] text-white/60">
          {filtrando ? "Nenhum estudo com print neste filtro." : "Nenhum estudo com print."}
        </p>
      ) : (
        <div className={`grid min-h-0 flex-1 gap-3 p-4 tab:overflow-y-auto tab:p-2 ${comparando ? "grid-cols-2 tab:grid-cols-1" : "grid-cols-1"}`}>
          {lados.map((l) => (
            <Quadro
              key={l}
              estudo={lista[idx(l)]}
              posicao={idx(l)}
              total={total}
              ativo={comparando && lado === l}
              detalhado={!comparando}
              aoAtivar={() => setLado(l)}
              aoMover={(passo) => { setLado(l); mover(l, passo); }}
            />
          ))}
        </div>
      )}

      <p className="px-6 pb-3 text-center text-[12.5px] text-white/40">
        ← → navegam{comparando ? " no lado destacado (clique em um lado para escolher)" : ""} · Esc fecha
      </p>
    </div>
  );
}

function Chips({
  rotulo,
  valor,
  opcoes,
  aoEscolher,
}: {
  rotulo: string;
  valor: string;
  opcoes: string[];
  aoEscolher: (v: string) => void;
}) {
  return (
    <div className="flex items-center gap-1.5" role="group" aria-label={`Filtrar por ${rotulo.toLowerCase()}`}>
      <span className="text-[12px] uppercase tracking-[0.08em] text-white/40">{rotulo}</span>
      {[TODOS, ...opcoes].map((o) => (
        <button
          key={o}
          type="button"
          onClick={() => aoEscolher(o)}
          aria-pressed={valor === o}
          className={`num h-[30px] rounded-md px-3 text-[13px] font-medium ${valor === o ? "bg-accent text-white" : "bg-white/10 text-white/70 hover:text-white"}`}
        >
          {o}
        </button>
      ))}
    </div>
  );
}

function Quadro({
  estudo,
  posicao,
  total,
  ativo,
  detalhado,
  aoAtivar,
  aoMover,
}: {
  estudo: EstudoComImagem;
  posicao: number;
  total: number;
  ativo: boolean;
  /** Painel lateral completo (modo normal); na comparação vira uma linha só. */
  detalhado: boolean;
  aoAtivar: () => void;
  aoMover: (passo: number) => void;
}) {
  const [falhou, setFalhou] = useState<string | null>(null);
  const url = estudo.imagem;

  return (
    <section
      onClick={aoAtivar}
      className={`flex min-h-0 min-w-0 flex-col rounded-xl border bg-card/60 tab:min-h-[70vh] ${ativo ? "border-accent" : "border-white/10"}`}
    >
      <div className={`flex min-h-0 flex-1 ${detalhado ? "flex-row tab:flex-col" : "flex-col"}`}>
        <div className="relative flex min-h-0 min-w-0 flex-1 items-center justify-center p-3 tab:min-h-[50vh]">
          <SetaLateral lado="esquerda" desabilitada={posicao === 0} aoClicar={() => aoMover(-1)} />

          {!url || falhou === url ? (
            <p className="max-w-[320px] text-center text-[13.5px] text-white/60">
              Não consegui carregar este print — o link pode ter expirado.{" "}
              <a href={`/estudos/print/${estudo.id}`} target="_blank" rel="noopener noreferrer" className="text-accent-soft underline">
                Abrir em nova aba
              </a>
            </p>
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={estudo.id}
              src={url}
              alt={`Print do estudo de ${fData(estudo.data)} — ${estudo.ativo}`}
              onError={() => setFalhou(url)}
              className="max-h-full max-w-full rounded-md object-contain"
            />
          )}

          <SetaLateral lado="direita" desabilitada={posicao === total - 1} aoClicar={() => aoMover(1)} />
        </div>

        {detalhado && (
          <aside className="w-[290px] shrink-0 overflow-y-auto border-l border-white/10 p-5 tab:w-full tab:border-l-0 tab:border-t">
            <Detalhes estudo={estudo} />
          </aside>
        )}
      </div>

      <footer className="flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-white/10 px-4 py-2.5 text-[13.5px] text-white/80">
        <span className="num text-white/50">{posicao + 1} / {total}</span>
        <span className="num font-semibold">{estudo.ativo} · {estudo.tempo_grafico}</span>
        <span className="num text-white/60">{fData(estudo.data)}</span>
        <a
          href={`/estudos/print/${estudo.id}`}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="ml-auto inline-flex items-center gap-1.5 text-accent-soft hover:underline"
        >
          Abrir em nova aba
          <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M9 2h5v5M14 2L7.5 8.5M12 9.5V13a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h3.5" />
          </svg>
        </a>
      </footer>
    </section>
  );
}

function SetaLateral({
  lado,
  desabilitada,
  aoClicar,
}: {
  lado: "esquerda" | "direita";
  desabilitada: boolean;
  aoClicar: () => void;
}) {
  return (
    <button
      type="button"
      onClick={(e) => { e.stopPropagation(); aoClicar(); }}
      disabled={desabilitada}
      aria-label={lado === "esquerda" ? "Estudo mais recente" : "Estudo mais antigo"}
      className={`absolute top-1/2 z-10 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80 disabled:opacity-25 disabled:hover:bg-black/60 ${lado === "esquerda" ? "left-3" : "right-3"}`}
    >
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d={lado === "esquerda" ? "M10 3L5 8l5 5" : "M6 3l5 5-5 5"} />
      </svg>
    </button>
  );
}

function Detalhes({ estudo }: { estudo: EstudoComImagem }) {
  const linha = (rotulo: string, valor: React.ReactNode) => (
    <div className="flex items-baseline justify-between gap-3 border-b border-white/10 py-2 text-[13.5px]">
      <dt className="text-white/50">{rotulo}</dt>
      <dd className="num text-right text-white/90">{valor}</dd>
    </div>
  );

  return (
    <>
      <p className="num text-[22px] font-semibold leading-none text-white">{fData(estudo.data)}</p>
      <dl className="mt-4">
        {linha("Ativo", estudo.ativo)}
        {linha("Tempo gráfico", estudo.tempo_grafico)}
      </dl>
      <p className="mt-4 whitespace-pre-wrap text-[13.5px] leading-relaxed text-white/70">
        {estudo.observacao || <span className="text-white/40">sem observação</span>}
      </p>
    </>
  );
}
