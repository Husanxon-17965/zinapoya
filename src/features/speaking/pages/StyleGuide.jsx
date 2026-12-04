// Speaking look: colour, type and shape cheat sheet (the guide's "01 Foundations" page).
// Only on the local dev server (/speaking/style): a check that every token looks right in dark and light.
import { setThemeChoice as setTheme } from '../../../shared/lib/theme.js';
import { useState } from 'react';
import SpIcon, { SP_ICONS } from '../ui/Icon.jsx';
import { Button, Chip, IconButton, LevelTag, PartTag, StatPill } from '../ui/controls.jsx';
import Prisms from '../ui/Prisms.jsx';
import ExamBar from '../ui/ExamBar.jsx';
import { AudioPlayer, MicOrb, PrepBar, Waveform } from '../ui/voice.jsx';
import { CriteriaBar, LevelScale, ScoreRing, TimerRing } from '../ui/score.jsx';
import MarkedText from '../ui/MarkedText.jsx';
import { AIStrip, ChatAnswerCard, ChatBubble, ChatComposer } from '../ui/ai.jsx';
import { toScore75 } from '../lib/scale.js';
import './styleGuide.css';

// A short made-up beep so the audio player has something real to play.
function demoAudio() {
  const rate = 8000, secs = 4, n = rate * secs;
  const buf = new ArrayBuffer(44 + n * 2);
  const v = new DataView(buf);
  const w = (o, str) => [...str].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true);
  v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true);
  v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) v.setInt16(44 + i * 2, Math.sin(i / 6) * 3000 * Math.abs(Math.sin(i / 2400)), true);
  return URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
}

const MARKED = [
  { filler: 'Umm' }, ', well, I think social media ', { wrong: 'make', right: 'makes' },
  ' people closer in some ways. ', { good: 'On the one hand', }, ', it helps us keep in touch with friends who live abroad. ',
  { filler: 'Like' }, ', I talk to my cousin in Korea every week, and it has become ', { good: 'a big part of our lives' }, '.',
];

const GROUPS = [
  ['Base', ['bg-page', 'bg-card', 'bg-inner', 'bg-soft', 'line', 'line-strong', 'text', 'text-2', 'muted', 'faint']],
  ['CEFR green (main)', ['green', 'green-600', 'green-text', 'green-pale', 'green-tint', 'on-green']],
  ['Voice and thinking', ['coral', 'coral-text', 'amber', 'amber-text', 'rose', 'rose-text', 'peach', 'peach-text', 'on-color']],
  ['Exam parts', ['part-11', 'part-12', 'part-2', 'part-3']],
  ['Sections (top switcher only)', ['sec-speaking', 'sec-writing', 'sec-reading', 'sec-listening']],
];

const TYPE = [
  ['sp-display-xl sp-num', 'Display XL', '0:27'],
  ['sp-display-l', 'Display L', 'You’re speaking at B2'],
  ['sp-h1', 'Heading 1', 'Speaking practice'],
  ['sp-h2', 'Heading 2', 'What do you usually do at the weekend?'],
  ['sp-h3', 'Heading 3', 'Pick a topic'],
  ['sp-h4', 'Heading 4', 'Compare two pictures'],
  ['sp-body-l', 'Body L', 'Well, at the weekend I usually spend time with my family.'],
  ['sp-body', 'Body M', 'Search a question, or pick a part or topic below.'],
  ['sp-body-strong', 'Body M strong', 'Who in your family are you closest to, and why?'],
  ['sp-body-s', 'Body S', 'Answer 3 short questions about your life.'],
  ['sp-label', 'Label M', 'Full mock test'],
  ['sp-label-s', 'Label S', '47 words · 4 Dec'],
  ['sp-caption', 'Caption', 'Daily challenge'],
];

const PARTS = [
  ['11', '1.1', 'About you'],
  ['12', '1.2', 'Compare pictures'],
  ['2', '2', 'Tell a story'],
  ['3', '3', 'Argue a point'],
];

