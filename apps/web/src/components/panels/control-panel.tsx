"use client";

import Image from "next/image";

import { DATA_TYPE_LABEL, VIEWS, VIEW_LABEL, colorAt, formatValue, getIndicator, type ViewMode } from "#lib/indicators";
import type { RasterInfo } from "#lib/raster";
import { CloseButton } from "#components/common/button";
import { LayerIcon } from "#components/common/layer-icon";
import { SheetPanel } from "./sheet-panel";

interface ControlPanelProps {
  view: ViewMode;
  onViewChange: (view: ViewMode) => void;
  buildings3d: boolean;
  onBuildings3dChange: (on: boolean) => void;
  /** Opens the learning path, which holds the explanations this panel used to carry. */
  onOpenLearn: () => void;
  raster: RasterInfo | null;
  scenesLabel: string | null;
  open: boolean;
  onClose: () => void;
  loading: boolean;
  error: string | null;
}

const VIEW_HINT: Record<ViewMode, string> = {
  lst_c: "Onde a superfície esquenta mais · cada quadrado ≈ 30 m",
  ndvi: "Onde há mais plantas · cada quadrado ≈ 30 m",
};

const SECTION_TITLE = "text-sm font-semibold";
const DETAILS =
  "group border-t border-border pt-4 [&>summary]:flex [&>summary]:cursor-pointer [&>summary]:list-none [&>summary]:items-center [&>summary]:justify-between [&>summary]:text-sm [&>summary]:font-semibold [&>summary::-webkit-details-marker]:hidden";

