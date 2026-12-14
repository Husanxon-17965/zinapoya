// Debate Tug of War (spec S15 · Part 3): a real Part 3 statement (speaking/data/part3.js). Pick a side;
// 5 rounds, one argument each, 25 seconds. A reason ("because") pulls hard, an example pulls harder, a word
// or two slips. The bot answers with a real argument from the other side. Rules: lib/tug.js.
// A win gives +5 XP; a signed-in score is saved with the site's other game scores.
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useT } from "../../../../i18n/index.js";
import { useApp } from "../../../../app/state.jsx";
import {
  primeSpeech,
  speak,
  stopSpeaking,
  unlockAudio,
} from "../../../../shared/lib/speech.js";
import { sfx } from "../../../../shared/lib/sound.js";
import { pick } from "../../../../shared/lib/steps.js";
import { PART3 } from "../../../speaking/data/part3.js";
import {
  END,
  ROUNDS,
  SECONDS,
  botPull,
  moveFlag,
  pullOf,
  tugResult,
  tugTip,
} from "../../lib/tug.js";
import { update } from "../../lib/store.js";
import { useSpokenAnswer } from "../../lib/useSpokenAnswer.js";
import { ZS_PATHS } from "../../routes.js";
import StepGameEnd, { useGameStep } from "../../ui/StepGameEnd.jsx";
import SpokenAnswer from "../../ui/SpokenAnswer.jsx";
import ZIcon from "../../ui/Icon.jsx";
import "./tug.css";

const LINKS = [
  "because",
  "for example",
  "what is more",
  "on the other hand",
  "as a result",
  "in my opinion",
];

/** One puller: body leans back while pulling. */
function Puller({ x, colour, dir, lean }) {
  return (
    <g className="zs-tug__puller" style={{ "--lean": `${lean * dir}deg` }}>
      <circle cx={x} cy={96} r="9" fill="#F2C9A0" />
      <rect x={x - 9} y={106} width="18" height="30" rx="7" fill={colour} />
      <rect x={x - 8} y={134} width="7" height="24" rx="3" fill="#2B2238" />
      <rect x={x + 1} y={134} width="7" height="24" rx="3" fill="#2B2238" />
      <rect
        x={dir > 0 ? x : x - 16}
        y={116}
        width="16"
        height="6"
        rx="3"
        fill={colour}
      />
    </g>
  );
}

function Rope({ flag, pulling, you, them }) {
  const shift = (flag / END) * -110; // the flag moves to the winner's side (you are on the left)
  return (
    <svg viewBox="0 0 400 200" aria-hidden="true" className="zs-tug__svg">
      <defs>
        <linearGradient id="tug-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2A1E3A" />
          <stop offset="1" stopColor="#4A2E4A" />
        </linearGradient>
      </defs>
      <rect width="400" height="200" fill="url(#tug-sky)" />
      <circle cx="330" cy="40" r="18" fill="#FFC928" opacity=".8" />
      <rect y="158" width="400" height="42" fill="#3A2B2B" />
      <ellipse cx="200" cy="168" rx="44" ry="10" fill="#5A3A2A" />
      <line
        x1="200"
        y1="150"
        x2="200"
        y2="185"
        stroke="#F4F1EA"
        strokeWidth="2"
        strokeDasharray="4 4"
      />
      {/* end markers */}
      <rect x="44" y="150" width="6" height="24" fill={you} />
      <rect x="350" y="150" width="6" height="24" fill={them} />
      <g className="zs-tug__team" style={{ "--shift": `${shift}px` }}>
        <line
          x1="40"
          y1="122"
          x2="360"
          y2="122"
          stroke="#C9A27A"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path d="M194 122l6 22 6-22Z" fill="#E05A62" />
        {[78, 104, 130].map((x) => (
          <Puller
            key={x}
            x={x}
            colour={you}
            dir={-1}
            lean={pulling === "you" ? 16 : 6}
          />
        ))}
        {[270, 296, 322].map((x) => (
          <Puller
            key={x}
            x={x}
            colour={them}
            dir={1}
            lean={pulling === "bot" ? 16 : 6}
          />
        ))}
      </g>
    </svg>
  );
}

