import katex from "katex";
import { DiagramFrame } from "../Diagrams";

/*
 * Maths diagrams for the 3e « Fiche Brevet » (géométrie, fonctions, vitesses, produit en croix,
 * figures of the brevet exercises).
 *
 * HTML-first like the other new diagrams: every letter, number and word is an HTML label placed
 * in % over an SVG drawing that has the same aspect ratio as its box, so labels keep their real
 * size on phones and the drawing is never distorted. The SVGs hold only lines and shapes.
 */

const INK = "#2D2D2D";
const ORANGE = "#ea580c";
const CYAN = "#0891b2";
const PURPLE = "#7c3aed";
const ROSE = "#e11d48";
const BLUE = "#2563eb";
const GREEN = "#059669";

/** Plain-text reading of a small TeX formula, for screen readers. */
function speak(tex: string) {
  return tex
    .replace(/\\d?frac\{([^}]*)\}\{([^}]*)\}/g, "($1) / ($2)")
    .replace(/\\text\{([^}]*)\}/g, "$1")
    .replace(/\^2/g, "²")
    .replace(/\^3/g, "³")
    .replace(/\\times/g, "×")
    .replace(/\\in/g, "∈")
    .replace(/\\pi/g, "π")
    .replace(/\\ell/g, "ℓ")
    .replace(/[{}\\]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Inline KaTeX for formulas rendered by components (MDX math does not reach props).
 * HTML output only (no hidden MathML copy, which the diagram checker would see as
 * overlapping text); screen readers get a plain-text reading instead.
 */
function Tex({ children }: { children: string }) {
  return (
    <span role="img" aria-label={speak(children)} className="whitespace-nowrap">
      <span
        aria-hidden="true"
        dangerouslySetInnerHTML={{ __html: katex.renderToString(children, { throwOnError: false, output: "html" }) }}
      />
    </span>
  );
}

interface Label {
  x: number;
  y: number;
  t: string;
  /** c = centred on the point (default), r = right edge on the point */
  align?: "c" | "r";
  className?: string;
  rotate?: number;
}

/**
 * A geometry drawing: SVG lines in a box of the same aspect ratio, HTML labels on top.
 * Coordinates of labels are in the SVG's units.
 */
function GeoFigure({
  w,
  h,
  labels,
  ariaLabel,
  maxWidth = 320,
  children,
}: {
  w: number;
  h: number;
  labels: Label[];
  ariaLabel: string;
  maxWidth?: number;
  children: React.ReactNode;
}) {
  return (
    <div
      role="img"
      aria-label={ariaLabel}
      className="relative mx-auto w-full"
      style={{ aspectRatio: `${w} / ${h}`, maxWidth }}
    >
      <svg viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 h-full w-full" aria-hidden="true">
        {children}
      </svg>
      {labels.map((l, i) => (
        <span
          key={i}
          aria-hidden="true"
          className={`absolute whitespace-nowrap leading-none ${l.className ?? "text-base font-bold text-warm-900"}`}
          style={{
            left: `${(l.x / w) * 100}%`,
            top: `${(l.y / h) * 100}%`,
            transform: `translate(${l.align === "r" ? "-100%" : "-50%"}, -50%)${l.rotate ? ` rotate(${l.rotate}deg)` : ""}`,
          }}
        >
          {l.t}
        </span>
      ))}
    </div>
  );
}

function Caption({ children }: { children: React.ReactNode }) {
  return <p className="mt-2 text-center text-sm text-warm-600">{children}</p>;
}

// ─────────────────────────────── Géométrie ───────────────────────────────

export function PythagoreTriangleDiagram() {
  return (
    <DiagramFrame title="Le triangle rectangle">
      <GeoFigure
        w={300}
        h={200}
        ariaLabel="Triangle ABC rectangle en A ; l'hypoténuse BC est en face de l'angle droit"
        labels={[
          { x: 34, y: 172, t: "A" },
          { x: 266, y: 172, t: "B" },
          { x: 34, y: 34, t: "C" },
          { x: 166, y: 88, t: "hypoténuse", rotate: 31, className: "text-sm font-semibold text-orange-800" },
        ]}
      >
        <path d="M50 160H250L50 40Z" fill={ORANGE} fillOpacity={0.1} stroke={ORANGE} strokeWidth={3} strokeLinejoin="round" />
        <path d="M50 142H68V160" fill="none" stroke={ORANGE} strokeWidth={2} />
      </GeoFigure>
      <Caption>
        <Tex>{"ABC"}</Tex> rectangle en <Tex>{"A"}</Tex> : l&apos;hypoténuse est <Tex>{"[BC]"}</Tex>, en face de l&apos;angle droit.
      </Caption>
    </DiagramFrame>
  );
}

export function ThalesConfigurationsDiagram() {
  return (
    <DiagramFrame title="Les deux dessins de Thalès">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <GeoFigure
            w={300}
            h={210}
            maxWidth={280}
            ariaLabel="Triangles emboîtés : M sur [AB], N sur [AC], (MN) parallèle à (BC)"
            labels={[
              { x: 150, y: 10, t: "A" },
              { x: 78, y: 100, t: "M" },
              { x: 222, y: 100, t: "N" },
              { x: 28, y: 194, t: "B" },
              { x: 272, y: 194, t: "C" },
            ]}
          >
            <path d="M150 22L40 180M150 22L260 180" stroke={CYAN} strokeWidth={3} />
            <path d="M40 180H260" stroke={INK} strokeWidth={3} />
            <path d="M95 101H205" stroke={ROSE} strokeWidth={3} />
          </GeoFigure>
          <Caption>
            <strong>Triangles emboîtés</strong> : <Tex>{"M \\in [AB]"}</Tex>, <Tex>{"N \\in [AC]"}</Tex>.
          </Caption>
        </div>
        <div>
          <GeoFigure
            w={300}
            h={210}
            maxWidth={280}
            ariaLabel="Papillon : les droites se croisent en A ; (MN) en haut et (BC) en bas sont parallèles"
            labels={[
              { x: 172, y: 104, t: "A" },
              { x: 56, y: 22, t: "N" },
              { x: 244, y: 22, t: "M" },
              { x: 46, y: 194, t: "B" },
              { x: 254, y: 194, t: "C" },
            ]}
          >
            <path d="M70 32L240 180M230 32L60 180" stroke={CYAN} strokeWidth={3} />
            <path d="M70 32H230" stroke={ROSE} strokeWidth={3} />
            <path d="M60 180H240" stroke={INK} strokeWidth={3} />
          </GeoFigure>
          <Caption>
            <strong>Papillon (sablier)</strong> : <Tex>{"M"}</Tex> et <Tex>{"B"}</Tex> de part et d&apos;autre de <Tex>{"A"}</Tex>.
          </Caption>
        </div>
      </div>
      <p className="mt-2 text-center text-sm text-warm-700">
        <span className="font-semibold text-rose-700">En rose</span> le petit côté <Tex>{"[MN]"}</Tex>,{" "}
        <span className="font-semibold">en noir</span> le grand côté <Tex>{"[BC]"}</Tex> : ils sont parallèles.
      </p>
    </DiagramFrame>
  );
}

// ─────────────────────────────── Fonctions ───────────────────────────────

export function FonctionMachineDiagram() {
  const box = "flex min-w-0 flex-1 flex-col items-center rounded-xl border-2 px-1 py-2 text-center sm:flex-none sm:px-4";
  return (
    <DiagramFrame title="Une fonction, c'est une machine">
      <div className="flex flex-nowrap items-center justify-center gap-1 py-2 sm:gap-3">
        <div className={`${box} border-warm-300 bg-white`}>
          <span className="text-2xl font-extrabold text-warm-900">3</span>
          <span className="text-xs font-semibold text-warm-600">antécédent</span>
          <span className="text-xs text-warm-500">ce qui entre</span>
        </div>
        <span aria-hidden className="text-xl text-purple-600">→</span>
        <div className={`${box} border-purple-400 bg-purple-50`}>
          <span className="text-2xl font-extrabold text-purple-800">f</span>
          <span className="text-xs font-semibold text-purple-800">la machine</span>
          <span className="text-xs text-purple-700">calcule</span>
        </div>
        <span aria-hidden className="text-xl text-purple-600">→</span>
        <div className={`${box} border-warm-300 bg-white`}>
          <span className="text-2xl font-extrabold text-warm-900">7</span>
          <span className="text-xs font-semibold text-warm-600">image</span>
          <span className="text-xs text-warm-500">ce qui sort</span>
        </div>
      </div>
      <Caption>
        Ici <Tex>{"f(x) = 2x + 1"}</Tex>, donc <Tex>{"f(3) = 2 \\times 3 + 1 = 7"}</Tex>.
      </Caption>
    </DiagramFrame>
  );
}

// ─────────────────────────────── Vitesses ───────────────────────────────

export function VitesseTriangleDiagram() {
  return (
    <DiagramFrame title="Le triangle de la vitesse">
      <GeoFigure
        w={300}
        h={190}
        maxWidth={260}
        ariaLabel="Triangle partagé en trois : d en haut, v et t en bas"
        labels={[
          { x: 150, y: 80, t: "d", className: "text-3xl font-extrabold text-blue-800" },
          { x: 105, y: 145, t: "v", className: "text-3xl font-extrabold text-blue-800" },
          { x: 195, y: 145, t: "t", className: "text-3xl font-extrabold text-blue-800" },
        ]}
      >
        <path d="M150 15L280 175H20Z" fill={BLUE} fillOpacity={0.08} stroke={BLUE} strokeWidth={3} strokeLinejoin="round" />
        <path d="M68 112H232M150 112V175" stroke={BLUE} strokeWidth={2.5} />
      </GeoFigure>
      <Caption>
        Cache la lettre cherchée avec ton doigt : il reste le calcul. <Tex>{"d"}</Tex> au-dessus → on divise ; <Tex>{"v"}</Tex> à côté de{" "}
        <Tex>{"t"}</Tex> → on multiplie.
      </Caption>
    </DiagramFrame>
  );
}

// ─────────────────────────────── Produit en croix ───────────────────────────────

export function ProduitCroixDiagram() {
  const big = "text-3xl font-extrabold text-warm-900";
  return (
    <DiagramFrame title="Le produit en croix">
      <GeoFigure
        w={300}
        h={170}
        maxWidth={300}
        ariaLabel="3 sur 6 égale x sur 10 : on multiplie 3 par 10 en diagonale, puis on divise par 6"
        labels={[
          { x: 80, y: 52, t: "3", className: big },
          { x: 80, y: 120, t: "6", className: big },
          { x: 220, y: 52, t: "x", className: "text-3xl font-extrabold text-rose-600" },
          { x: 220, y: 120, t: "10", className: big },
          { x: 150, y: 85, t: "=", className: big },
        ]}
      >
        <path d="M40 85H120M180 85H260" stroke={INK} strokeWidth={3} />
        <path d="M98 50L200 124" stroke={GREEN} strokeWidth={5} strokeLinecap="round" opacity={0.85} />
        <path d="M200 48L100 122" stroke={ORANGE} strokeWidth={3} strokeDasharray="7 5" />
        <circle cx={150} cy={85} r={17} fill="#fff" />
      </GeoFigure>
      <p className="mt-1 text-center text-sm">
        <span className="font-semibold text-emerald-700">vert : on multiplie</span> ·{" "}
        <span className="font-semibold text-orange-700">orange : on divise</span>
      </p>
    </DiagramFrame>
  );
}

// ─────────────────────────────── Tableaux de formules ───────────────────────────────

const TH = "border border-warm-200 bg-warm-100 px-2 py-1.5 text-left font-bold text-warm-800 sm:px-3 sm:py-2";
const TD = "border border-warm-200 px-2 py-1.5 align-middle text-warm-800 sm:px-3 sm:py-2";

function Icon({ w, h, label, children }: { w: number; h: number; label: string; children: React.ReactNode }) {
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} role="img" aria-label={label} className="block">
      {children}
    </svg>
  );
}

