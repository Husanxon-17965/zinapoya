# Zinapoya: CEFR Multilevel Speaking, design and build spec

This file is for Claude Code in the Zinapoya WebStorm project. It describes the redesigned **CEFR → Speaking** section exactly as drawn in the design canvas "Zinapoya Speaking full design":
https://claude.ai/artifact/388fpevHdc6BvLwew3Fg3i

Live site: https://zinapoya.vercel.app. The CEFR homepage is dark teal with concentric rings and a teal button, and Speaking must look like part of it.

**Rule zero: keep it simple.** Each screen has one main action. Show no more than one primary (teal) button per view. Use plain, friendly English for a B1 learner. When unsure, leave it out.

---

## 1. Design tokens

### 1.1 Colours (dark is the default)

| Token | Dark | Light | Use |
|---|---|---|---|
| bg | #061A1B | #F3F8F7 | page background |
| bg2 | #082224 | #EAF3F1 | side menu background |
| panel | #0C2C2E | #FFFFFF | cards |
| panel2 | #103537 | #F1F7F6 | inner boxes, inputs |
| line | #1A4244 | #D6E5E2 | borders, dividers |
| text | #EAF6F4 | #0B1F1E | main text |
| soft | #C4DAD7 | #23403E | secondary text |
| muted | #93B3B0 | #4F6664 | hints, labels |
| accent | #2DD4BF | #14B8A6 | progress, selected |
| accentText | #5EEAD4 | #0F766E | teal text |
| accentSoft | rgba(45,212,191,.12) | rgba(20,184,166,.10) | selected background |
| btn / btnInk | #2DD4BF / #03231F | same | primary button |
| coral | #FF9F90 | #C2412D | Speaking, Part 1 |
| amber | #FFC928 | #9A6200 | Part 2, warnings, stars |
| violet | #B9B0FF | #5B4BD6 | Writing, Words steps |
| blue | #7CC3EA | #1F6FA8 | Listening |
| blueBtn | #2F6BDF | same | "Ask the coach" button only |
| red | #FF8A80 | #C0392B | errors |
| track | #1A4244 | #DCE8E6 | empty progress |

**Level colours** (staircase, chips): A1 #F2544A · A2 #FF8A2E · B1 #FFC928 · B2 #18B888 · C1 #3B8CF0 · C2 #7B6BE6.

**Section colours** (top bar dots): Speaking #FF8A78 · Writing #8B7CF6 · Reading #D4A843 · Listening #4AA3D8.

**Exam part colours**: Part 1 coral · Part 2 amber · Part 3 teal.

**Step-type colours**: see section 4.2.

### 1.2 Type
- Headings: **Manrope 800** (page title 34–38px, letter-spacing -0.03em; card title 18–22px).
- Body: **Inter** 400/500/600/700, 13–16px, line-height 1.5.
- Small caps labels: Inter 700, 12px, letter-spacing .08–.1em, UPPERCASE.

### 1.3 Shape and spacing
- Radius: cards 20–28px, buttons 14–17px, chips 7–10px, avatars 50%.
- Primary button height 48–56px. Touch targets are 44px or more.
- Page padding is 28–40px on laptop and 16px on phone. Card gaps are 12–20px.
- Shadow (light mode only on cards): `0 10px 30px rgba(11,31,30,.08)`.
- Theme switch: the moon button in the top bar. Save the choice in `localStorage` (try/catch) and default to dark.

---

## 2. Layout and navigation

### 2.1 Laptop (≥ 1024px)
```
┌──────────────────────────── TopBar 64px ─────────────────────────────┐
│ logo · [CEFR ▾] | Speaking · Writing · Reading SOON · Listening SOON │
│                                   🔥4 · 🔔2 · EN · ☾ · avatar        │
├──────────────┬───────────────────────────────────────────────────────┤
│ SideNav 232px│ Main (max ~1128px of content, padding 28–40px)        │
│ (≈20%)       │ (≈80%)                                                │
└──────────────┴───────────────────────────────────────────────────────┘
```
- **TopBar** (component `TopBar`):
  - The 4 exam sections are **always visible and in the same order**. Reading and Listening are greyed, with a "SOON" tag.
  - Active section: coral pill.
  - On the right: streak 🔥, notification bell with a red count (opens Reminders, S20), language EN, theme toggle, avatar.
