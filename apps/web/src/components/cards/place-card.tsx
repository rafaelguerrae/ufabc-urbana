import { CITY_LIST_TEXT, unitOf, unitTitle } from "#lib/cities";
import { formatValue, getIndicator, type DistrictProperties } from "#lib/indicators";
import type { RasterInfo, RasterSample } from "#lib/raster";

/** Label of a point picked by clicking the map (as opposed to a search result or a campus). */
export const PIN_LABEL = "Ponto selecionado";

export interface Place {
  lng: number;
  lat: number;
  label: string;
  /** Street address from a reverse lookup: undefined until looked up, null when none was found. */
  address?: string | null;
  sample: RasterSample | null;
  district: DistrictProperties | null;
}

interface PlaceCardProps {
  place: Place;
  raster: RasterInfo | null;
  /** Draws its own box. Off inside the place panel, which is already a box. */
  framed?: boolean;
  /** Shows the place name and where it is. Off inside the place panel, whose header already does. */
  heading?: boolean;
}

/** "-23,5499, -46,692": latitude and longitude as shown for a point with no address. */
export function formatCoords(lat: number, lng: number) {
  const f = (v: number) => v.toLocaleString("pt-BR", { maximumFractionDigits: 4 });
  return `${f(lat)}, ${f(lng)}`;
}

const monthYear = new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric", timeZone: "UTC" });

/** "Distrito Sé · -23,55, -46,63", or a note when the point is outside the cities of the map. */
export function placeLocation(place: Place) {
  const where = place.district ? unitTitle(place.district) : `Fora da área do mapa (${CITY_LIST_TEXT})`;
  return `${where} · ${formatCoords(place.lat, place.lng)}`;
}

export function PlaceCard({ place, raster, framed = true, heading = true }: PlaceCardProps) {
  const { sample, district } = place;
  const lst = getIndicator("lst_c");
  const ndvi = getIndicator("ndvi");
  const density = getIndicator("population_density");
  const diff = sample && district ? sample.lst - district.lst_c : null;
  const period = raster ? `${monthYear.format(new Date(raster.period[0]))} a ${monthYear.format(new Date(raster.period[1]))}` : "";

  return (
    <section className={`flex flex-col gap-3 ${framed ? "rounded-xl bg-surface p-4 shadow-[inset_0_0_0_1px_var(--color-border)]" : ""}`} aria-label="Local selecionado">
      {heading && (
        <div>
          <h3 className="text-base leading-snug font-semibold">{place.address ?? place.label}</h3>
          <p className="mt-0.5 text-xs text-muted">{placeLocation(place)}</p>
        </div>
      )}

      {sample ? (
        <div className="grid grid-cols-[1.4fr_1fr] gap-3">
          <div>
            <p className="font-serif text-2xl font-semibold tabular-nums">≈ {formatValue(lst, sample.lst)} °C</p>
            <p className="text-xs leading-snug text-muted">Temperatura da superfície aqui por perto</p>
            {diff !== null && (
              <p className="text-xs leading-snug text-muted">
                {formatValue({ ...lst, decimals: 1 }, Math.abs(diff))} °C {diff >= 0 ? "mais quente" : "mais fresco"} que a
                média {district ? unitOf(district) : ""}
              </p>
            )}
          </div>
          <div>
            <p className="font-serif text-2xl font-semibold tabular-nums">{formatValue(ndvi, sample.ndvi)}</p>
            <p className="text-xs leading-snug text-muted">Vegetação (NDVI): quanto maior, mais verde</p>
          </div>
        </div>
      ) : (
        <p className="text-xs leading-snug text-muted">
          Sem dado de satélite aqui: o ponto fica fora dos municípios do mapa ou não havia imagem sem nuvens.
        </p>
      )}

      {district && (
        <dl className="text-xs leading-normal [&_dd]:text-muted [&_dt]:mt-1 [&_dt]:font-semibold">
          <dt>Média {unitOf(district)}</dt>
          <dd>
            {formatValue(lst, district.lst_c)} °C · NDVI {formatValue(ndvi, district.ndvi)}
          </dd>
          <dt>Densidade demográfica</dt>
          <dd>
            {formatValue(density, district.population_density)} {density.unit} (Censo 2022)
          </dd>
        </dl>
      )}

      <p className="text-xs leading-normal text-muted">
        Os valores de satélite são médias em cerca de 90 m ao redor do ponto, calculadas com imagens de dia de {period}.
        Descrevem a superfície do solo, não a temperatura do ar na rua.
      </p>
    </section>
  );
}
