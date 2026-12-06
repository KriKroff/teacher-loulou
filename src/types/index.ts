export type ResourceType =
  | "cours"
  | "fiche"
  | "exercice"
  | "quiz"
  | "video"
  | "lien"
  | "html";

export type SchoolLevel =
  | "6e"
  | "5e"
  | "4e"
  | "3e"
  | "2nde"
  | "1ere"
  | "terminale";

export type Subject =
  | "francais"
  | "mathematiques"
  | "svt"
  | "histoire-geo"
  | "anglais"
  | "physique-chimie"
  | "espagnol"
  | "technologie";

export interface Resource {
  slug: string;
  title: string;
  description: string;
  type: ResourceType;
  level: SchoolLevel;
  subject: Subject;
  createdAt: string;
  updatedAt: string;
  tags: string[];
  /** Path to .mdx file under src/data/, resolved at build time */
  mdxPath?: string;
  quizData?: Quiz;
  videoUrl?: string;
  externalUrl?: string;
  /** type "html": path under public/ of a standalone page, e.g. /pages/3e/slug.html */
  htmlPath?: string;
  chapter?: string;
  /** Explicit cross-link to the related fiche/quiz for the same topic */
  relatedResourceSlug?: string;
  /**
   * "Spécial Brevet" resource: listed on the home page (fiches) and in a block above the
   * chapters of its subject page (fiches + quiz), instead of inside its chapter.
   */
  brevet?: BrevetTheme;
}

export type BrevetTheme = "francais" | "mathematiques" | "histoire" | "geographie" | "emc";

export const BREVET_THEMES: { id: BrevetTheme; name: string; icon: string }[] = [
  { id: "francais", name: "Français", icon: "✒️" },
  { id: "mathematiques", name: "Mathématiques", icon: "📐" },
  { id: "histoire", name: "Histoire", icon: "📜" },
  { id: "geographie", name: "Géographie", icon: "🗺️" },
  { id: "emc", name: "EMC", icon: "⚖️" },
];

export interface QuizLevel {
  id: string;
  name: string;
  emoji: string;
  description: string;
  questions: QuizQuestion[];
}

export interface Quiz {
  title: string;
  description: string;
  questions?: QuizQuestion[];
  passingScore: number;
  levels?: QuizLevel[];
  /** Number of questions per session (default: 10) */
  sessionSize?: number;
}

export interface QuizQuestion {
  id: string;
  question: string;
  type:
    | "qcm"
    | "vrai-faux"
    | "texte-a-trous"
    | "texte-a-trous-select"
    | "conjugaison"
    | "association"
    | "qcm-multiple"
    | "ordre"
    | "nombre"
    | "slider"
    | "intrus"
    // Phase 8 — new interactive types
    | "drag-on-image"
    | "click-on-image"
    | "audio-listen"
    | "tri-categories"
    | "completion-tableau"
    | "verbe-irregulier"
    | "nature-mots"
    | "surlignage"
    | "etude-texte"
    | "construire-ion"
    | "formule-ion"
    // Language production types (typed answers)
    | "traduction"
    | "construire-phrase"
    | "correction-erreur"
    | "expression-libre"
    // Reasoning / argumentation types
    | "frise"
    | "vrai-faux-justifie"
    | "argumentaire";
  options?: string[];
  correctAnswer?: string | string[];
  explanation?: string;
  hint?: string;
  pairs?: { left: string; right: string }[]; // for "association" type
  /** Allowed tolerance for "slider" and "nombre" types (default: 0 — exact match) */
  tolerance?: number;

  // ── drag-on-image / click-on-image, or a document shown above any question ──
  /** Path under /public, e.g. /images/svt/appareil-feminin.jpg. On other question
   *  types, the image is shown as a document above the answers. */
  imageSrc?: string;
  /** Alt text for the image */
  imageAlt?: string;
  /** Optional caption under a document image (nature, author, date, source) */
  imageCaption?: string;
  /** Drop zones on the image. x/y in % of image dimensions (0-100). */
  zones?: { id: string; x: number; y: number; correctLabel: string }[];
  /** Label bank to drag onto zones (may include distractors). */
  labels?: string[];

  // ── click-on-image ─────────────────────────────────────────────────────────
  // imageSrc and imageAlt are shared with drag-on-image
  /** Clickable rectangular zones. x, y, w, h in % of image dimensions. */
  clickZones?: {
    id: string;
    x: number;
    y: number;
    w: number;
    h: number;
    isCorrect: boolean;
    label?: string;
  }[];