export default function StyleGuide() {
  const [chip, setChip] = useState('Travel');
  return (
    <div className="sp-page sg">
      <div className="sg__wrap">
        <header className="sg__head">
          <div>
            <p className="sp-caption">Speaking · foundations</p>
            <h1 className="sp-h1">Colours, type and shapes</h1>
            <p className="sp-body sg__muted">Every new Speaking screen is built only from these.</p>
          </div>
          <div className="sg__modes">
            <button type="button" className="sg-btn sg-btn--ghost" onClick={() => setTheme('dark')}>
              Dark
            </button>
            <button type="button" className="sg-btn sg-btn--ghost" onClick={() => setTheme('light')}>
              Light
            </button>
          </div>
        </header>

        {GROUPS.map(([title, names]) => (
          <section key={title} className="sg__section">
            <h2 className="sp-h4">{title}</h2>
            <div className="sg__swatches">
              {names.map((n) => (
                <div key={n} className="sg__swatch">
                  <span className="sg__chip" style={{ background: `var(--sp-${n})` }} />
                  <code>--sp-{n}</code>
                </div>
              ))}
            </div>
          </section>
        ))}

        <section className="sg__section">
          <h2 className="sp-h4">Type</h2>
          <div className="sg__type">
            {TYPE.map(([cls, name, sample]) => (
              <div key={name} className="sg__typerow">
                <span className="sp-label-s sg__muted">{name}</span>
                <span className={cls}>{sample}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="sg__section sg__exam">
          <h2 className="sp-h4">Exam bar (timed test screens)</h2>
          <ExamBar mode="recording" label="Exam mode · Recording" part={0} progress={0.66} onEnd={() => {}} />
          <ExamBar mode="prep" label="Get ready · Thinking time" part={1} progress={0.2} onEnd={() => {}} />
          <ExamBar mode="recording" label="Part 3 · Recording" part={3} progress={0.6} timer="1:12 / 2:00" />
        </section>

        <section className="sg__section">
          <h2 className="sp-h4">Icons</h2>
          <div className="sg__icons">
            {SP_ICONS.map((n) => (
              <div key={n} className="sg__icon">
                <SpIcon name={n} size={22} />
                <span>{n}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="sg__section">
          <h2 className="sp-h4">Buttons</h2>
          <div className="sg__row">
            <Button icon="mic">Full mock test</Button>
            <Button kind="secondary" icon="dice">
              Random question
            </Button>
            <Button kind="voice" icon="stop">
              Finish answer
            </Button>
            <Button kind="ghost" icon="arrow-right" iconSide="right">
              See all
            </Button>
            <Button disabled>Disabled</Button>
          </div>
          <div className="sg__row" style={{ marginTop: 14 }}>
            <Button size="l" icon="arrow-right" iconSide="right">
              I’m ready, start Part 1.1
            </Button>
            <Button size="l" kind="secondary">
              Next question
            </Button>
          </div>
          <div className="sg__row" style={{ marginTop: 14 }}>
            <IconButton icon="speaker" label="Play the question again" />
            <IconButton icon="filter" label="Filters" kind="outline" />
            <IconButton icon="play" label="Play" kind="voice" round size={44} />
            <IconButton icon="dice" label="Random question" kind="green" size={36} />
            <IconButton icon="more" label="More" size={36} />
          </div>
        </section>

        <section className="sg__section">
          <h2 className="sp-h4">Chips, tags and pills</h2>
          <div className="sg__row">
            {['Travel', 'Family', 'Education', 'Health'].map((c) => (
              <Chip key={c} selected={chip === c} onClick={() => setChip(c)}>
                {c}
              </Chip>
            ))}
          </div>
          <div className="sg__row" style={{ marginTop: 14 }}>
            <PartTag part="1.1" />
            <PartTag part="1.2" />
            <PartTag part="2" />
            <PartTag part="3" />
            <LevelTag level="B1" />
            <LevelTag level="B2" now />
            <LevelTag level="C1" />
          </div>
          <div className="sg__row" style={{ marginTop: 14 }}>
            <StatPill>68 words</StatPill>
            <StatPill>136 words / min</StatPill>
            <StatPill tone="coral">2 fillers</StatPill>
            <StatPill tone="rose">2 grammar fixes</StatPill>
            <StatPill tone="green">2 strong phrases</StatPill>
            <StatPill tone="amber" icon="flame">
              6
            </StatPill>
          </div>
        </section>

        <section className="sg__section sp-stage sg__stage">
          <Prisms set="hub" />
          <h2 className="sp-h4">Cards on the moving background</h2>
          <p className="sp-body-s sg__muted">Hover a card: it lifts, turns green and glows. The shapes behind drift slowly.</p>
          <div className="sg__parts">
            {PARTS.map(([k, n, name]) => (
              <a key={k} href="#parts" className="sp-card sp-card--link sg-part" style={{ '--pc': `var(--sp-part-${k})`, '--pt': `var(--sp-part-${k}-text)` }}>
                <span className="sp-num sg-part__n">{n}</span>
                <strong className="sp-body-strong">{name}</strong>
                <span className="sg-part__bar">
                  <span style={{ width: `${20 + Number(k.length) * 15}%` }} />
                </span>
              </a>
            ))}
          </div>
        </section>

        <VoiceAndScore />

        <section className="sg__section">
          <h2 className="sp-h4">Corners and glows</h2>
          <div className="sg__row">
            {['sm', 'btn', 'card', 'panel', 'pill'].map((r) => (
              <div key={r} className="sg__radius" style={{ borderRadius: `var(--sp-r-${r})` }}>
                {r}
              </div>
            ))}
            <div className="sg__glow" style={{ boxShadow: 'var(--sp-glow-hover)' }}>Card hover</div>
            <div className="sg__orb" aria-hidden="true" />
          </div>
        </section>
      </div>
    </div>
  );
}

function VoiceAndScore() {
  const [src] = useState(demoAudio);
  const [left, setLeft] = useState(18);
  return (
    <>
      <section className="sg__section">
        <h2 className="sp-h4">Voice</h2>
        <div className="sg__grid2">
          <div className="sp-card sg__pad">
            <p className="sp-label-s">Live wave (recording)</p>
            <Waveform variant="live" />
            <p className="sp-label-s">Played wave (40%)</p>
            <Waveform variant="played" progress={0.4} />
            <p className="sp-label-s">Audio player (plays a test sound)</p>
            <AudioPlayer src={src} duration={4} />
          </div>
          <div className="sp-card sg__pad sg__center">
            <MicOrb />
            <p className="sp-body-s">Mic orb — listening</p>
          </div>
        </div>
        <div className="sp-card sg__pad">
          <PrepBar left={left} total={30} onStart={() => setLeft(30)} />
          <div className="sg__row">
            <Button kind="secondary" onClick={() => setLeft((x) => Math.max(0, x - 5))}>−5 s</Button>
          </div>
        </div>
      </section>

      <section className="sg__section">
        <h2 className="sp-h4">Timers and scores</h2>
        <div className="sg__row sg__rings">
          <TimerRing left={27} total={30} />
          <TimerRing left={4} total={30} />
          <TimerRing left={42} total={60} mode="prep" />
          <ScoreRing value={toScore75(15.5)} />
        </div>
        <div className="sp-card sg__pad sg__grid2">
          <CriteriaBar label="Fluency" score={8} note="Smooth, with a few pauses." />
          <CriteriaBar label="Grammar" score={6.5} tone="rose" />
          <CriteriaBar label="Vocabulary" score={7} tone="amber" />
          <CriteriaBar label="Pronunciation" score={7.5} tone="coral" />
        </div>
        <div className="sp-card sg__pad">
          <p className="sp-label-s">Level scale — raw 15.5 → {toScore75(15.5)} / 75</p>
          <LevelScale score={toScore75(15.5)} />
        </div>
      </section>

      <section className="sg__section">
        <h2 className="sp-h4">Transcript and AI</h2>
        <div className="sp-card sg__pad">
          <MarkedText parts={MARKED} />
        </div>
        <AIStrip label="Ask AI about this answer" chips={['Why this score?', 'Show a better answer', 'Explain my mistakes']} />
        <div className="sp-card sg__pad sg__chat">
          <ChatBubble from="user">
            <ChatAnswerCard meta="Part 1.1 · Q2 · 0:30" question="What do you usually do at the weekend?" score={18} />
            <div style={{ marginTop: 8 }}>Why did I lose points on grammar?</div>
          </ChatBubble>
          <ChatBubble from="ai">You said “social media make people closer”. After a single thing we add -s: “social media <b>makes</b>”.</ChatBubble>
          <ChatBubble from="user" voice={{ seconds: 12 }} />
          <ChatBubble typing note="Checking your pronunciation…" />
          <ChatComposer chips={['Give me a tip', 'Practise again']} onSend={() => {}} onMic={() => {}} />
        </div>
      </section>
    </>
  );
}
