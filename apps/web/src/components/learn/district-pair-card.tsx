import type { DistrictPair } from "#lib/district-pair";
import { formatValue, getIndicator } from "#lib/indicators";
import { buttonClass } from "#components/common/button";

export type PairSide = "hot" | "cool";

interface DistrictPairCardProps {
  pair: DistrictPair;
  onFocus: (side: PairSide) => void;
}

const SIDES: { side: PairSide; label: string; swatch: string }[] = [
  { side: "hot", label: "Mais quente", swatch: "bg-layer-heat" },
  { side: "cool", label: "Mais fresco", swatch: "bg-layer-vegetation" },
];

/** The two districts of the "dois-distritos" lesson, with the values from districts.geojson. */
export function DistrictPairCard({ pair, onFocus }: DistrictPairCardProps) {
  const lst = getIndicator("lst_c");
  const ndvi = getIndicator("ndvi");
  const density = getIndicator("population_density");
  const diff = pair.hot.properties.lst_c - pair.cool.properties.lst_c;

  return (
    <section className="flex flex-col gap-4" aria-label="Os dois distritos comparados">
      <div className="grid grid-cols-2 gap-x-4 gap-y-1">
        {SIDES.map(({ side, label, swatch }) => {
          const d = pair[side].properties;
          return (
            <div key={side} className="flex min-w-0 flex-col gap-2">
              <p className="flex items-center gap-1.5 text-xs text-muted">
                <span className={`size-2.5 flex-none rounded-full ${swatch}`} aria-hidden />
                {label}
              </p>
              <p className="font-serif text-lg leading-tight font-semibold">{d.name}</p>
              <dl className="flex flex-col gap-1.5 text-sm [&_dd]:font-semibold [&_dd]:tabular-nums [&_dt]:text-xs [&_dt]:text-muted">
                <div>
                  <dt>Temperatura da superfície</dt>
                  <dd>{formatValue(lst, d.lst_c)} °C</dd>
                </div>
                <div>
                  <dt>Vegetação (NDVI)</dt>
                  <dd>{formatValue(ndvi, d.ndvi)}</dd>
                </div>
                <div>
                  <dt>Moradores por km²</dt>
                  <dd>{formatValue(density, d.population_density)}</dd>
                </div>
              </dl>
              <button type="button" className={`${buttonClass("secondary", "sm")} self-start`} onClick={() => onFocus(side)}>
                Ver no mapa
              </button>
            </div>
          );
        })}
      </div>
      <p className="border-t border-border pt-3 text-sm leading-normal">
        <strong className="tabular-nums">{formatValue(lst, diff)} °C</strong> de diferença na temperatura média da superfície.
        <span className="text-muted">
          {" "}
          Os dois têm pelo menos {formatValue(density, pair.threshold)} moradores por km², a mediana dos distritos da cidade.
          Médias do verão de 2023–2024, de dia (Landsat 8 e 9; IBGE, Censo 2022).
        </span>
      </p>
    </section>
  );
}