  // ── audio-listen ───────────────────────────────────────────────────────────
  /** Path under /public/sounds/ or data: URI. Rendered as an <audio> element. */
  audioSrc?: string;
  // options + correctAnswer reuse the same fields as qcm

  // ── tri-categories ─────────────────────────────────────────────────────────
  /** Items to classify into categories. */
  items?: { id: string; label: string }[];
  /** Target categories. correctItemIds lists which item ids belong here. */
  categories?: { id: string; label: string; correctItemIds: string[] }[];

  // ── completion-tableau ─────────────────────────────────────────────────────
  /** Table to complete. Cells are either fixed values or blanks with a correct answer. */
  table?: {
    headers: string[];
    rows: ({ value: string } | { blank: true; correctAnswer: string })[][];
  };

  // ── verbe-irregulier ───────────────────────────────────────────────────────
  /** Data for the irregular verb question. One field is shown; the others must be filled. */
  verbData?: {
    french: string;
    base: string;
    preterite: string;
    participle: string;
    /** Which field is already revealed to the student. */
    givenField: "french" | "base" | "preterite" | "participle";
  };

  // ── nature-mots / surlignage ───────────────────────────────────────────────
  /**
   * Sentence with inline markup (see src/lib/tagged-text.ts):
   * `[mot|Réponse]` = word to identify (nature-mots, answer picked from `options`),
   * `[mot]` = word to select (surlignage), `{mot}` = group kept as one token.
   */
  taggedText?: string;

  // ── etude-texte ────────────────────────────────────────────────────────────
  /** Short excerpt displayed above the sub-questions. */
  passage?: string;
  /** Linked sub-questions (all must be right for the question to count). */
  subQuestions?: {
    question: string;
    options: string[];
    correctAnswer: string;
    explanation?: string;
  }[];

  // ── atom drawings (any question type) ──────────────────────────────────────
  /** Atom / ion models drawn above the answers: nucleus "Z+" and one dot per electron. */
  atomDiagrams?: { z: number; electrons: number; label?: string }[];

  // ── construire-ion ─────────────────────────────────────────────────────────
  /**
   * Interactive atom: starts neutral (z electrons), the student adds/removes
   * electrons until the requested ion is built.
   */
  ionBuilder?: {
    symbol: string;
    z: number;
    targetElectrons: number;
    /** Hide the live charge/formula (harder: the student must count). */
    hideLiveCharge?: boolean;
  };
  // formule-ion: options = element symbols, correctAnswer = [symbol, charge] with
  // charge in ION_CHARGES (src/lib/ion.ts), e.g. ["Fe", "3+"] or ["Cl", "-"].

  // ── traduction / construire-phrase (shared) ────────────────────────────────
  /** Sentence to translate or build, shown in a card above the answer area (usually French). */
  sourceText?: string;

  // ── traduction ─────────────────────────────────────────────────────────────
  /**
   * Accepted typed answers. The first one is the model answer shown after
   * submitting. Matching ignores case, final punctuation, extra spaces, curly
   * apostrophes, common contractions (can't = cannot) and UK/US spellings.
   */
  acceptedAnswers?: string[];
  /**
   * Key fragments checked one by one in the feedback (✓/✗ list) and
   * highlighted in the model answer, e.g. ["succeeded in", "hacking", "Mr Rooney's"].
   * Each entry may list alternatives separated by "|".
   */
  keyChunks?: string[];

  // ── construire-phrase ──────────────────────────────────────────────────────
  /**
   * Word tiles shown shuffled (correct tiles + distractors). The student taps
   * tiles to build the sentence. correctAnswer = string[] (tiles in order).
   */
  tiles?: string[];
  /** Other accepted tile orders (each a full ordered list). */
  acceptedOrders?: string[][];

  // ── correction-erreur ──────────────────────────────────────────────────────
  // taggedText with [faux|correction] targets: the student taps the wrong
  // words, then types the correction of each one. "[a|-]" = word to delete.
  // A correction may contain several words ("[up|up with]").

  // ── expression-libre ───────────────────────────────────────────────────────
  /**
   * Words the answer must contain (whole-word, case-insensitive). Each entry
   * may list alternatives separated by "|" (e.g. "convince|convinces|convinced").
   */
  requiredWords?: string[];
  /** Minimum number of words in the answer. */
  minWords?: number;
  /** Example of a good answer, shown after submitting. */
  modelAnswer?: string;
  /** Language the sentence is written and checked in (default "en"). */
  language?: "en" | "fr";