- **SideNav** (component `SideNav`): shows only what belongs to the Speaking section.
  1. Home
  2. My stair `9 / 24`
  3. Practice `138`
  4. Mock test `15 min`
  5. Words `5 today`
  6. Games `3 live`
  7. My results
  8. Leaderboard `6th`
  - Below the items: the **Ask the coach** button (blueBtn) and a level card ("B1 · 44/75 · 7 points to B2 · exam in 9 weeks").
  - It can collapse to icons (‹ button).

### 2.2 Phone (< 768px), 390px wide
- Top: logo row, then the 4 section tabs as a horizontally scrolling chip row.
- Bottom tab bar (5 items): **Home · Words · Games · Ranks · Me**. Practice, Mock test and My stair open from Home. Me = My results.
- The tab bar is hidden during a step (intro, answering, feedback). Those screens show a "← Home" link instead.

---

## 3. Screens (IDs match the canvas)

The canvas files are `project/<ID>.dc.html`. Light versions are `LS…`, phone versions are `P…` / `PL…`.

| ID | Name | Route (suggested) | One main action |
|---|---|---|---|
| S01 | First visit | `/cefr/speaking` (no level yet) | "Find my level" |
| S02 | Level check (5 short steps) | `/cefr/speaking/check` | Next |
| S03 | Your level and plan | `/cefr/speaking/check/result` | "Start my stair" |
| S04 | Home (staircase) | `/cefr/speaking` | "Start step" |
| S18 | My stair: 24 steps | `/cefr/speaking/stair` | Start the selected step |
| S05 | Step intro (exam questions) | `/cefr/speaking/step/:id` | "I'm ready" |
| S06 | Answering (timer) | `/cefr/speaking/step/:id/q/:n` | Stop / Next |
| S07 | Feedback under the answer | `/cefr/speaking/step/:id/feedback` | Next question |
| S08 | Step passed | `/cefr/speaking/step/:id/passed` | "Next step" |
| S19 | Step not passed: help | `/cefr/speaking/step/:id/help` | "<fix>, then try again" |
| S09 | Practice (question bank) | `/cefr/speaking/practice` | Pick a question |
| S10 | Part 1.2 (two pictures) | `/cefr/speaking/practice/p12/:id` | Speak |
| S11 | Part 2 (topic card and notes) | `/cefr/speaking/practice/p2/:id` | Speak |
| S12 | Part 3 (for / against) | `/cefr/speaking/practice/p3/:id` | Choose a side |
| S13 | Mock test | `/cefr/speaking/mock` | Start |
| S14 | Words: shelves | `/cefr/speaking/words` | "Continue · 3 left" |
| S14b | Words: one card at a time | `/cefr/speaking/words/:shelf` | "I know it" / "Still learning" |
| S15 | Games | `/cefr/speaking/games` | Play |
| S16 | My results | `/cefr/speaking/results` | Fix a weak spot |
| S17 | Ask the coach (chat) | `/cefr/speaking/coach` (drawer or page) | Send |
| S20 | Reminders | `/cefr/speaking/reminders` (also from 🔔) | Toggle and save |
| S21 | Leaderboard | `/cefr/speaking/leaderboard` | "Do my next step" |
| Main | How Speaking works | docs only | — |

### 3.1 Screen details

**S01 First visit**
- Hero staircase image (section 8), the title "Speak better, one step at a time", and one teal button: **Find my level** (about 2 minutes).
- No side menu items are active yet. No sign-up is needed to try: the user types a name and goes (idea taken from NEXT LVL).