function Chevron() {
  return (
    <svg className="size-4 text-muted transition-transform duration-150 group-open:rotate-180" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

/** Map controls: the layer, 3D buildings, the legend and where the data comes from. */
export function ControlPanel(props: ControlPanelProps) {
  const { view, raster } = props;
  const indicator = getIndicator(view);
  const rasterScale = raster ? raster[view === "ndvi" ? "ndvi" : "lst"].scale : null;
  const range = rasterScale ? { min: rasterScale[0], max: rasterScale[1] } : null;
  const gradient = `linear-gradient(to right, ${[0, 0.25, 0.5, 0.75, 1]
    .map((t) => `rgb(${colorAt(indicator, t).join(",")})`)
    .join(",")})`;

  return (
    <SheetPanel side="left" id="left-panel" label="Camadas do mapa" open={props.open} onClose={props.onClose}>
      <header className="flex flex-col gap-3">
        <div className="flex items-center gap-3">
          <Image src="/ufabc-urbana.png" alt="" width={44} height={44} className="size-11 flex-none" priority />
          <h1 className="flex-1 font-serif text-2xl leading-none font-semibold">UFABC Urbana</h1>
          <CloseButton label="Fechar as camadas" onClick={props.onClose} />
        </div>
        <button
          type="button"
          className="group flex cursor-pointer items-center justify-between gap-3 rounded-lg border-0 bg-accent-soft px-3.5 py-3 text-left text-sm text-foreground transition-colors duration-150 hover:bg-accent/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
          onClick={props.onOpenLearn}
        >
          <span>
            <span className="block font-semibold text-accent">Entenda o que o mapa mostra</span>
            <span className="text-muted">Lições curtas sobre ilhas de calor e vegetação</span>
          </span>
          <svg className="size-4 flex-none text-accent transition-transform duration-150 group-hover:translate-x-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="m9 18 6-6-6-6" />
          </svg>
        </button>
      </header>

      <section className="flex flex-col gap-2" aria-label="Camada do mapa">
        <h2 className={SECTION_TITLE}>Camada</h2>
        <div className="flex flex-col gap-1.5" role="radiogroup" aria-label="Camada do mapa">
          {VIEWS.map((v) => (
            <button
              key={v}
              type="button"
              role="radio"
              aria-checked={v === view}
              className={`flex w-full cursor-pointer flex-row items-center gap-3 rounded-lg border px-3 py-2.5 text-left text-foreground transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus ${v === view ? "border-foreground bg-surface" : "border-transparent bg-transparent hover:bg-hover"}`}
              onClick={() => props.onViewChange(v)}
            >
              <span className={`grid size-9 flex-none place-items-center rounded-lg ${v === view ? (v === "lst_c" ? "bg-layer-heat text-white" : "bg-layer-vegetation text-white") : "bg-button text-muted"}`}>
                <LayerIcon view={v} />
              </span>
              <span className="flex min-w-0 flex-col">
                <span className="text-sm font-semibold">{VIEW_LABEL[v]}</span>
                <span className="text-xs text-muted">{VIEW_HINT[v]}</span>
              </span>
            </button>
          ))}
        </div>
      </section>

      {props.loading && <p className="text-sm text-muted">Carregando dados…</p>}
      {props.error && <p className="text-sm text-[#b91c1c]">Não foi possível carregar os dados: {props.error}</p>}

      {range && (
        <section className="flex flex-col gap-1.5" aria-label="Legenda">
          <h2 className={SECTION_TITLE}>{indicator.label}</h2>
          <div className="h-2.5 rounded-full" style={{ background: gradient }} aria-hidden />
          <div className="flex justify-between text-xs text-muted tabular-nums">
            <span>
              {formatValue(indicator, range.min)} {indicator.unit}
            </span>
            <span>
              {formatValue(indicator, range.max)} {indicator.unit}
            </span>
          </div>
        </section>
      )}

      {view === "lst_c" && (
        <section className="flex flex-col gap-1.5" aria-label="Edifícios em 3D">
          <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold">
            <input
              className="size-4 accent-accent"
              type="checkbox"
              checked={props.buildings3d}
              onChange={(e) => props.onBuildings3dChange(e.target.checked)}
            />
            <span>Edifícios em 3D</span>
          </label>
          <p className="text-xs leading-normal text-muted">
            Aproxime o mapa e incline a visão para ver. Só aparecem prédios com altura registrada no OpenStreetMap
            (cobertura irregular: boa no centro de São Paulo, pequena perto dos campi da UFABC); os demais ficam planos
            no mapa. A cor é a temperatura do chão sob o prédio, não a do telhado. Quando só o número de andares é
            conhecido, a altura é estimada em 3 m por andar.
          </p>
        </section>
      )}

      <details className={DETAILS}>
        <summary className="focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus">
          Sobre esta camada
          <Chevron />
        </summary>
        <div className="mt-3 flex flex-col gap-2.5">
          <p>
            <span className={`inline-block rounded px-2 py-0.5 text-xs font-semibold ${indicator.dataType === "observed" ? "bg-badge-observed-bg text-badge-observed-fg" : "bg-badge-derived-bg text-badge-derived-fg"}`}>
              {DATA_TYPE_LABEL[indicator.dataType]}
            </span>
          </p>
          <p className="text-sm leading-normal text-muted">{indicator.description}</p>
          <dl className="text-xs leading-normal [&_dd]:text-muted [&_dt]:mt-1.5 [&_dt]:font-semibold">
            <dt>Fonte</dt>
            <dd>{indicator.source}</dd>
            <dt>Período</dt>
            <dd>
              {indicator.period}
              {props.scenesLabel ? ` · ${props.scenesLabel} imagens` : ""}
            </dd>
            <dt>Resolução</dt>
            <dd>Grade de 30 m; o sensor térmico mede cerca de 100 m e a imagem é reamostrada</dd>
          </dl>
          <p className="text-sm leading-normal text-muted">
            Áreas mais verdes e menos construídas tendem a ser mais frescas nos dados, mas isso é uma associação: não prova
            que um único fator causa a diferença, e outros fatores também influenciam. A temperatura da superfície não é a
            temperatura do ar. As camadas mostram dados de satélite e do Censo; as estimativas ficam na ferramenta “Simular vegetação”, sempre marcadas como simuladas.
          </p>
        </div>
      </details>
    </SheetPanel>
  );
}
