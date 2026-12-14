// Market Day (spec S15 · Part 1.1): you sell at the bazaar. 6 buyers come one by one, each asks a real
// Part 1.1 question and waits 14 seconds. Full answers sell (3 coins), a reason earns a tip (+2), a quick
// answer +1, three good answers in a row double the coins; a word or two and the buyer walks away.
// A good day = 15 coins (+5 XP). Rules: lib/market.js. Answer box: ui/SpokenAnswer.jsx.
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
import { shuffle } from "../../../../shared/lib/steps.js";
import { PART1_1 } from "../../../speaking/data/part1_1.js";
import {
  BUYERS,
  PATIENCE,
  PEOPLE,
  TARGET,
  buyerLine,
  dayResult,
  sale,
} from "../../lib/market.js";
import { update } from "../../lib/store.js";
import { useSpokenAnswer } from "../../lib/useSpokenAnswer.js";
import { ZS_PATHS } from "../../routes.js";
import StepGameEnd, { useGameStep } from "../../ui/StepGameEnd.jsx";
import SpokenAnswer from "../../ui/SpokenAnswer.jsx";
import ZIcon from "../../ui/Icon.jsx";
import "./market.css";

/** The bazaar: awnings, the stall with goods, the coin jar and (when there is one) the buyer. */
function Bazaar({ buyer, mood, walking, coins, gain }) {
  const t = useT();
  return (
    <div className="zs-mkt__scene">
      <svg viewBox="0 0 400 240" aria-hidden="true" className="zs-mkt__svg">
        <rect width="400" height="240" fill="#2A2340" />
        {/* far stalls */}
        {[20, 150, 280].map((x, i) => (
          <g key={x} opacity=".55">
            <rect x={x} y="60" width="100" height="70" fill="#3A3148" />
            <path
              d={`M${x - 8} 60l18-22h80l18 22Z`}
              fill={["#E05A62", "#2DD4BF", "#F7B538"][i]}
            />
          </g>
        ))}
        <rect y="168" width="400" height="72" fill="#3A3148" />
        {/* lanterns */}
        {[60, 200, 340].map((x) => (
          <g key={x} className="zs-mkt__lamp">
            <line
              x1={x}
              y1="0"
              x2={x}
              y2="18"
              stroke="#8A7A9A"
              strokeWidth="1.5"
            />
            <ellipse cx={x} cy="26" rx="8" ry="10" fill="#FFC928" />
          </g>
        ))}
        {/* the buyer */}
        {buyer && (
          <g className={`zs-mkt__buyer ${walking ? `is-${walking}` : ""}`}>
            <rect
              x="262"
              y="96"
              width="44"
              height="66"
              rx="16"
              fill={buyer.coat}
            />
            <rect
              x="268"
              y="96"
              width="32"
              height="10"
              rx="5"
              fill={buyer.scarf}
            />
            <circle cx="284" cy="80" r="16" fill="#F2C9A0" />
            <path d="M268 74a16 16 0 0 1 32 0Z" fill="#3B2A20" />
            <circle cx="278" cy="80" r="2" fill="#0c2c2e" />
            <circle cx="290" cy="80" r="2" fill="#0c2c2e" />
            <path
              d={
                mood === "happy"
                  ? "M277 88q7 6 14 0"
                  : mood === "leaves"
                    ? "M277 91q7 -5 14 0"
                    : "M278 89h12"
              }
              fill="none"
              stroke="#0c2c2e"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <rect
              x="268"
              y="160"
              width="12"
              height="22"
              rx="5"
              fill="#2B2238"
            />
            <rect
              x="288"
              y="160"
              width="12"
              height="22"
              rx="5"
              fill="#2B2238"
            />
          </g>
        )}
        {/* your stall */}
        <path d="M22 118l14-26h196l14 26Z" fill="#E05A62" />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <path
            key={i}
            d={`M${36 + i * 33} 92h16l-6 26h-16Z`}
            fill="#F4F1EA"
            opacity=".9"
          />
        ))}
        <rect x="34" y="150" width="200" height="40" rx="6" fill="#8A5A3C" />
        <rect x="34" y="146" width="200" height="8" rx="4" fill="#A66E4A" />
        <rect x="42" y="118" width="6" height="30" fill="#6B4430" />
        <rect x="220" y="118" width="6" height="30" fill="#6B4430" />
        {/* goods: melons, pomegranates, bread */}
        <ellipse cx="72" cy="138" rx="18" ry="11" fill="#F7D35C" />
        <ellipse cx="96" cy="140" rx="16" ry="10" fill="#E8C34A" />
        {[132, 148, 164].map((x, i) => (
          <circle
            key={x}
            cx={x}
            cy={140 - (i === 1 ? 6 : 0)}
            r="8"
            fill="#C7344A"
          />
        ))}
        <circle cx="200" cy="138" r="13" fill="#D9A066" />
        <circle cx="200" cy="138" r="6" fill="#B97F4A" />
        {/* the coin jar */}
        <g className={gain ? "zs-mkt__jar is-gain" : "zs-mkt__jar"}>
          <rect
            x="22"
            y="196"
            width="34"
            height="34"
            rx="8"
            fill="rgba(255,255,255,.18)"
            stroke="#F4F1EA"
            strokeWidth="2"
          />
          <circle cx="39" cy="218" r="7" fill="#FFC928" />
        </g>
      </svg>
      <div className="zs-mkt__coins" aria-label={t("{n} coins", { n: coins })}>
        <span aria-hidden="true">🪙</span> {coins}
      </div>
      {gain > 0 && (
        <span key={`${coins}`} className="zs-mkt__gain" aria-hidden="true">
          +{gain}
        </span>
      )}
    </div>
  );
}

