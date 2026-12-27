# Teacher Loulou

## Project

Learning website for French middle/high school students with dyslexia, dysphonia, or ADHD. Used by one student, Loulou, on Vercel (also deployed to GitHub Pages; not indexed). Static Next.js export.

**The goal: the best possible revision fiches for her.** Whatever makes an idea easier to understand is welcome: animated explanations, things to manipulate, videos, real documents. **Most work consists of adding new fiches and quizzes.**

## Creating a Fiche

**Model to follow: `src/data/resources/3e/mathematiques/fiches/maths-pythagore-fiche/`.**

1. Create a folder named after the slug. It holds everything that belongs to this fiche only:

```text
src/data/resources/<level>/<subject>/fiches/<slug>/
  fiche.mdx           the text (or fiche.tsx for a fiche written fully in React — never both)
  MonAnimation.tsx    an interactive component ("use client")
  widgets.tsx         loads the interactive components on demand (see below)
  MonSchema.tsx       a diagram without interaction: import it directly
```

2. Register it in `src/data/resources/<level>/<subject>/index.ts` (the folder is found from the slug, no path to give):

```ts
{
  slug: "francais-subjonctif-fiche",
  title: "Le subjonctif présent",
  description: "...",
  type: "fiche",
  level: "4e",
  subject: "francais",
  chapter: "Chapitre — ...",
  createdAt: "2026-04-26T12:00:00Z",
  updatedAt: "2026-04-26T12:00:00Z",
  tags: ["subjonctif", "conjugaison", "fiche"],
  relatedResourceSlug: "francais-subjonctif-quiz",
}
```

3. Run `npm run validate-resources`: it reports, with the line number, unknown components and colours, missing files and broken anchors.

### Making it dynamic

MDX is compiled like any component: `import`, `{…}` props, arrays and objects all work. For each hard idea of the chapter, ask « what would make her *see* it? » and pick:

| The idea is… | Use |
|---|---|
| a reasoning or a process (theorem, method, reaction, chain of causes) | **`PasAPas`**: animated explanation, one idea per step, read aloud |
| a relation between quantities or states | **a manipulation**: slider, before/after, build it yourself — a component written for this fiche |
| a movement, a place, an archive, an experiment | **`<Video>`**: a short excerpt with one question to answer |
| a fact, a word, a date | flashcards |

- One or two strong interactive moments beat five small ones. An animation **replaces** the paragraph it explains; it is not added to it.
- `PasAPas` (`import { PasAPas } from "@/components/fiche/PasAPas"`, inside a `"use client"` file): `etapes: { titre, texte, voix? }[]` plus any field of your own, and a function that draws the figure for the current step. Keep the elements mounted and change opacity/position: CSS transitions do the animation. 1–2 short sentences per step, 4–6 steps. Give `voix` when `texte` has formulas or symbols (« 3 au carré », « A B »).
- Steady layout: buttons never move between steps, and figure + buttons fit together on a phone screen. Reserve the space of what appears later.
- **Interactive components are loaded on demand**, otherwise the JS of each fiche is sent with every page. `widgets.tsx` re-exports them and `fiche.mdx` imports from `./widgets` (`validate-resources` enforces it):

```tsx
"use client";
import dynamic from "next/dynamic";
export const MonAnimation = dynamic(() => import("./MonAnimation").then((m) => m.MonAnimation));
```

- Look at the result: `npm run build`, then screenshots at 360 px of **every step**, not only the last one.

**Fiches / quiz « Spécial Brevet »**: add `brevet: "francais" | "mathematiques" | "histoire" | "geographie" | "emc"` to the entry (a new theme goes in `BREVET_THEMES`, `src/types/index.ts`, with a colour in `BrevetSection.tsx`). The fiche is then listed on the home page (section « Révisions Brevet », by theme) and fiche + quiz appear in the « Spécial Brevet » block above the chapters of their subject page — and no longer inside their chapter (listed once). Keep them concise: l'essentiel en 5 phrases, short blocks, flashcards whose words are all defined in the fiche.

Subjects: `anglais`, `espagnol`, `francais`, `histoire-geo`, `mathematiques`, `physique-chimie`, `svt`, `technologie`

