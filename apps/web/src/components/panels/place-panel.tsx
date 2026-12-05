"use client";

import type { DistrictProperties } from "#lib/indicators";
import type { RasterInfo } from "#lib/raster";
import { PlaceCard, placeLocation, type Place } from "#components/cards/place-card";
import { PlaceCharts } from "#components/charts/place-charts";
import { PanelHeader } from "./panel-header";
import { SheetPanel } from "./sheet-panel";

interface PlacePanelProps {
  open: boolean;
  place: Place | null;
  raster: RasterInfo | null;
  districts: DistrictProperties[] | null;
  /** Closes the details and drops the selected place (the X, or swiping the mobile sheet away). */
  onClose: () => void;
}

/** Details of the selected point and the comparison charts, in the left slot under the search bar (a bottom sheet on phones). */
export function PlacePanel({ open, place, raster, districts, onClose }: PlacePanelProps) {
  return (
    <SheetPanel side="left" id="place-panel" label="Local selecionado" open={open} onClose={onClose}>
      {place && (
        <>
          <PanelHeader title={place.address ?? place.label} eyebrow={placeLocation(place)} closeLabel="Fechar as informações do local" onClose={onClose} />
          <PlaceCard place={place} raster={raster} framed={false} heading={false} />
          <PlaceCharts place={place} districts={districts} />
        </>
      )}
    </SheetPanel>
  );
}
