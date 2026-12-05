import type { ReactNode } from "react";

import type { IllustrationId } from "#lib/learn";

// Schematic drawings: they show a mechanism described by the lesson's sources, never a measured value. Colors follow
// the map (heat ramp for heat, the vegetation green for plants) so the drawings read like the map itself.
const C = {
  sun: "#fecc5c",
  ray: "#fd8d3c",
  heat: "#f03b20",
  water: "#3b82c4",
  leaf: "#31a354",
  leafDark: "#1f7a3c",
  trunk: "#7a5a3a",
  asphalt: "#4b4640",
  concrete: "#c9c1b4",
  paving: "#b9b1a4",
  light: "#efe9dd",
  soil: "#a98d6c",
  ink: "var(--color-foreground)",
  muted: "var(--color-muted)",
};

function Sun({ cx, cy }: { cx: number; cy: number }) {
  return (
    <g>
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i * Math.PI) / 4;
        return (
          <line key={i} x1={cx + Math.cos(a) * 16} y1={cy + Math.sin(a) * 16} x2={cx + Math.cos(a) * 22} y2={cy + Math.sin(a) * 22} stroke={C.ray} strokeWidth={2} strokeLinecap="round" />
        );
      })}
      <circle cx={cx} cy={cy} r={12} fill={C.sun} stroke={C.ray} strokeWidth={1.5} />
    </g>
  );
}

/** Wavy line rising from (x, y): heat leaving a surface, or vapor when blue. */
function Wave({ x, y, color = C.heat, rises = 3 }: { x: number; y: number; color?: string; rises?: number }) {
  const d = `M${x} ${y}` + Array.from({ length: rises }, (_, i) => (i % 2 ? " q-4 -5 0 -10" : " q4 -5 0 -10")).join("");
  return <path d={d} fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" opacity={0.85} />;
}

function Arrow({ x1, y1, x2, y2, color = C.ray, dashed = false }: { x1: number; y1: number; x2: number; y2: number; color?: string; dashed?: boolean }) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const h = 7;
  const head = [
    [x2, y2],
    [x2 - h * Math.cos(a - 0.45), y2 - h * Math.sin(a - 0.45)],
    [x2 - h * Math.cos(a + 0.45), y2 - h * Math.sin(a + 0.45)],
  ]
    .map((p) => p.join(","))
    .join(" ");
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={2} strokeLinecap="round" strokeDasharray={dashed ? "4 4" : undefined} />
      <polygon points={head} fill={color} />
    </g>
  );
}

function Label({ x, y, children, anchor = "middle", strong = false }: { x: number; y: number; children: ReactNode; anchor?: "start" | "middle" | "end"; strong?: boolean }) {
  return (
    <text x={x} y={y} textAnchor={anchor} fontSize={11} fontWeight={strong ? 600 : 400} fill={strong ? C.ink : C.muted}>
      {children}
    </text>
  );
}

function SurfaceAir() {
  return (
    <>
      <Sun cx={36} cy={32} />
      {/* Satellite looking down at the ground. */}
      <g transform="translate(262 26)">
        <rect x={-6} y={-5} width={12} height={10} rx={2} fill={C.ink} />
        <rect x={-22} y={-3} width={13} height={6} fill={C.water} />
        <rect x={9} y={-3} width={13} height={6} fill={C.water} />
      </g>
      <line x1={258} y1={34} x2={196} y2={112} stroke={C.ink} strokeWidth={1.5} strokeDasharray="3 4" />
      <Label x={286} y={52} anchor="middle">satélite</Label>
      {/* Building and street. */}
      <rect x={150} y={82} width={64} height={52} fill={C.concrete} />
      <rect x={150} y={80} width={64} height={4} fill={C.paving} />
      {[160, 174, 188, 202].map((x) => (
        <rect key={x} x={x - 4} y={94} width={8} height={10} fill={C.light} />
      ))}
      <rect x={0} y={134} width={320} height={18} fill={C.asphalt} />
      {[166, 182, 198].map((x) => (
        <Wave key={x} x={x} y={76} rises={3} />
      ))}
      {[30, 56, 82, 108].map((x) => (
        <Wave key={x} x={x} y={130} rises={3} />
      ))}
      {/* Thermometer on a post, at the height of a person. */}
      <line x1={268} y1={134} x2={268} y2={112} stroke={C.ink} strokeWidth={2} />
      <rect x={263} y={80} width={10} height={30} rx={5} fill="var(--color-surface)" stroke={C.ink} strokeWidth={1.5} />
      <rect x={266} y={92} width={4} height={16} rx={2} fill={C.heat} />
      <circle cx={268} cy={108} r={5} fill={C.heat} stroke={C.ink} strokeWidth={1.5} />
      <Label x={16} y={172} anchor="start" strong>Superfície</Label>
      <Label x={16} y={186} anchor="start">chão, telhados, asfalto</Label>
      <Label x={304} y={172} anchor="end" strong>Ar</Label>
      <Label x={304} y={186} anchor="end">o que o termômetro mede</Label>
    </>
  );
}