Levels: `4e` and `3e` (replace `4e` in paths/`level` accordingly). A new level folder must be imported in `src/data/resources/index.ts` and listed in `src/components/home/LevelGrid.tsx`.

## Creating a Quiz

Add an entry in the same `index.ts` with `type: "quiz"` and inline `quizData`:

```ts
{
  slug: "francais-subjonctif-quiz",
  title: "Quiz — Le subjonctif présent",
  description: "...",
  type: "quiz",
  level: "4e",
  subject: "francais",
  chapter: "Chapitre — ...",
  createdAt: "2026-04-26T12:00:00Z",
  updatedAt: "2026-04-26T12:00:00Z",
  tags: ["subjonctif", "quiz"],
  relatedResourceSlug: "francais-subjonctif-fiche",
  quizData: {
    title: "Le subjonctif présent",
    description: "Choisis ton niveau.",
    passingScore: 60,
    sessionSize: 10,
    levels: [
      { id: "facile", name: "Facile", emoji: "🟢", description: "...", questions: [ /* ≥15 */ ] },
      { id: "intermediaire", name: "Intermédiaire", emoji: "🟡", description: "...", questions: [ /* ≥15 */ ] },
      { id: "expert", name: "Expert", emoji: "🔴", description: "...", questions: [ /* ≥15 */ ] },
    ],
  },
}
```

**Quiz rules:**
- 3 mandatory levels: `facile` 🟢, `intermediaire` 🟡, `expert` 🔴
- ≥15 questions per level (20 preferred)
- `sessionSize: 10` — always set explicitly
- `passingScore: 60` (percentage)
- Fiche and quiz share the same `chapter` value — cross-linking is automatic, no hardcoded slugs

## Standalone HTML Pages

A self-contained page (its own design, images next to it) can be listed with the other resources:

1. Put it in `public/pages/<level>/<slug>.html`, its images in `public/pages/<level>/<slug>-img/`, referenced as `<slug>-img/x.jpg` (one flat level, so relative paths work whether the page is opened as `…/<slug>` or `…/<slug>.html`). Its back link goes to the previous page (`history.back()` when coming from the site) with `href="../../"` (site home) as fallback — never a `.html` URL of the site: Vercel strips that extension.
2. Register it with `type: "html"` and `htmlPath: "/pages/<level>/<slug>.html"` (no folder in `fiches/`). The card links to the page with `staticPageHref()` (basePath, and no `.html` in production: Vercel serves `x.html` at `…/x`; GitHub Pages accepts both); `npm run validate-resources` checks that the file exists.

## Fiche Primitives

Available in every `fiche.mdx` without import, from `src/components/fiche/` (shared building blocks; what serves only one fiche goes in its folder):

| Component | Props | Purpose |
|-----------|-------|---------|
| `<Section>` | `title` (req), `color?`, `emoji?`, `id?` | Colored section header (replaces `##`); `id` = anchor for an in-page sommaire `[Titre](#id)` |
| `<Retenir>` | `color?`, `title?` | "À retenir" callout |
| `<Definition>` | `term` (req) | Vocabulary definition block |
| `<Formule>` | — | Formula highlight box |
| `<Schema>` | `src`, `alt`, `caption?` | Image with caption and a « 🔍 Agrandir » link (`assetPath` handled automatically) |
| `<Tableau>` | `caption?` | Styled table wrapper for raw `<thead>/<tr>` JSX only — never wrap a markdown table (already styled; nesting breaks hydration) |
| `<Exemple>` | `title?` | Example callout |
| `<Astuce>` | `title?` | Tip callout |
| `<Erreur>` | `title?` | Warning callout |
| `<Vocabulaire>` | `term`, `children` | Inline vocab highlight |
| `<Glossaire>` | — | Vocabulary section container |
| `<GlossaireItem>` | `term` (req) | Row inside `<Glossaire>` |
| `<Details>` | `title?` | Collapsible "pour aller plus loin" block (closed by default) — leave blank lines around inner markdown |
| `<Flashcards>` + `<Flashcard>` | `title?` / `recto` (req), `exemple?` / `precision?`, back = children | Paper-like flip cards (word in the middle, tap or « Voir la définition » to turn), « À revoir » / « Je connais », Précédente / Suivante, replay mistakes, « Tout voir » = the whole deck as a word | definition list. Stable layout: buttons never move. Nothing saved (the UI says so) |
| `<QuestionOuverte>` | `consigne` (req), `numero?`, `bareme?`, corrigé = children | Brevet-style question; the corrigé is folded under a « Voir le corrigé » button (always available, closed by default). The student answers on paper first |
| `<Video>` | `titre` (req), `youtube` (video id) or `src` (file under `public/videos/`), `auteur?`, `debut?` / `fin?` (`"1:30"`), `question?`, answer = children | Video with one question to guide the watching and its folded answer. YouTube is only loaded when play is pressed. Prefer excerpts under 3 min; check that the video exists and can be embedded: `https://www.youtube.com/oembed?url=https://youtu.be/<id>&format=json` must answer 200 |
| `<ChoixMethode>` + `<Carte>` | — / `titre` (req), `color?` | Two side-by-side cards (one column on phones), e.g. « théorème / réciproque : lequel j'utilise ? ». The first bullet list of a card is shown as a ☐ check-list. Leave blank lines around inner markdown |
| `<Redaction>` | `titre?` | « ✍️ Exemple rédigé » box: an answer written as on the copy (maths) |
| `<Etapes>` + `<Etape>` | — / `op?` | Equation solved line by line; `op` (« on enlève 1 des deux côtés ») is written under the line |

