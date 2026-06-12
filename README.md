# D827 Flashcards

Interactive flashcards for WGU **D827 Fundamentals of Information Security**, built with React + Vite + Tailwind CSS.

100 cards covering CIA, risk, threats, controls, IAM, cryptography, network security, governance, operations, and laws — each card includes a reasoning panel ("Why this matters") explaining the concept behind the definition.

## Features

- **Flip mode** — classic flashcards with reasoning panel and memory hook
- **Quiz mode** — multiple choice with same-tag distractors, score tracking, justifications and memory hooks on right and wrong answers
- **Spaced repetition** — Leitner 5-box system; missed cards return sooner, mastered cards return less often
- **Tag filters** — focus on specific topics (Laws, IAM, Crypto, etc.)
- **Persistent progress** — quiz score, Leitner boxes, and filter selections persist via `localStorage`

Each card carries three layers of content:

1. **Answer** — the textbook definition
2. **Why this matters** — the reasoning behind it, so reworded exam questions don't trip you up
3. **Memory hook** — a vivid mnemonic (acronym, image, story, or analogy) that anchors the abstract concept to something concrete. Hooks are the fastest way to make material *sticky*.

## How to use this deck effectively

Flashcards fail when you treat them as a checklist. They work when you treat them as a feedback loop: see card → predict answer → check → adjust your study. The 100 cards aren't the goal — internalizing the concepts behind them is. You should be able to *explain* each answer to someone else, not just recognize it.

### Phase-based study plan (1-2 weeks)

**Phase 1 — Familiarization (Day 1, ~30 min)**
Open Flip mode with no filters. Tap through all 100 cards once. Don't grade yourself, don't memorize — just read the question, the answer, and the "Why this matters" panel. You're building a mental map of what's in scope.

**Phase 2 — Baseline assessment (Day 2)**
Take the WGU pre-assessment cold. The percentages it reports per category become your tag filters in this app — those are your weak areas.

**Phase 3 — Targeted drilling (Days 3-6, 20-30 min/day)**
Switch to Spaced (Leitner) mode with no filters. The 5-box system focuses you on weak cards automatically: anything you miss drops back to Box 1 and reappears soon. Be honest with the Got it / Missed it buttons — lying to yourself just delays exposure to cards you don't know. Use tag filters when you want focused 30-min sessions on a specific domain.

**Phase 4 — Validation (Days 6-7)**
Switch to Quiz mode. The same-tag distractors are deliberately tricky — they force you to pick the precisely correct answer, not just the vaguely related one. Aim for 85%+ across the full deck before scheduling the OA.

### Tactical tips per mode

**Flip mode** — Best for first exposure and end-of-day review. Read the question, *say the answer out loud before flipping*, then check. Production (speaking) builds stronger recall than recognition. Always read the "Why" panel.

**Quiz mode** — Your readiness check. Wrong answers are more informative than right ones — when you miss one, read the "Why this matters" panel carefully and ask which distractor you picked and why it was plausible. That's where your mental model has a gap.

**Spaced mode** — Your daily driver. The temptation is to mark "Got it" too generously because it feels good. Don't. The Leitner system only works if your honest signal feeds it. If you hesitated more than 2 seconds, mark it Missed.

### How to use the memory hooks

The hook isn't a replacement for the definition — it's a *retrieval handle* that helps you find the definition when you need it. The brain remembers vivid, concrete, weird, or personally-connected information much better than abstract terms. Each hook on every card uses one of four patterns:

- **Acronym** — for ordered lists (e.g., PICERL for incident response phases)
- **Visual** — for technical mechanisms (e.g., asymmetric encryption = public mailbox slot + private mailbox key)
- **Story / distinction** — for confusable pairs (e.g., virus needs a host like flu needs a person; worms crawl on their own)
- **Personal connection** — for content tied to your real-world experience (e.g., HIPAA = every nursing shift you've ever worked)

How to study with them:

1. **Read the hook out loud, then close your eyes and picture it** for 3-5 seconds. The vividness is what makes it stick — skimming silently is half as effective.
2. **When recalling later, retrieve the hook first.** "What is asymmetric encryption?" → mental image of the mailbox → definition follows. The hook is the doorway to the answer, not the answer itself.
3. **Make your own hook if mine doesn't click for you.** A hook only works if it's vivid *to you* — a personal connection (something from your job, family, or a movie you love) always beats a generic one. Hooks are also a learnable skill; making your own builds the muscle.
4. **On the exam, when stuck on a question, retrieve the hook before the answer.** If you remember "DAC = Google Drive, D for Discretion of the data owner," the definition flows from there.

### Study by concept ladders, not card numbers

The cards work best in conceptual clusters:

- **The CIA ladder** — Cards 1-4 (the triad), then 70-79 (crypto serves confidentiality + integrity), then 80-85 (network controls), then 90-91 (BCP/DR serve availability). Every control on the exam maps to one or more CIA legs.
- **The control ladder** — Cards 36-43 cover the control taxonomy (admin/tech/physical × preventive/detective/corrective/deterrent/compensating). Then for every threat (18-35), name a preventive, detective, and corrective control.
- **The access ladder** — Cards 56-69 cover IAM in order: identity proofing → authentication → MFA → authorization → access models (RBAC/DAC/MAC) → ACLs → SSO → accounting. Memorize the *sequence* and you won't confuse authentication with authorization.
- **The governance ladder** — Cards 52-55 (policy → standard → procedure → guideline), 14-15 (due care vs due diligence), 45-47 (separation of duties, rotation, mandatory vacation), 92-95 (specific laws). All governance-tagged; drill together if the pre-assessment flags this domain.

### What to avoid

- **Don't memorize exact card wording.** The OA rewords definitions — if you only know the literal text, paraphrased versions trip you up. The "Why this matters" panels give you the reasoning, which transfers across wordings.
- **Don't grind in one sitting.** 20-30 min daily beats a 4-hour cram. Spacing is what moves knowledge into long-term memory, and the Leitner box does this for you automatically.
- **Don't skip the laws** (cards 92-95). Small set, disproportionately represented on the OA. Filter to the Laws tag for a 5-min drill at the end of each session.

## Local development

Requires Node 18+.

```bash
npm install
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`).

## Production build

```bash
npm run build
```

Outputs to `dist/`. To preview the production build locally:

```bash
npm run preview
```

## Deploy to Netlify

This repo includes a `netlify.toml` that configures the build automatically:

1. Push the repo to GitHub
2. In Netlify: **Add new site → Import an existing project → GitHub → select this repo**
3. Netlify reads `netlify.toml` and uses `npm run build` + `dist` as the publish folder
4. Click **Deploy site**

The `netlify.toml` also adds an SPA redirect rule so deep links don't 404.

## Project structure

```
.
├── index.html              # HTML entry point
├── netlify.toml            # Netlify build config (command, publish dir, redirects)
├── package.json            # Dependencies and scripts
├── postcss.config.js       # PostCSS + Tailwind processing
├── tailwind.config.js      # Tailwind content paths
├── vite.config.js          # Vite + React plugin
├── public/
│   └── favicon.svg         # App favicon
└── src/
    ├── App.jsx             # Main app component (all 100 cards, all three modes)
    ├── index.css           # Tailwind directives
    └── main.jsx            # React mount point
```

## Notes on storage

Progress is stored in the browser via `localStorage` under three keys:

- `d827_leitner_boxes` — `{ cardId: boxNumber }` map for spaced repetition
- `d827_quiz_score` — `{ correct, total }` running quiz score
- `d827_active_tags` — array of currently active tag filters

Storage is per-domain and per-browser. Switching devices or clearing browser data resets progress. There's a reset button in each mode if you want to start fresh on purpose.