const S2 = { fill: "none", stroke: BLUE, strokeWidth: 2.5 } as const;
const DASH = { stroke: BLUE, strokeDasharray: "3 2" } as const;

const PLANES: { icon: React.ReactNode; nom: string; donnees: string; p: string; a: string }[] = [
  {
    icon: <Icon w={52} h={40} label="Rectangle"><rect x={4} y={9} width={44} height={24} {...S2} /></Icon>,
    nom: "Rectangle",
    donnees: "longueur L, largeur ℓ",
    p: "2 \\times (L + \\ell)",
    a: "L \\times \\ell",
  },
  {
    icon: <Icon w={52} h={40} label="Carré"><rect x={10} y={4} width={32} height={32} {...S2} /></Icon>,
    nom: "Carré",
    donnees: "côté c",
    p: "4 \\times c",
    a: "c \\times c = c^2",
  },
  {
    icon: (
      <Icon w={52} h={40} label="Triangle avec sa hauteur">
        <path d="M4 36H48L18 5Z" {...S2} />
        <path d="M18 5V36" {...DASH} />
      </Icon>
    ),
    nom: "Triangle",
    donnees: "base b, hauteur h",
    p: "\\text{somme des 3 côtés}",
    a: "\\dfrac{b \\times h}{2}",
  },
  {
    icon: (
      <Icon w={52} h={40} label="Losange et ses diagonales">
        <path d="M26 3L48 20L26 37L4 20Z" {...S2} />
        <path d="M4 20H48M26 3V37" {...DASH} />
      </Icon>
    ),
    nom: "Losange",
    donnees: "côté c, diagonales D et d",
    p: "4 \\times c",
    a: "\\dfrac{D \\times d}{2}",
  },
  {
    icon: (
      <Icon w={52} h={40} label="Trapèze avec sa hauteur">
        <path d="M4 36H48L38 6H14Z" {...S2} />
        <path d="M14 6V36" {...DASH} />
      </Icon>
    ),
    nom: "Trapèze",
    donnees: "grande base B, petite base b, hauteur h",
    p: "\\text{somme des 4 côtés}",
    a: "\\dfrac{(B + b) \\times h}{2}",
  },
  {
    icon: (
      <Icon w={52} h={40} label="Cercle avec son rayon">
        <circle cx={26} cy={20} r={16} {...S2} />
        <path d="M26 20H42" stroke={BLUE} strokeWidth={1.5} />
        <circle cx={26} cy={20} r={1.8} fill={BLUE} />
      </Icon>
    ),
    nom: "Cercle / disque",
    donnees: "rayon r (diamètre = 2r)",
    p: "2 \\times \\pi \\times r",
    a: "\\pi \\times r^2",
  },
];

