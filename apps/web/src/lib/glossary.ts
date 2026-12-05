// Every definition restates what its source supports; see docs/learn-sources.md.

export interface GlossaryEntry {
  id: string;
  term: string;
  definition: string;
  /** Id in REFERENCES (learn.ts). */
  source: string;
}

export const GLOSSARY: GlossaryEntry[] = [
  {
    id: "ilha-de-calor",
    term: "Ilha de calor",
    definition:
      "Área urbana que fica mais quente que as áreas ao redor, porque há muitas construções concentradas e pouca vegetação.",
    source: "epa",
  },
  {
    id: "ilha-superficie",
    term: "Ilha de calor da superfície",
    definition:
      "Quando telhados, ruas e calçadas absorvem e emitem mais calor que a maioria das superfícies naturais. É mais forte de dia, com sol.",
    source: "epa",
  },
  {
    id: "ilha-ar",
    term: "Ilha de calor do ar",
    definition: "Quando o ar da cidade fica mais quente que o ar ao redor. A diferença varia bem menos que a da superfície.",
    source: "epa",
  },
  {
    id: "temperatura-superficie",
    term: "Temperatura da superfície",
    definition:
      "A temperatura do chão, dos telhados e do asfalto, medida por satélite. Não é a temperatura do ar que um termômetro marcaria na rua.",
    source: "epa",
  },
  {
    id: "ndvi",
    term: "NDVI",
    definition:
      "Índice de vegetação calculado com imagens de satélite: compara a luz vermelha e a infravermelha refletidas pela superfície. Vai de −1 a 1, e quanto maior, mais verde.",
    source: "usgs-ndvi",
  },
  {
    id: "albedo",
    term: "Albedo",
    definition: "A porcentagem da luz do sol que uma superfície reflete.",
    source: "nasa-albedo",
  },
  {
    id: "evapotranspiracao",
    term: "Evapotranspiração",
    definition:
      "A água que passa da superfície para o ar: a que evapora do solo e de superfícies úmidas somada à que as plantas liberam como vapor pelas folhas.",
    source: "usgs-et",
  },
];

export function getGlossaryEntry(id: string): GlossaryEntry | undefined {
  return GLOSSARY.find((g) => g.id === id);
}