**S02 Level check**, an interactive stepper of 5 short steps, one question per view:
1. Target level (B1 / B2 / C1)
2. Exam date
3. Minutes a day (5 / 10 / 20)
4. "How do you feel speaking?" (4 faces)
5. Two short spoken answers (30 s each)

A progress bar sits on top. Back and Next buttons.

**S03 Result**
- AI estimate: **B1 · 44/75**, goal B2, exam in 9 weeks, 10 min a day.
- Shows the plan (24 steps on the B1→B2 stair, about 7 steps a week) and a "Start my stair" button.

**S04 Home**
- Left: the big staircase image with level chips placed on each riser, plus "You · 44/75" and "Goal B2" tags.
- Right: the **Next step** card:
  - Label `NEXT STEP · 9 OF 24 · LEARN WORDS`, title, one-line description, and a 24-segment progress bar.
  - The **Start step** button.
  - Under it: "Then: exam questions, a game, listen and repeat… **See all 24 steps**" (links to S18).
- Below: three small route cards (Part 1 / 2 / 3 practice progress) and an extras row (mock test, today's words, a live game).

**S18 My stair**
- Header: `B1 → B2`, "Your stair: 24 steps to B2", and two stat boxes (Passed 8/24, Stars 19/72).
- Three **blocks of 8 steps**:
  1. Block 1 · Daily life (Part 1.1 and 1.2)
  2. Block 2 · Stories and places (Part 2)
  3. Block 3 · Opinions (Part 3)
- Each step is a tile whose height grows left to right, so the row looks like stairs. Each tile shows the type icon, the number and its stars (or NEXT).
- Tile states:
  - done = filled with the type colour
  - now = outlined with the type colour and a soft glow
  - locked = panel2 and muted
- Block label: "Done ✓", "You are here" or "Opens after block N".
- A legend of the 8 step types is shown under the blocks.
- Right panel: the selected step's type, title, minutes, part, status, **What you do**, **To pass this step** (checklist), the stars rule, **Not passed?** help text, and a CTA (or "Opens after step N" when locked).

**S05 → S06 → S07 → S08**: the exam-questions step.
- **S05 intro:**
  - What the examiner wants: 1 answer first · 2 add a reason · 3 add an example.
  - The 3–6 words to use.
  - Exam mode (real timer, no hints) or Practice mode (hints).
  - Mic check.
- **S06:** big timer ring (prepare → speak), live waveform, Stop button.
- **S07:**
  - Score ring and transcript with mistakes underlined.
  - **AI feedback opens inline, right under the answer** (not in a separate page): what was good, the 2 biggest fixes with the corrected sentence, a better version at the next level, and words to save (★).
  - A follow-up box: "Ask about this answer…".
  - Side panel with the 3-question progress.
- **S08:** confetti (CSS keyframes only), stars and XP earned, the next step's card, and a "Next step" button.

**S19 Step not passed**, a friendly page that never says "failed":
- Score ring (34, "need 38"), "NOT PASSED YET", "So close. 4 points to go."
- A row of requirement cards with ✓ / ✕ and what the user actually got.
- **Pick a quick fix** (radio cards; the coach marks one "Best for you"):
  1. Listen to a model answer (1 min)
  2. Drill your biggest slip (2 min)
  3. Review the step's words (2 min)
- Primary button "<fix>, then try again". Secondary button "Try again now, no fix".
- Rules shown on the page: retries are unlimited; a retry uses new questions on the same topic with hints on; passing on a retry = ★.
- After 3 hard tries in a row, the coach adds a short warm-up step before it.

**S14 Words**, simplified: no tabs, no busy lists.
- Title, one line, then a big **Today's 5 words** card (daily vocabulary; 5 progress dots; "Continue · 3 left").
- A grid of 8 shelves. Each shelf shows an icon, name, one line and a progress bar:

| Shelf | One line | Size |
|---|---|---|
| Topic words | Travel, work, technology… 14 topics | 280 |
| Most tested (tag "Exam") | The 350 words examiners hear most | 350 |
| Phrasal verbs | look forward to, put off, come up with | 90 |
| Idioms | Short, natural, safe to use | 60 |
| Structures | Patterns that lift your score | 30 |
| Linking words | however, whereas, as a result | 40 |
| Collocations | make a decision, heavy traffic | 80 |
| Saved | Words you starred in feedback | user's |

**S14b One shelf**
- Back arrow, the shelf name, "3 of 5", and a 5-segment bar.
- One big card showing:
  - kind chip and the exam part it is good for
  - the word (44px) with a listen button
  - a simple meaning and an example sentence
  - a tip (pronunciation or grammar)
  - the **Say it in your own sentence** mic button
- Two buttons: **Still learning** / **I know it**.
- Spaced repetition: a "Still learning" word comes back tomorrow and again in 3 days.

**S15 Games**
- A featured live game (Penalty Shootout: answer in a full sentence to shoot) and 6 game cards built on real moments (City Drive, Market Day, Harbour Race, Debate Tug of War, Job Interview, Airport).
- Each game can be played vs a bot or with friends or class (NEXT LVL idea). Each runs in under 2 minutes.

**S16 My results**
- Current level and score with a progress bar.
- "Going well" line and the latest answers with scores.
- **Your weak question types** with a "Fix" link to a targeted step (NEXT LVL idea).

**S17 Coach**: chat with quick chips ("Why did I get 36?", "Give me a Part 2 plan"). It answers at the user's level.

**S20 Reminders**
- An in-app banner example on top: "Your 4-day streak ends at midnight · Do step 9".
- Settings:
  - daily reminder switch
  - time chips: 08:00, 13:00, 19:00, 21:00, Smart time
  - channels: Phone push, Telegram bot, Email
  - quiet hours (22:30–08:00)
  - streak rescue on/off
  - leaderboard news on/off
  - exam countdown on/off
- A lock-screen preview with example notifications.

**S21 Leaderboard**
- Tabs: **League · Friends · My class**. A list of rows: rank (🥇🥈🥉 for the top 3), avatar initials, name, level chip, weekly XP.
- The user's row is highlighted. A "PROMOTION ZONE ABOVE" divider sits after rank 5.
- Right side:
  - "You this week: 6th · 185 XP · 20 XP to move up. That is 2 steps." with a "Do my next step" button
  - **How to earn XP**
  - **Join your class** (6-letter code; NEXT LVL teacher idea)

---

## 4. The stair and step model (core logic)

### 4.1 Words
- **Staircase**: A1 → C2, shown on Home.
- **Stair**: moving up one level (for example B1 → B2) = **24 steps** (allowed 20–30). It has 3 blocks of 8, one block per exam part focus.
- **Step**: a 2–6 minute activity of one **type**. Types rotate so practice never feels the same.

### 4.2 Step types and pass rules

| key | Name | Colour | Minutes | What you do | Pass rule |
|---|---|---|---|---|---|
| `words` | Learn words | #B9B0FF | 4 | 6 topic words: hear, see, say | Quiz ≥ 5/6 **and** each word said with ≥ 75% pronunciation match |
| `speak` | Exam questions | #FF9F90 | 4 | 3 real exam questions, real timer, AI feedback | Average ≥ level pass score (B1 = 38/75) **and** uses ≥ 2 of the block's new words |
| `game` | Game | #5EEAD4 | 2 | Real-moment game on the block topic | Reach the game target (for example 3 goals of 5); answers must be full sentences |
| `listen` | Listen and repeat | #7CC3EA | 3 | Shadow 5 natural sentences | ≥ 4/5 sentences at ≥ 75% match |
| `structure` | Structure | #FFC928 | 3 | One scoring pattern (for example "whereas") | Build 3 sentences; AI marks ≥ 2 correct |
| `fix` | Fix my mistakes | #FF8A80 | 2 | The user's own past mistakes come back | Correct ≥ 4/5 out loud |
| `check` | Checkpoint | #F7B538 | 6 | Mini mixed test of the block | Overall ≥ level pass score and no part < 30 |
| `final` | Stair test | #18B888 | 15 | Full mock test (step 24) | Score ≥ next level minimum (B2 = 51) → level up |

**Block order** (8 steps): `words, speak, game, listen, structure, speak, fix, check`. In block 3, step 8 is `final` instead of `check`.

### 4.3 Scores and levels (out of 75)

| Level | Range | Step pass score |
|---|---|---|
| A2 | below 38 | 30 |
| B1 | 38–50 | 38 |
| B2 | 51–64 | 51 |
| C1 | 65–75 | 65 |

- Difficulty goes up a little every 4 passed steps.
- A mock test every 2 weeks moves the "You" marker.

### 4.4 Stars and retries
- ★★★ = passed with no hints · ★★ = passed with hints · ★ = passed on a guided retry.
- Fail → S19 with: the requirement results, 3 quick fixes (the coach pre-selects the best one by the biggest gap), and a retry.
- Retries are unlimited. A retry uses a new question set on the same topic with hints on.
- After 3 failed tries on the same step: insert a warm-up step (an easier version of the same type) right before it.
- Steps unlock in order. The next step opens immediately after a pass.

### 4.5 XP and leaderboard

| Action | XP |
|---|---|
| Pass a step | +10 |
| Pass with ★★★ | +5 extra |
| Win a game | +5 |
| Daily streak day | +5 |
| Mock test | +30 |

- Weekly boards reset on Monday 00:00 (Asia/Tashkent).
- **League**: groups of about 30 similar users; top 5 move up a league, bottom 5 move down. League names are colour-based (Teal, Amber, Coral…).
- **Friends**: the people the user follows or invites.
- **Class**: joined with a 6-letter teacher code. The teacher sees the class on one screen and can set steps as homework or start a "class battle".

### 4.6 Notifications
- **Daily reminder** at the chosen time, **only if the user has not passed or attempted a step today**.
- **Streak rescue**: a second nudge 2 hours before midnight if the streak is at risk.
- At most **2 per day**. Never during quiet hours.
- After 3 ignored days, switch to **1 calm message per week** until the user comes back.
- Other types (weekly at most): a friend passed you; exam countdown (Mondays); a new stair test is ready.
- Channels: Web Push (service worker), Telegram bot (the user links their account by `/start <token>`), Email (optional).
- In-app banner after 18:00 on days with no step.
- Copy style: short, friendly, always with the time needed ("Step 9 is waiting · 4 min").

---

## 5. Suggested data model (TypeScript)

```ts
type Level = 'A1'|'A2'|'B1'|'B2'|'C1'|'C2';
type StepType = 'words'|'speak'|'game'|'listen'|'structure'|'fix'|'check'|'final';
type StepState = 'locked'|'now'|'done';

interface UserSpeaking {
  userId: string; name: string;
  level: Level; score: number;            // 0..75, e.g. 44
  goal: Level; examDate?: string;          // ISO date
  minutesPerDay: 5|10|20;
  streak: number; lastPracticeDate?: string;
  xpWeek: number; leagueId?: string; classCode?: string;
}

interface Stair { id: string; from: Level; to: Level; blocks: Block[]; }
interface Block { id: string; title: string; partFocus: string; steps: Step[]; }   // 8 steps
interface Step {
  id: string; n: number; type: StepType; title: string;
  part?: '1.1'|'1.2'|'2'|'3'|'all'; minutes: number;
  requirements: Requirement[];
  state: StepState; stars: 0|1|2|3; tries: number;
}
interface Requirement { kind: 'quizCorrect'|'avgScore'|'useWords'|'gameTarget'|'matchPct'|'aiCorrect'|'partMin';
  target: number; label: string; }
interface Attempt { stepId: string; at: string; results: { req: Requirement; got: number; ok: boolean }[];
  passed: boolean; hintsUsed: boolean; }

interface WordItem { id: string; shelf: 'topic'|'mostTested'|'phrasal'|'idiom'|'structure'|'linking'|'collocation';
  text: string; meaning: string; example: string; tip?: string; level: Level; parts: string[];
  status: 'new'|'learning'|'known'; dueAt?: string; saved?: boolean; }

interface ReminderSettings { enabled: boolean; time: string | 'smart'; channels: ('push'|'telegram'|'email')[];
  quietFrom: string; quietTo: string; streakRescue: boolean; leaderboardNews: boolean; examCountdown: boolean; }
```

Pass check (pseudo):
```ts
const passed = attempt.results.every(r => r.ok);
const stars = !passed ? 0 : attempt.hintsUsed ? (step.tries > 1 ? 1 : 2) : 3;
```

---

## 6. Components to build

`TopBar`, `SideNav`, `PhoneTabBar`, `LevelChip`, `StairHero` (image plus positioned chips), `NextStepCard`, `StepTile`, `StepDetailPanel`, `RequirementCard`, `QuickFixOption`, `ScoreRing`, `TimerRing`, `Waveform`, `FeedbackBlock` (inline AI feedback), `WordCard`, `ShelfTile`, `LeaderRow`, `NotificationCard`, `Toggle`, `ChipGroup`, `PrimaryButton`, `SecondaryButton`, `CoachButton`.

Every component takes the theme from CSS variables (`--bg`, `--panel`, … from section 1.1) and switches with `[data-theme="light"]`.

---

## 7. Hero staircase image

- File: `stair-hero.png` (sent with this spec). It is 1019 × 491, transparent background, with a 3D rainbow staircase and a soft shadow.
- Always keep `aspect-ratio: 1019 / 491` and `object-fit: contain`.
- Level chip positions (percent of the image box; anchor `translate(-15%, -50%)`):

| Level | x% | y% |
|---|---|---|
| A1 | 8.85 | 78 |
| A2 | 17.31 | 64.15 |
| B1 | 26.09 | 49.29 |
| B2 | 33.82 | 36.86 |
| C1 | 40.89 | 28.11 |
| C2 | 45.8 | 16.29 |

- "You · 44/75" tag at (33%, 26%) and "Goal B2" tag at (33%, 8%), both with `translate(-100%, -50%)`.
- Behind the hero card: concentric rings, `repeating-radial-gradient(circle, rgba(45,212,191,.07) 0 1px, transparent 1px 44px)`, to match the CEFR homepage.

---

## 8. Light mode
Same layout. Swap the tokens (section 1.1). Cards get the light shadow. Level chips keep their colours. The coach button stays blue.

## 9. Performance and motion
- Low data use: SVG icons inline, one hero PNG (lazy load except on Home), no video.
- Animations: CSS only (confetti on S08, step tile glow, ring fill), short (≤ 600ms), and off with `prefers-reduced-motion`.

## 10. Accessibility
- All icon buttons have `aria-label`. Tabs use `role="tablist"`/`tab`. Switches use `role="switch"` + `aria-checked`.
- Text contrast is at least 4.5:1 in both themes (note that amber on yellow tiles is not readable, so use dark ink on coloured tiles).
- Focus ring: 2px accent outline.

## 11. Build order (suggested)
1. Tokens, theme switch, TopBar, SideNav, phone tab bar.
2. S04 Home and S18 My stair with mock data (section 5).
3. The step runner: `words` (S14b UI) and `speak` (S05–S08).
4. S19 Help and the retry logic, stars and XP.
5. S14 Words shelves with spaced repetition.
6. S21 Leaderboard (weekly XP).
7. S20 Reminders, then Web Push and the Telegram bot.
8. Games, Mock test, Results, Coach.