**Tables on phones:** every table (markdown or `<Tableau>`) goes through `ResponsiveTable`: compact cells, and when it is wider than the screen it scrolls sideways *inside its frame* with a hint, its first column stays pinned if it is a narrow header column, and a tall table also pins its header row. Tables stay tables (no card layout): for conjugations the grid is what matters. Keep tables ≤ 4 short columns when possible; check with `npm run check-tables` after a build.

Colors: `purple`, `blue`, `green`, `orange`, `cyan`, `brown`, `sand`, `rose`, `amber`

Math: `$...$` inline, `$$...$$` block (KaTeX via remark-math + rehype-katex).

### Diagrams (schémas)

A new diagram used by one fiche goes **in the folder of that fiche**, imported by its `fiche.mdx`. Existing shared ones are in `src/components/fiche/Diagrams.tsx` and `src/components/fiche/diagram/<Subject>Diagrams.tsx` (re-exported from `fiche/index.ts`): add there only what several fiches use. Geometry figures (`MathsDiagrams.tsx`) use `GeoFigure`: SVG lines in a box of the same aspect ratio, point names as HTML labels placed in %; formula tables with drawings (`FiguresPlanesTableau`, `SolidesTableau`) render their formulas with KaTeX inside the component.

**New diagrams are HTML-first** (skill `fiche-diagrams`): text in HTML (keeps its size, wraps), lines/arrows computed from the boxes. Primitives: `DiagramFrame`, `ConnectedDiagram` + `DiagramNode` (boxes and arrows), `Frise` (horizontal timeline; an event's optional `date` text, e.g. "28 juin 1914", replaces the year shown and allows decimal `year` positions). Never put body text in an SVG `viewBox` — it shrinks to 3–6 px on phones.

Before committing a diagram: `npm run build && npm run check-diagrams -- --only=<slug> --shots=all`, then review the screenshots (skill `diagram-review`).

## Quiz Question Types

| Type | Key fields |
|------|------------|
| `qcm` | `options[]`, `correctAnswer` |
| `vrai-faux` | `correctAnswer: "Vrai" \| "Faux"` |
| `texte-a-trous` | statement with `___`, `options[]`, `correctAnswer` |
| `texte-a-trous-select` | statement with N `___`, `options[]`, `correctAnswer: string[]` (ordered) |
| `association` | `pairs: { left, right }[]` |
| `qcm-multiple` | `options[]`, `correctAnswer: string[]` |
| `ordre` | `options[]`, `correctAnswer: string[]` (correct order) |
| `nombre` | `correctAnswer: string` (numeric), `tolerance?` |
| `slider` | `options: ["min","max"]` or `["min","max","step"]`, `correctAnswer`, `tolerance?` |
| `intrus` | `options[]`, `correctAnswer` (the odd one out) |
| `drag-on-image` | `imageSrc`, `imageAlt`, `zones: {id,x,y,correctLabel}[]` (x/y in %), `labels[]` |
| `click-on-image` | `imageSrc`, `imageAlt`, `clickZones: {id,x,y,w,h,isCorrect,label?}[]` (% coords), `correctAnswer` (zone id) |
| `audio-listen` | `audioSrc`, `options[]`, `correctAnswer` |
| `tri-categories` | `items: {id,label}[]`, `categories: {id,label,correctItemIds[]}[]` |
| `completion-tableau` | `table: {headers[], rows: ({value}\|{blank,correctAnswer})[][]}` — case/accent insensitive |
| `nature-mots` | `taggedText` with `[mot\|Réponse]` targets, `options[]` (dropdown per target) — "donne la nature des mots soulignés" |
| `surlignage` | `taggedText` with `[mot]` targets; every word is tappable, `{groupe}` keeps words together |
| `etude-texte` | `passage`, `subQuestions: {question, options[], correctAnswer, explanation?}[]` — brevet-style linked questions |
| `construire-ion` | `ionBuilder: {symbol, z, targetElectrons, hideLiveCharge?}` — interactive atom, add/remove electrons to build the ion |
| `formule-ion` | `options[]` (element symbols), `correctAnswer: [symbol, charge]` with charge in `"3-" "2-" "-" "+" "2+" "3+"` |
| `traduction` | `sourceText` (FR), `acceptedAnswers[]` (first = model answer), `keyChunks?[]` (alternatives with `\|`, must appear in `acceptedAnswers[0]`) — typed English; ignores case, final punctuation, curly quotes, contractions, UK/US spelling; small typos tolerated outside key chunks |
| `construire-phrase` | `sourceText`, `tiles[]` (correct words + distractors, duplicates allowed), `correctAnswer: string[]` (tiles in order), `acceptedOrders?: string[][]` |
| `correction-erreur` | `taggedText` with `[faux\|correction]` targets (`[a\|-]` = delete, alternatives `[faux\|corr1\|corr2]`) — student taps wrong words and types the fix; say how many errors in `question` |
| `expression-libre` | `requiredWords[]` (alternatives with `\|`), `minWords`, `modelAnswer` (must contain the required words), `language?: "en" | "fr"` (default `"en"`; set `"fr"` in French quizzes) — free sentence checked by LanguageTool (falls back to required words + length offline); 2–3 per quiz max |
| `frise` | `frise: {start, end, step?, majorStep?, events: {id,label,year}[]}` — horizontal graduated timeline (scrolls sideways on phones); tap a numbered event then its graduation; right when on the nearest graduation (±step/2); only `majorStep` years are labelled |
| `vrai-faux-justifie` | `correctAnswer: "Vrai" \| "Faux"`, `justifications[]`, `correctJustification` — Vrai/Faux then pick the justification; both must be right |
| `argumentaire` | `argumentSlots: {id,label,prefix?,acceptedCardIds[]}[]`, `argumentCards: {id,label,why?}[]` — fill each step (pour / contre / conclusion) from a sentence bank with traps; `why` explains a trap |

Text fields (`question`, `hint`, `explanation`, options, `sourceText`, `passage`…) accept inline `**bold**` and `*italic*` (display only).

Any question can also show atom/ion drawings above its answers with `atomDiagrams: {z, electrons, label?}[]` (nucleus "Z+" + one dot per electron).

Any question can show a **document image** (photo, poster, map) above its answers with `imageSrc` (path under `public/`), `imageAlt` (required) and `imageCaption?` — use it in quizzes too, especially for history-geo (`validate-resources` checks the file exists).

## Content Guidelines (DYS/ADHD)

**In fiches:**
- Short paragraphs — 2-3 sentences max before a visual break
- Prefer bullet points, tables, and callouts over prose
- Define all jargon; ELI8 style — never condescending
- Tone and language level: 12-16 year olds
- Start each fiche with a `<Glossaire>` of key terms when the chapter has specific vocabulary
- **Illustrate with real photos and documents when they teach something.** Pictures are expected when the subject has a real thing to show: history-geo (photographs, posters, maps, paintings, archive documents — at least one per part of the chapter), sciences and technology (the organ, the object, the experiment, the place). They are optional for language fiches (grammar, conjugation, vocabulary, methods): there, tables, callouts and examples do the job. Never add a photo of the teacher's course sheet once its content is transcribed in the fiche — it repeats the fiche. Prefer authentic documents to drawings, and never present a generated image as an archive. Store them in `public/images/<subject>/<chapter>/` (resized, ≤ ~300 KB) and show them with `<Schema>`: an `alt` that describes what is seen, and a caption with nature, author, date and source/credit. The site is private (one family): copyrighted documents are acceptable when they are the right ones (e.g. the photo of an official brevet subject), but credit them. Sources that work from the cloud session: Library of Congress (`loc.gov` JSON API), histoire-image.org; Wikimedia Commons often rate-limits. In an exercise, the caption gives the document's title only — never the answer.
- **Flashcards — mandatory** in every fiche with vocabulary, dates, people, formulas or irregular forms: a `<Flashcards>` deck near the end (10–20 cards; split into several decks by theme). Recto = the word/date/person, verso = the teacher's definition (bold the key words), and an example in `exemple="…"` (or `precision="…"` for dates/people), shown under the definition.
- **Training with hidden corrections**: for document analysis or written answers, use `<QuestionOuverte>` (corrigé = expected answer, proof from the document, notion of the course, frequent mistake). Indicative scale only — never attribute a barème to the teacher without a source.
- **Always provide a French translation** for any non-French word, phrase, or sentence — inline (e.g. *hablar* → *parler*), in examples (e.g. *Mañana iré al colegio.* → Demain j'irai au collège.), or in a table column. For verbs, translate the **infinitive only** (not each conjugated form).

**Design (applied globally — don't override in MDX):**
- Background `#FFF8F0`, text `#2D2D2D` — never pure white/black
- Font: Lexend / Atkinson Hyperlegible
- No extra letter/word spacing by default (students can add some in Réglages); fiches are full-width on phones (the card frame starts at `sm`)

## Atlas (world map module)

`/atlas` — learn and test the 197 countries (UN + Vatican, Palestine, Kosovo, Taiwan) by continent, then on the whole world.

- Country list, French names, accepted spellings and zones: `src/data/atlas/countries.ts`
- Maps are pre-projected SVG paths in `public/atlas/*.json`, generated from Natural Earth (`world-atlas`) by `npm run build-atlas` — rerun after changing countries or projections
- UI: `src/components/atlas/` (`AtlasMap` = pan/pinch-zoom SVG map); progress & weighting: `src/lib/atlas/progress.ts`; typo-tolerant answers: `src/lib/atlas/answer.ts`

## Commands

```bash
npm run dev                  # Dev server (http://localhost:3000)
npm run validate-resources   # Validate all resources — run before committing
npm run build                # Static build → out/ (runs validate-resources first)
npm run lint                 # ESLint
npm test                     # Unit tests (src/**/*.test.ts)
npm run build-atlas          # Regenerate Atlas maps (public/atlas/)
npm run check-diagrams       # Check fiche diagrams at 320→1280 px (after build) — see skill diagram-review
npm run check-tables         # How fiche tables behave at 360/390 px (after build); --strict fails if a page scrolls sideways
```

## Gotchas

**Never import `@/data/resources` in a `"use client"` file:** it holds every quiz of the site and would be sent to the browser. Read it in the page (server) and pass only what is shown as props.

**Public asset paths:** `next/image` and `next/link` handle `basePath` automatically. For raw `<img>`, `<video>`, CSS backgrounds — use `assetPath()`:

```ts
import { assetPath } from '@/lib/asset-path';
// <img src={assetPath('/images/foo.jpg')} />
```

Without this, assets break in production (GitHub Pages serves under `/teacher-loulou`).

**`NEXT_PUBLIC_BASE_PATH`:** In CI/prod: `/teacher-loulou`. Locally: unset. To test prod behavior:

```bash
NEXT_PUBLIC_BASE_PATH=/teacher-loulou npm run build
```

## Conventions

- Code and comments in English; UI and content in French
- React components: PascalCase; files: kebab-case
- Slug pattern: `<subject>-<topic>-fiche` / `<subject>-<topic>-quiz`
- Always mobile-first; verify DYS/ADHD constraints for every new component
- Use existing components from `src/components/` before creating new ones