function Albedo() {
  return (
    <>
      <Sun cx={160} cy={28} />
      <line x1={160} y1={64} x2={160} y2={150} stroke="var(--color-border)" strokeWidth={1} strokeDasharray="2 4" />
      {/* Dark surface: most light is absorbed, little comes back. */}
      <rect x={14} y={120} width={132} height={18} rx={2} fill={C.asphalt} />
      <Arrow x1={140} y1={46} x2={64} y2={116} />
      <Arrow x1={146} y1={54} x2={104} y2={116} />
      <Arrow x1={60} y1={116} x2={30} y2={84} dashed />
      {[76, 96, 116, 132].map((x) => (
        <Wave key={x} x={x} y={116} rises={2} />
      ))}
      {/* Light surface: more light is reflected. */}
      <rect x={174} y={120} width={132} height={18} rx={2} fill={C.light} stroke={C.paving} strokeWidth={1} />
      <Arrow x1={180} y1={46} x2={216} y2={116} />
      <Arrow x1={174} y1={54} x2={256} y2={116} />
      <Arrow x1={220} y1={116} x2={252} y2={74} dashed />
      <Arrow x1={260} y1={116} x2={294} y2={72} dashed />
      <Label x={80} y={162} strong>Superfície escura</Label>
      <Label x={80} y={177}>reflete pouca luz</Label>
      <Label x={240} y={162} strong>Superfície clara</Label>
      <Label x={240} y={177}>reflete mais luz</Label>
      <g transform="translate(16 18)">
        <line x1={0} y1={0} x2={16} y2={0} stroke={C.ray} strokeWidth={2} />
        <Label x={20} y={4} anchor="start">luz do sol</Label>
        <line x1={0} y1={16} x2={16} y2={16} stroke={C.ray} strokeWidth={2} strokeDasharray="4 4" />
        <Label x={20} y={20} anchor="start">luz refletida</Label>
      </g>
    </>
  );
}

function Tree({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g>
      <rect x={x - 6} y={y} width={12} height={134 - y} fill={C.trunk} />
      <circle cx={x - r * 0.62} cy={y + 2} r={r * 0.6} fill={C.leafDark} />
      <circle cx={x + r * 0.62} cy={y + 2} r={r * 0.6} fill={C.leafDark} />
      <circle cx={x} cy={y - r * 0.35} r={r} fill={C.leaf} />
    </g>
  );
}

function Evapotranspiration() {
  return (
    <>
      <Sun cx={284} cy={30} />
      <rect x={0} y={134} width={320} height={16} fill={C.soil} />
      <Tree x={100} y={82} r={34} />
      {[78, 100, 122].map((x) => (
        <Wave key={x} x={x} y={38} color={C.water} rises={3} />
      ))}
      {[196, 222, 248].map((x) => (
        <Wave key={x} x={x} y={130} color={C.water} rises={4} />
      ))}
      {[190, 214, 238, 262].map((x) => (
        <ellipse key={x} cx={x} cy={138} rx={7} ry={2} fill={C.water} opacity={0.5} />
      ))}
      <Label x={100} y={168} strong>Pelas folhas</Label>
      <Label x={100} y={182}>transpiração</Label>
      <Label x={226} y={168} strong>Do solo úmido</Label>
      <Label x={226} y={182}>evaporação</Label>
    </>
  );
}

function Shade() {
  return (
    <>
      <Sun cx={36} cy={30} />
      <rect x={0} y={134} width={176} height={16} fill={C.paving} />
      <rect x={176} y={134} width={144} height={16} fill="#8a8276" />
      {/* Rays reach the open pavement; the canopy stops the rest. */}
      <line x1={54} y1={44} x2={84} y2={130} stroke={C.ray} strokeWidth={1.5} strokeDasharray="4 4" />
      <line x1={58} y1={40} x2={140} y2={130} stroke={C.ray} strokeWidth={1.5} strokeDasharray="4 4" />
      <line x1={60} y1={34} x2={180} y2={58} stroke={C.ray} strokeWidth={1.5} strokeDasharray="4 4" />
      {[70, 96, 122, 148].map((x) => (
        <Wave key={x} x={x} y={130} rises={3} />
      ))}
      <Tree x={226} y={84} r={38} />
      <Label x={88} y={172} strong>Ao sol</Label>
      <Label x={88} y={186}>o calçamento esquenta</Label>
      <Label x={248} y={172} strong>Na sombra</Label>
      <Label x={248} y={186}>recebe menos sol</Label>
    </>
  );
}

const DRAWINGS: Record<IllustrationId, { label: string; draw: () => ReactNode }> = {
  "surface-air": {
    label: "Desenho: o satélite mede o calor que sobe do chão e dos telhados; o termômetro na rua mede o ar.",
    draw: SurfaceAir,
  },
  albedo: {
    label: "Desenho: a luz do sol chega a uma superfície escura e a uma clara; a clara reflete mais luz, a escura esquenta mais.",
    draw: Albedo,
  },
  evapotranspiration: {
    label: "Desenho: vapor de água sobe das folhas de uma árvore e do solo úmido.",
    draw: Evapotranspiration,
  },
  shade: {
    label: "Desenho: o sol aquece o calçamento aberto; sob a copa da árvore o chão fica na sombra.",
    draw: Shade,
  },
};

export function Illustration({ id }: { id: IllustrationId }) {
  const { label, draw: Draw } = DRAWINGS[id];
  return (
    <figure className="flex flex-col gap-2">
      <div className="rounded-xl bg-[#f1ece3] px-2 pt-3 pb-1">
        <svg viewBox="0 0 320 194" className="block h-auto w-full font-sans" role="img" aria-label={label}>
          <Draw />
        </svg>
      </div>
      <figcaption className="text-xs text-muted">Ilustração esquemática, fora de escala. Não mostra medições.</figcaption>
    </figure>
  );
}