export function FiguresPlanesTableau() {
  return (
    <div className="my-4 overflow-x-auto">
      <table className="w-full border-collapse text-[15px]">
        <thead>
          <tr>
            <th className={TH}><span className="sr-only">Dessin</span></th>
            <th className={TH}>Figure</th>
            <th className={TH}>Périmètre</th>
            <th className={TH}>Aire</th>
          </tr>
        </thead>
        <tbody>
          {PLANES.map((f) => (
            <tr key={f.nom}>
              <td className={`${TD} w-[60px]`}>{f.icon}</td>
              <td className={TD}>
                <strong>{f.nom}</strong>
                <span className="block text-sm text-warm-600">{f.donnees}</span>
              </td>
              <td className={TD}><Tex>{f.p}</Tex></td>
              <td className={TD}><Tex>{f.a}</Tex></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const SP = { fill: "none", stroke: PURPLE, strokeWidth: 2, strokeLinejoin: "round" } as const;
const SD = { fill: "none", stroke: PURPLE, strokeWidth: 1.5, strokeDasharray: "3 2" } as const;
const SH = { fill: "none", stroke: INK, strokeWidth: 1.3, strokeDasharray: "2 2" } as const;
const FILL = { fill: PURPLE, fillOpacity: 0.22 } as const;
const RAY = { stroke: INK, strokeWidth: 1.3 } as const;

const SOLIDES: { icon: React.ReactNode; nom: string; donnees: string; v: string }[] = [
  {
    icon: (
      <Icon w={70} h={60} label="Pavé droit">
        <path d="M6 22H46V54H6Z M6 22L22 10H62L46 22 M46 54L62 42V10" {...SP} />
        <path d="M6 54L22 42H62 M22 42V10" {...SD} />
      </Icon>
    ),
    nom: "Pavé droit",
    donnees: "longueur L, largeur ℓ, hauteur h",
    v: "L \\times \\ell \\times h",
  },
  {
    icon: (
      <Icon w={70} h={60} label="Cube">
        <path d="M10 20H40V50H10Z M10 20L24 8H54L40 20 M40 50L54 38V8" {...SP} />
        <path d="M10 50L24 38H54 M24 38V8" {...SD} />
      </Icon>
    ),
    nom: "Cube",
    donnees: "côté c",
    v: "c \\times c \\times c = c^3",
  },
  {
    icon: (
      <Icon w={70} h={60} label="Prisme droit debout sur sa base triangulaire, bases coloriées">
        <path d="M12 54H46L32 42Z M12 14H46L32 2Z" {...FILL} />
        <path d="M12 14H46L32 2Z M12 14V54H46V14" {...SP} />
        <path d="M12 54L32 42L46 54 M32 42V2" {...SD} />
        <path d="M58 14V54" {...SH} />
      </Icon>
    ),
    nom: "Prisme droit",
    donnees: "la base (coloriée) est la même en haut et en bas",
    v: "\\text{aire de la base} \\times h",
  },
  {
    icon: (
      <Icon w={70} h={60} label="Cylindre, bases coloriées">
        <ellipse cx={35} cy={48} rx={22} ry={6} {...FILL} />
        <ellipse cx={35} cy={12} rx={22} ry={6} {...FILL} />
        <ellipse cx={35} cy={12} rx={22} ry={6} {...SP} />
        <path d="M13 12V48 M57 12V48 M13 48A22 6 0 0 0 57 48" {...SP} />
        <path d="M13 48A22 6 0 0 1 57 48" {...SD} />
        <path d="M35 12H57" {...RAY} />
      </Icon>
    ),
    nom: "Cylindre",
    donnees: "rayon r, hauteur h",
    v: "\\pi \\times r^2 \\times h",
  },
  {
    icon: (
      <Icon w={70} h={60} label="Pyramide avec sa hauteur, base coloriée">
        <path d="M8 50H46L62 38H24Z" {...FILL} />
        <path d="M8 50H46L62 38 M8 50L34 6L46 50 M34 6L62 38" {...SP} />
        <path d="M8 50L24 38H62 M24 38L34 6" {...SD} />
        <path d="M34 6V44" {...SH} />
      </Icon>
    ),
    nom: "Pyramide",
    donnees: "une pointe",
    v: "\\dfrac{\\text{aire de la base} \\times h}{3}",
  },
  {
    icon: (
      <Icon w={70} h={60} label="Cône avec sa hauteur et son rayon, base coloriée">
        <ellipse cx={35} cy={48} rx={22} ry={6} {...FILL} />
        <path d="M13 48L35 6L57 48 M13 48A22 6 0 0 0 57 48" {...SP} />
        <path d="M13 48A22 6 0 0 1 57 48" {...SD} />
        <path d="M35 6V48" {...SH} />
        <path d="M35 48H57" {...RAY} />
      </Icon>
    ),
    nom: "Cône",
    donnees: "une pointe, rayon r",
    v: "\\dfrac{\\pi \\times r^2 \\times h}{3}",
  },
  {
    icon: (
      <Icon w={70} h={60} label="Boule avec son rayon">
        <circle cx={35} cy={30} r={24} {...SP} />
        <path d="M11 30A24 7 0 0 0 59 30" {...SP} />
        <path d="M11 30A24 7 0 0 1 59 30" {...SD} />
        <path d="M35 30H59" {...RAY} />
        <circle cx={35} cy={30} r={1.8} fill={INK} />
      </Icon>
    ),
    nom: "Boule",
    donnees: "rayon r",
    v: "\\dfrac{4}{3} \\times \\pi \\times r^3",
  },
];

export function SolidesTableau() {
  return (
    <div className="my-4 overflow-x-auto">
      <table className="w-full border-collapse text-[15px]">
        <thead>
          <tr>
            <th className={TH}><span className="sr-only">Dessin</span></th>
            <th className={TH}>Solide</th>
            <th className={TH}>Volume</th>
          </tr>
        </thead>
        <tbody>
          {SOLIDES.map((s) => (
            <tr key={s.nom}>
              <td className={`${TD} w-[80px]`}>{s.icon}</td>
              <td className={TD}>
                <strong>{s.nom}</strong>
                <span className="block text-sm text-warm-600">{s.donnees}</span>
              </td>
              <td className={TD}><Tex>{s.v}</Tex></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ─────────────────────────────── Figures des sujets de brevet ───────────────────────────────

/** Brevet 2024 (France), exercice 3 — redrawn, not to scale. */
export function BrevetCercleDiagram() {
  return (
    <DiagramFrame title="Brevet 2024 — la figure" caption="Figure redessinée d'après le sujet, pas en vraie grandeur.">
      <GeoFigure
        w={300}
        h={240}
        maxWidth={300}
        ariaLabel="Cercle de centre O et de diamètre [AB] ; D sur le cercle ; E sur [AB] et F sur [AD], avec (EF) parallèle à (BD)"
        labels={[
          { x: 44, y: 132, t: "B" },
          { x: 256, y: 132, t: "A" },
          { x: 118, y: 30, t: "D" },
          { x: 150, y: 148, t: "O" },
          { x: 186, y: 148, t: "E" },
          { x: 216, y: 96, t: "F" },
          { x: 262, y: 40, t: "𝒞", className: "text-lg italic text-warm-700" },
        ]}
      >
        <circle cx={150} cy={130} r={90} fill="none" stroke={INK} strokeWidth={2} />
        <path d="M60 130H240L124.8 43.6Z" fill={ORANGE} fillOpacity={0.1} stroke={ORANGE} strokeWidth={3} strokeLinejoin="round" />
        <path d="M186 130L205.4 104.1" stroke={CYAN} strokeWidth={3} />
        <circle cx={150} cy={130} r={2.5} fill={INK} />
      </GeoFigure>
    </DiagramFrame>
  );
}

/** Brevet 2025 (France), exercice 2 — redrawn, not to scale. */
export function BrevetCourseDiagram() {
  return (
    <DiagramFrame title="Brevet 2025 — le parcours" caption="Figure redessinée d'après le sujet, pas à l'échelle.">
      <GeoFigure
        w={300}
        h={210}
        maxWidth={300}
        ariaLabel="A en haut à gauche ; C puis B sur la droite horizontale ; D puis E sur la droite verticale ; segments [CD] et [BE]"
        labels={[
          { x: 26, y: 26, t: "A" },
          { x: 232, y: 14, t: "C" },
          { x: 282, y: 14, t: "B" },
          { x: 26, y: 158, t: "D" },
          { x: 26, y: 192, t: "E" },
        ]}
      >
        <path d="M40 30H280M40 30V190" stroke={INK} strokeWidth={2.5} />
        <path d="M232 30L40 158M280 30L40 190" stroke={ORANGE} strokeWidth={3} />
        <path d="M40 44H54V30" fill="none" stroke={INK} strokeWidth={1.5} />
      </GeoFigure>
    </DiagramFrame>
  );
}

/** Brevet 2025 (France), exercice 5 — the two lines f and g, redrawn from the subject. */
export function BrevetVoitureGraphDiagram() {
  const tick = "text-xs text-warm-700";
  // x: 0 → 125 months on 60 → 310 (2 units / month); y: 0 → 40 000 € on 190 → 20
  return (
    <DiagramFrame title="Brevet 2025 — dépense selon la durée" caption="Courbes redessinées d'après le sujet. En bas : la durée en mois ; à gauche : la dépense en euros.">
      <GeoFigure
        w={330}
        h={215}
        maxWidth={420}
        ariaLabel="Deux droites : g part de 0 et monte vite ; f part de 22 400 euros et monte lentement ; elles se croisent à 64 mois"
        labels={[
          { x: 60, y: 206, t: "0", className: tick },
          { x: 140, y: 206, t: "40", className: tick },
          { x: 188, y: 206, t: "64", className: "text-xs font-bold text-warm-900" },
          { x: 240, y: 206, t: "90", className: tick },
          { x: 300, y: 206, t: "120", className: tick },
          { x: 54, y: 147.5, t: "10 000", align: "r", className: tick },
          { x: 54, y: 105, t: "20 000", align: "r", className: tick },
          { x: 54, y: 62.5, t: "30 000", align: "r", className: tick },
          { x: 54, y: 20, t: "40 000", align: "r", className: tick },
          { x: 198, y: 46, t: "g", className: "text-base font-bold italic text-cyan-700" },
          { x: 302, y: 42, t: "f", className: "text-base font-bold italic text-rose-700" },
        ]}
      >
        <g stroke="#e7dccd" strokeWidth={1}>
          <path d="M100 20V190M140 20V190M180 20V190M220 20V190M260 20V190M300 20V190" />
          <path d="M60 147.5H310M60 105H310M60 62.5H310M60 20H310" />
        </g>
        <path d="M60 190H312M60 190V15" stroke={INK} strokeWidth={2} />
        <path d="M60 190L248.2 20" stroke={CYAN} strokeWidth={3} />
        <path d="M60 94.8L310 55" stroke={ROSE} strokeWidth={3} />
        <path d="M188 74.4V190" stroke={INK} strokeDasharray="4 3" />
        <circle cx={188} cy={74.4} r={4} fill={INK} />
      </GeoFigure>
    </DiagramFrame>
  );
}