export default function MarketDay() {
  const t = useT();
  const stepMode = useGameStep(); // opened as a stair step (?step=N)
  const { user: account, addGameScore } = useApp();
  const a = useSpokenAnswer();
  const [day, setDay] = useState(0);
  const questions = useMemo(() => shuffle(PART1_1).slice(0, BUYERS), [day]);
  const people = useMemo(() => shuffle(PEOPLE).slice(0, BUYERS), [day]);
  const [phase, setPhase] = useState("intro"); // intro | ask | result | end
  const [i, setI] = useState(0);
  const [sales, setSales] = useState([]);
  const [left, setLeft] = useState(PATIENCE);
  const [walking, setWalking] = useState("in");
  const selling = useRef(false);
  const leftRef = useRef(PATIENCE); // read by sell(), which the timer can call later
  const saved = useRef(false);
  const buyer = people[i];
  const q = questions[i];
  const last = sales[i];
  const coins = sales.reduce((s, x) => s + x.coins, 0);
  const streak = sales.length ? sales[sales.length - 1].streak : 0;

  useEffect(() => () => stopSpeaking(), []);

  // The buyer's patience.
  useEffect(() => {
    if (phase !== "ask") return undefined;
    // Answer time starts when the question has been read aloud (a.elapsed() is 0 until then).
    const timer = setInterval(() => {
      const rest = PATIENCE - a.elapsed();
      leftRef.current = Math.max(0, rest);
      if (rest <= 0) {
        clearInterval(timer);
        setLeft(0);
        sell();
      } else setLeft(rest);
    }, 100);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, i]);

  function greet(n) {
    selling.current = false;
    setI(n);
    setWalking("in");
    setLeft(PATIENCE);
    leftRef.current = PATIENCE;
    setPhase("ask");
    a.listenAfter(speak(questions[n].text));
  }

  function open() {
    primeSpeech();
    unlockAudio();
    sfx("start");
    setSales([]);
    saved.current = false;
    greet(0);
  }

  function sell() {
    if (selling.current) return;
    selling.current = true;
    stopSpeaking();
    const said = a.stop();
    const s = {
      ...sale(said, leftRef.current / PATIENCE, streak),
      q: q.text,
      said,
      who: buyer.name,
    };
    setSales((list) => [...list.slice(0, i), s]);
    setWalking(s.mood === "leaves" ? "away" : "");
    sfx(s.mood === "leaves" ? "wrong" : s.double ? "combo" : "coin");
    setPhase("result");
  }

  function next() {
    if (i + 1 < BUYERS) return greet(i + 1);
    setPhase("end");
    const d = dayResult(sales);
    sfx(d.target ? "win" : "star");
    if (saved.current) return undefined;
    saved.current = true;
    if (d.target)
      update((st) => ({
        ...st,
        user: { ...st.user, xpWeek: (st.user.xpWeek || 0) + 5 },
      }));
    if (account)
      addGameScore?.("market", d.coins, {
        coins: d.coins,
        sold: d.sold,
        left: d.left,
      });
    return undefined;
  }

  const patience = left / PATIENCE;

  if (phase === "intro") {
    return (
      <div className="zs-page zs-mkt">
        <Link to={ZS_PATHS.games} className="zs-help__back">
          <ZIcon name="chevron-left" size={14} stroke={2.4} />
          {t("Games")}
        </Link>
        <section className="zs-card zs-mkt__intro">
          <Bazaar buyer={null} coins={0} gain={0} />
          <div className="zs-mkt__introtext">
            <span className="zs-label">{t("Part 1.1 · quick answers")}</span>
            <h1>{t("Market Day")}</h1>
            <ol className="zs-mkt__rules">
              <li>
                {t(
                  "6 buyers come to your stall. Each asks a real exam question and waits {n} seconds.",
                  { n: PATIENCE },
                )}
              </li>
              <li>
                {t(
                  "A full sentence sells: 3 coins. A reason (“because…”) earns a tip: +2. Answer quickly: +1.",
                )}
              </li>
              <li>{t("3 good answers in a row: double coins!")}</li>
              <li>
                {t(
                  "A word or two? The buyer walks away. A good day is {n} coins.",
                  { n: TARGET },
                )}
              </li>
            </ol>
            <div className="zs-mkt__go">
              <button
                type="button"
                className="zs-btn zs-btn--primary"
                onClick={open}
              >
                <ZIcon name="play" size={16} />
                {t("Open the stall")}
              </button>
            </div>
            <label className="zs-mkt__typeswitch">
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
    const d = dayResult(sales);
    return (
      <div className="zs-page zs-mkt">
        <section className={`zs-card zs-mkt__end ${d.target ? "is-win" : ""}`}>
          <span className="zs-label">{t("Closing time")}</span>
          <h1>
            {d.target
              ? t("A great day at the market!")
              : t("A quiet day at the market.")}
          </h1>
          <div className="zs-mkt__total">
            <span aria-hidden="true">🪙</span>
            <strong>{d.coins}</strong>
            <span className="zs-muted">
              {t("coins · {s} sold · {l} walked away", {
                s: d.sold,
                l: d.left,
              })}
            </span>
          </div>
          <p className="zs-soft">
            {d.target
              ? t("You reached {n} coins: +5 XP.", { n: TARGET })
              : t(
                  "{n} coins makes a good day. Full sentences with a reason earn the most.",
                  { n: TARGET },
                )}
          </p>
          {d.best?.coins > 0 && (
            <p className="zs-mkt__best">
              <b>{t("Your best sale:")}</b> “{d.best.said}”{" "}
              <span className="zs-muted">· +{d.best.coins}</span>
            </p>
          )}
          <ol className="zs-mkt__recap">
            {sales.map((s, n) => (
              <li key={n} className={`is-${s.mood}`}>
                <span className="zs-mkt__recapc">
                  {s.coins ? `+${s.coins}` : "—"}
                </span>
                <div>
                  <b>{s.q}</b>
                  <span className="zs-muted">
                    {s.said ? `“${s.said}”` : t("(no answer)")}
                  </span>
                </div>
              </li>
            ))}
          </ol>
          {stepMode ? (
            <StepGameEnd
              step={stepMode}
              reached={d.target}
              detail={{ coins: d.coins }}
            />
          ) : (
            <div className="zs-mkt__go">
              <button
                type="button"
                className="zs-btn zs-btn--primary"
                onClick={() => {
                  setDay((x) => x + 1);
                  setPhase("intro");
                }}
              >
                {t("Another day")}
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
    <div className="zs-page zs-mkt">
      <div className="zs-mkt__top">
        <Link to={ZS_PATHS.games} className="zs-btn zs-btn--secondary">
          {t("Close the stall")}
        </Link>
        <span className="zs-mkt__count">
          {t("Buyer {n} of {total}", { n: i + 1, total: BUYERS })}
        </span>
        {streak >= 2 && (
          <span className={`zs-mkt__streak ${streak >= 3 ? "is-hot" : ""}`}>
            {streak >= 3 ? t("×2 streak!") : t("{n} in a row", { n: streak })}
          </span>
        )}
      </div>

      <div className="zs-mkt__layout">
        <div className="zs-mkt__stage">
          <Bazaar
            buyer={buyer}
            mood={phase === "result" ? last?.mood : null}
            walking={walking}
            coins={coins}
            gain={phase === "result" ? last?.coins : 0}
          />
          <div
            className={`zs-mkt__bubble ${phase === "result" ? `is-${last?.mood}` : ""}`}
          >
            <span className="zs-mkt__who">{buyer.name}</span>
            <p>{phase === "result" ? t(buyerLine(last)) : q.text}</p>
          </div>
        </div>

        <section className="zs-card zs-mkt__panel" aria-live="polite">
          {phase === "ask" && (
            <>
              <div
                className="zs-mkt__patience"
                role="timer"
                aria-label={t("{n} seconds of patience left", {
                  n: Math.ceil(left),
                })}
              >
                <span
                  className={
                    patience > 0.5
                      ? "is-ok"
                      : patience > 0.25
                        ? "is-warn"
                        : "is-low"
                  }
                  style={{ width: `${patience * 100}%` }}
                />
              </div>
              <span className="zs-muted zs-mkt__ptext">
                {patience > 0.5
                  ? t("Answer now for a quick bonus!")
                  : t("{n} seconds before they leave…", { n: Math.ceil(left) })}
              </span>
              <h2 className="zs-mkt__q">{q.text}</h2>
              <SpokenAnswer answer={a} onSubmit={sell} label={t("Sell")} />
            </>
          )}
          {phase === "result" && last && (
            <>
              <div className={`zs-mkt__sold is-${last.mood}`}>
                {last.mood === "leaves"
                  ? t("Walked away")
                  : last.coins === 1
                    ? t("+1 coin")
                    : t("+{n} coins", { n: last.coins })}
              </div>
              <ul className="zs-mkt__why">
                {last.mood === "happy" && (
                  <li>✓ {t("Full sentence: 3 coins")}</li>
                )}
                {last.reason && <li>✓ {t("A reason: +2 tip")}</li>}
                {last.quick && <li>✓ {t("Quick answer: +1")}</li>}
                {last.double && <li>⚡ {t("Streak: coins ×2")}</li>}
                {last.mood === "ok" && (
                  <li>
                    {t(
                      "A short answer: 1 coin. Say a full sentence to sell more.",
                    )}
                  </li>
                )}
                {last.mood === "leaves" && (
                  <li>{t("Answer in a full sentence and they stay.")}</li>
                )}
              </ul>
              <p className="zs-mkt__said">
                {last.said ? `“${last.said}”` : t("We did not hear an answer.")}
              </p>
              <button
                type="button"
                className="zs-btn zs-btn--primary zs-btn--block"
                onClick={next}
              >
                {i + 1 < BUYERS ? t("Next buyer") : t("Close the stall")} →
              </button>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