export default function TugOfWar() {
  const t = useT();
  const stepMode = useGameStep(); // opened as a stair step (?step=N)
  const { user: account, addGameScore } = useApp();
  const a = useSpokenAnswer();
  const [game, setGame] = useState(0);
  const topic = useMemo(() => pick(PART3), [game]);
  const [side, setSide] = useState(null); // 'for' | 'against'
  const [phase, setPhase] = useState("intro"); // intro | argue | pulled | end
  const [round, setRound] = useState(0);
  const [flag, setFlag] = useState(0);
  const [rounds, setRounds] = useState([]);
  const [left, setLeft] = useState(SECONDS);
  const [ideas, setIdeas] = useState(false);
  const [pulling, setPulling] = useState(null);
  const done = useRef(false);
  const saved = useRef(false);
  const flagRef = useRef(0);
  const mine = side === "against" ? topic.against : topic.for;
  const theirs = side === "against" ? topic.for : topic.against;
  const last = rounds[round];

  useEffect(() => () => stopSpeaking(), []);

  useEffect(() => {
    if (phase !== "argue") return undefined;
    // Answer time starts when the question has been read aloud (a.elapsed() is 0 until then).
    const timer = setInterval(() => {
      const rest = SECONDS - a.elapsed();
      if (rest <= 0) {
        clearInterval(timer);
        setLeft(0);
        pull();
      } else setLeft(rest);
    }, 100);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, round]);

  function argue(n, reading = null) {
    done.current = false;
    setRound(n);
    setLeft(SECONDS);
    setIdeas(false);
    setPulling(null);
    setPhase("argue");
    a.listenAfter(reading);
  }

  function start() {
    primeSpeech();
    unlockAudio();
    sfx("start");
    const reading = speak(
      `${topic.statement} Your side: ${side === "for" ? "for" : "against"}.`,
    );
    setFlag(0);
    flagRef.current = 0;
    setRounds([]);
    saved.current = false;
    argue(0, reading);
  }

  function pull() {
    if (done.current) return;
    done.current = true;
    stopSpeaking();
    const said = a.stop();
    const p = pullOf(said, topic.statement);
    const bot = botPull(Math.random());
    const botSays = theirs[round % theirs.length];
    const flagAfter = moveFlag(flagRef.current, p.pull, bot);
    flagRef.current = flagAfter;
    setRounds((list) => [
      ...list.slice(0, round),
      { said, ...p, bot, botSays, flag: flagAfter },
    ]);
    setPulling(p.pull >= bot ? "you" : "bot");
    setFlag(flagAfter);
    sfx(p.slip ? "wrong" : p.pull >= bot ? "correct" : "whoosh");
    setPhase("pulled");
  }

  function next() {
    const res = tugResult(flagRef.current, round + 1);
    if (!res) return argue(round + 1);
    setPhase("end");
    sfx(res === "win" ? "win" : res === "draw" ? "star" : "lose");
    if (!saved.current) {
      saved.current = true;
      if (res === "win")
        update((st) => ({
          ...st,
          user: { ...st.user, xpWeek: (st.user.xpWeek || 0) + 5 },
        }));
      const total = rounds.reduce((s, r) => s + r.pull, 0);
      if (account)
        addGameScore?.("tug", total, {
          result: res,
          flag: flagRef.current,
          rounds: rounds.length,
        });
    }
    return undefined;
  }

  const YOU = "#2DD4BF";
  const THEM = "#FF7A66";

  if (phase === "intro") {
    return (
      <div className="zs-page zs-tug">
        <Link to={ZS_PATHS.games} className="zs-help__back">
          <ZIcon name="chevron-left" size={14} stroke={2.4} />
          {t("Games")}
        </Link>
        <section className="zs-card zs-tug__intro">
          <div className="zs-tug__scene">
            <Rope flag={0} you={YOU} them={THEM} />
          </div>
          <div className="zs-tug__introtext">
            <span className="zs-label">{t("Part 3 · arguments")}</span>
            <h1>{t("Debate Tug of War")}</h1>
            <p className="zs-soft">
              {t(
                "One rope, two sides. Each strong reason pulls the rope your way. Pull the flag to your end, or be ahead after {n} rounds.",
                { n: ROUNDS },
              )}
            </p>
            <div className="zs-tug__statement">
              <span className="zs-label">{t("The statement")}</span>
              <b>“{topic.statement}”</b>
              <button
                type="button"
                className="zs-tug__other"
                onClick={() => setGame((g) => g + 1)}
              >
                {t("Another statement")}
              </button>
            </div>
            <div
              className="zs-tug__sides"
              role="radiogroup"
              aria-label={t("Your side")}
            >
              {[
                ["for", "For", topic.for],
                ["against", "Against", topic.against],
              ].map(([id, label, args]) => (
                <button
                  key={id}
                  type="button"
                  role="radio"
                  aria-checked={side === id}
                  className={`zs-tug__side is-${id}`}
                  onClick={() => setSide(id)}
                >
                  <b>{t(label)}</b>
                  <span className="zs-muted">{args[0]}</span>
                </button>
              ))}
            </div>
            <div className="zs-tug__go">
              <button
                type="button"
                className="zs-btn zs-btn--primary"
                onClick={start}
                disabled={!side}
              >
                <ZIcon name="play" size={16} />
                {side ? t("Start pulling") : t("Choose your side first")}
              </button>
            </div>
            <label className="zs-tug__typeswitch">
              <input
                type="checkbox"
                checked={a.typing}
                onChange={(e) => a.setTyping(e.target.checked)}
                disabled={!a.canListen}
              />{" "}
              {t("Type my answers instead of speaking")}
            </label>
          </div>
        </section>
      </div>
    );
  }

  if (phase === "end") {
    const res = tugResult(flagRef.current, ROUNDS);
    return (
      <div className="zs-page zs-tug">
        <section className="zs-card zs-tug__end">
          <span className="zs-label">{t("Final whistle")}</span>
          <h1>
            {res === "win"
              ? t("Your team wins!")
              : res === "draw"
                ? t("A draw: the flag did not move.")
                : t("The other team wins this time.")}
          </h1>
          <div className="zs-tug__scene">
            <Rope
              flag={flag}
              you={YOU}
              them={THEM}
              pulling={res === "win" ? "you" : res === "loss" ? "bot" : null}
            />
          </div>
          <p className="zs-soft">
            {res === "win"
              ? t("+5 XP. Strong reasons win debates.")
              : t(
                  "Next time: give a reason with “because” and an example in every round.",
                )}
          </p>
          <ol className="zs-tug__recap">
            {rounds.map((r, n) => (
              <li key={n}>
                <span
                  className={`zs-tug__recappull ${r.pull >= r.bot ? "is-won" : ""}`}
                >
                  {r.pull} : {r.bot}
                </span>
                <div>
                  <b>{r.said ? `“${r.said}”` : t("(no argument)")}</b>
                  <span className="zs-muted">
                    {t("Bot:")} {r.botSays}
                  </span>
                </div>
              </li>
            ))}
          </ol>
          {stepMode ? (
            <StepGameEnd
              step={stepMode}
              reached={res === "win"}
              detail={{ result: res }}
            />
          ) : (
            <div className="zs-tug__go">
              <button
                type="button"
                className="zs-btn zs-btn--primary"
                onClick={() => {
                  setGame((g) => g + 1);
                  setSide(null);
                  setPhase("intro");
                }}
              >
                {t("Play again")}
              </button>
              <Link to={ZS_PATHS.games} className="zs-btn zs-btn--secondary">
                {t("Back to games")}
              </Link>
            </div>
          )}
        </section>
      </div>
    );
  }

  return (
    <div className="zs-page zs-tug">
      <div className="zs-tug__top">
        <Link to={ZS_PATHS.games} className="zs-btn zs-btn--secondary">
          {t("Leave")}
        </Link>
        <span className="zs-tug__round">
          {t("Round {n} of {total}", { n: round + 1, total: ROUNDS })}
        </span>
        <span className={`zs-tug__you is-${side}`}>
          {side === "for" ? t("Your side: For") : t("Your side: Against")}
        </span>
      </div>
      <p className="zs-tug__banner">“{topic.statement}”</p>

      <div className="zs-tug__layout">
        <div className="zs-tug__scene">
          <Rope flag={flag} pulling={pulling} you={YOU} them={THEM} />
          <div
            className="zs-tug__meter"
            aria-label={t("Rope position: {n}", { n: flag })}
          >
            <span>{t("You")}</span>
            <div className="zs-tug__bar">
              <i style={{ left: `${50 - (flag / END) * 50}%` }} />
            </div>
            <span>{t("Bot")}</span>
          </div>
        </div>

        <section className="zs-card zs-tug__panel" aria-live="polite">
          {phase === "argue" && (
            <>
              <div
                className="zs-tug__clock"
                style={{ "--done": `${((SECONDS - left) / SECONDS) * 100}%` }}
                role="timer"
                aria-label={t("{n} seconds left", { n: Math.ceil(left) })}
              >
                <span>{Math.ceil(left)}</span>
              </div>
              <h2>
                {round === 0
                  ? t("Your first argument")
                  : round === ROUNDS - 1
                    ? t("Last pull: your strongest point")
                    : t("Your next argument")}
              </h2>
              <SpokenAnswer
                answer={a}
                onSubmit={pull}
                label={t("Pull!")}
                placeholder={t("One argument with “because…”")}
              />
              <div className="zs-tug__links">
                {LINKS.map((l) => (
                  <span
                    key={l}
                    className={a.text.toLowerCase().includes(l) ? "is-on" : ""}
                  >
                    {l}
                  </span>
                ))}
              </div>
              <button
                type="button"
                className="zs-tug__ideasbtn"
                aria-expanded={ideas}
                onClick={() => setIdeas((v) => !v)}
              >
                {ideas ? t("Hide ideas") : t("Need an idea?")}
              </button>
              {ideas && (
                <ul className="zs-tug__ideas">
                  {mine.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                  <li className="zs-muted">
                    {t("Say it in your own words, with a reason.")}
                  </li>
                </ul>
              )}
            </>
          )}
          {phase === "pulled" && last && (
            <>
              <div
                className={`zs-tug__pull ${last.pull >= last.bot ? "is-won" : "is-lost"}`}
              >
                {last.slip
                  ? t("Slipped!")
                  : last.pull >= last.bot
                    ? t("You pull {a} against {b}!", {
                        a: last.pull,
                        b: last.bot,
                      })
                    : t("They pull harder: {b} against {a}", {
                        a: last.pull,
                        b: last.bot,
                      })}
              </div>
              <ul className="zs-tug__why">
                {last.full && <li>✓ {t("Full sentence: 20")}</li>}
                {!last.full && !last.slip && <li>{t("Short answer: 10")}</li>}
                {last.reason && <li>✓ {t("A reason: +15")}</li>}
                {last.link && <li>✓ {t("Linking or example: +10")}</li>}
                {last.onTopic && <li>✓ {t("On topic: +5")}</li>}
              </ul>
              <p className="zs-tug__said">
                {last.said
                  ? `“${last.said}”`
                  : t("We did not hear an argument.")}
              </p>
              <p className="zs-tug__bot">
                <b>{t("Bot:")}</b> “{last.botSays}”
              </p>
              <p className="zs-muted">{t(tugTip(last))}</p>
              <button
                type="button"
                className="zs-btn zs-btn--primary zs-btn--block"
                onClick={next}
              >
                {tugResult(flagRef.current, round + 1)
                  ? t("Final whistle")
                  : t("Next round")}{" "}
                →
              </button>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