  // ── frise ──────────────────────────────────────────────────────────────────
  /**
   * Graduated horizontal timeline. The student places each event on a
   * graduation; it is right when it is on the graduation nearest its year
   * (|year − graduation| ≤ step/2). Only multiples of majorStep
   * show their year (e.g. 1850, 1900, 1950).
   */
  frise?: {
    start: number;
    end: number;
    /** Years between two graduations (default 10). */
    step?: number;
    /** Years between two labelled graduations (default 50). */
    majorStep?: number;
    events: { id: string; label: string; year: number }[];
  };

  // ── vrai-faux-justifie ─────────────────────────────────────────────────────
  // correctAnswer = "Vrai" | "Faux"
  /** Candidate justifications / corrections (shown after Vrai/Faux is chosen). */
  justifications?: string[];
  /** The right one — must be in justifications. */
  correctJustification?: string;

  // ── argumentaire ───────────────────────────────────────────────────────────
  /** Steps of the argument, in order (e.g. pour / contre / conclusion). */
  argumentSlots?: { id: string; label: string; prefix?: string; acceptedCardIds: string[] }[];
  /** Sentence bank: right answers + traps. `why` explains a trap after validation. */
  argumentCards?: { id: string; label: string; why?: string }[];
}

export interface QuizQuestionHistory {
  questionId: string;
  lastResult: "correct" | "incorrect";
  attempts: number;
  lastSeenAt: string;
}

export interface UserProgress {
  resourceSlug: string;
  level: SchoolLevel;
  subject: Subject;
  lastAccessedAt: string;
  completedAt?: string;
  quizScores?: number[];
  currentPosition?: number;
  // keyed by quizLevelId ("facile", "intermediaire", "expert", or "__root__" for flat quizzes)
  questionHistory?: Record<string, QuizQuestionHistory[]>;
}

export interface AccessibilitySettings {
  font: "default" | "opendyslexic";
  fontSize: number; // 1 = normal, 1.1, 1.2, etc.
  letterSpacing: number; // em
  wordSpacing: number; // em
  lineHeight: number;
  readingRuler: boolean;
  highContrast: boolean;
  syllableColors: boolean;
  sounds: boolean;      // quiz sound effects via Web Audio API (default false — can distract ADHD)
  vibration: boolean;   // haptic feedback on mobile (default true)
  confetti: boolean;    // confetti animation on quiz success (default true)
  /** Set once the old default spacing (0.05em / 0.1em) has been migrated to the new one (0 / 0). */
  spacingV2?: boolean;
}

export const DEFAULT_ACCESSIBILITY_SETTINGS: AccessibilitySettings = {
  font: "default",
  fontSize: 1,
  letterSpacing: 0,
  wordSpacing: 0,
  lineHeight: 1.8,
  readingRuler: false,
  highContrast: false,
  syllableColors: false,
  sounds: false,
  vibration: true,
  confetti: true,
  spacingV2: true,
};

// Display names for UI
export const LEVEL_NAMES: Record<SchoolLevel, string> = {
  "6e": "6ème",
  "5e": "5ème",
  "4e": "4ème",
  "3e": "3ème",
  "2nde": "2nde",
  "1ere": "1ère",
  terminale: "Terminale",
};

export const SUBJECT_NAMES: Record<Subject, string> = {
  francais: "Français",
  mathematiques: "Mathématiques",
  svt: "SVT",
  "histoire-geo": "Histoire-Géo",
  anglais: "Anglais",
  "physique-chimie": "Physique-Chimie",
  espagnol: "Espagnol",
  technologie: "Technologie",
};

export const RESOURCE_TYPE_NAMES: Record<ResourceType, string> = {
  cours: "Cours",
  fiche: "Fiche",
  exercice: "Exercice",
  quiz: "Quiz",
  video: "Vidéo",
  lien: "Lien",
  html: "Page",
};

export const SUBJECT_ICONS: Record<Subject, string> = {
  francais: "📖",
  mathematiques: "🔢",
  svt: "🌿",
  "histoire-geo": "🌍",
  anglais: "🇬🇧",
  "physique-chimie": "⚗️",
  espagnol: "🇪🇸",
  technologie: "💻",
};

export const SUBJECT_COLORS: Record<Subject, string> = {
  francais: "bg-rose-100 text-rose-800 border-rose-200",
  mathematiques: "bg-blue-100 text-blue-800 border-blue-200",
  svt: "bg-emerald-100 text-emerald-800 border-emerald-200",
  "histoire-geo": "bg-amber-100 text-amber-800 border-amber-200",
  anglais: "bg-violet-100 text-violet-800 border-violet-200",
  "physique-chimie": "bg-cyan-100 text-cyan-800 border-cyan-200",
  espagnol: "bg-orange-100 text-orange-800 border-orange-200",
  technologie: "bg-slate-100 text-slate-800 border-slate-200",
};
