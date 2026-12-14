// City Drive (spec S15 · Part 2 fluency): a real Part 2 card (speaking/data/part2.js). 20 s to plan, then
// 90 s to drive: new words keep the car going, a pause slows it, a long pause stalls it. Lights every
// 150 m turn green with each linking word; at a red light you wait. 1 km is a win (+5 XP).
// Rules and the car's motion: lib/drive.js. Answer box: ui/SpokenAnswer.jsx.
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useT } from "../../../../i18n/index.js";
import { useApp } from "../../../../app/state.jsx";
import {
  beep,
  primeSpeech,
  speak,
  stopSpeaking,
  unlockAudio,
} from "../../../../shared/lib/speech.js";
import { sfx } from "../../../../shared/lib/sound.js";
import { pick } from "../../../../shared/lib/steps.js";
import { PART2 } from "../../../speaking/data/part2.js";
import {
  DRIVE,
  LIGHT_EVERY,
  PLAN,
  TARGET,
  countLinks,
  driveResult,
  isGreen,
  lightAt,
  linksUsed,
  newCar,
  stepCar,
  wordsIn,
} from "../../lib/drive.js";
import { update } from "../../lib/store.js";
import { useSpokenAnswer } from "../../lib/useSpokenAnswer.js";
import { ZS_PATHS } from "../../routes.js";
import StepGameEnd, { useGameStep } from "../../ui/StepGameEnd.jsx";
import SpokenAnswer from "../../ui/SpokenAnswer.jsx";
import ZIcon from "../../ui/Icon.jsx";
import "./drive.css";

const SCALE = 1.6; // pixels per metre
const CAR_X = 70;
const CAR_FRONT = CAR_X + 64; // the front bumper, in picture units
const CHIPS = [
  "first of all",
  "then",
  "after that",
  "because",
  "so",
  "but",
  "when",
  "finally",
  "in the end",
];

function Road({ car, links }) {
  const pos = car.pos;
  const first = Math.max(0, Math.floor((pos - 60) / LIGHT_EVERY) - 1);
  // A light sits just past the car's front bumper when the car waits at it (4 m before the light).
  const lights = [first, first + 1, first + 2, first + 3]
    .map((n) => ({ n, x: CAR_FRONT + 10 + (lightAt(n) - 4 - pos) * SCALE }))
    .filter((l) => l.x > -30 && l.x < 430);
  const skyline = -((pos * 0.3) % 300);
  const dash = -((pos * SCALE) % 40);
  return (
    <svg viewBox="0 0 400 190" aria-hidden="true" className="zs-cd__svg">
      <rect width="400" height="190" fill="#16294A" />
      {[30, 90, 160, 250, 330, 375].map((x, i) => (
        <circle
          key={x}
          cx={x}
          cy={14 + (i % 3) * 9}
          r="1.2"
          fill="#F4F1EA"
          opacity=".7"
        />
      ))}
      {/* the city drifts by (two copies side by side, so it never ends) */}
      <g transform={`translate(${skyline} 0)`}>
        {[0, 300, 600].map((ox) => (
          <path
            key={ox}
            transform={`translate(${ox} 20)`}
            d="M20 96V40h40v56Z M80 96V60h30v36Z M120 96V50h28v46Z M160 96V70h40v26Z M220 96V30h50v66Z M280 96V56h20v40Z"
            fill="#2C3F62"
          />
        ))}
        {[0, 300, 600].map((ox) => (
          <g
            key={`w${ox}`}
            transform={`translate(${ox} 20)`}
            fill="#FFC928"
            opacity=".55"
          >
            <rect x="28" y="50" width="5" height="5" />
            <rect x="44" y="64" width="5" height="5" />
            <rect x="230" y="44" width="5" height="5" />
            <rect x="250" y="60" width="5" height="5" />
            <rect x="128" y="62" width="5" height="5" />
          </g>
        ))}
      </g>
      <rect y="116" width="400" height="74" fill="#24324A" />
      <rect y="116" width="400" height="4" fill="#3B4F75" />
      <line
        x1={dash}
        y1="152"
        x2="440"
        y2="152"
        stroke="#F4F1EA"
        strokeWidth="3"
        strokeDasharray="20 20"
      />
      {/* traffic lights */}
      {lights.map(({ n, x }) => {
        const green = isGreen(n, links);
        return (
          <g key={n} transform={`translate(${x} 0)`}>
            <rect x="-2" y="70" width="4" height="50" fill="#9AA7B8" />
            <rect x="-9" y="50" width="18" height="34" rx="5" fill="#0B1424" />
            <circle
              cx="0"
              cy="59"
              r="5"
              fill={green ? "#3a2a2a" : "#FF5A4A"}
              className={green ? "" : "zs-cd__red"}
            />
            <circle cx="0" cy="75" r="5" fill={green ? "#2DD4BF" : "#1d3a36"} />
            <rect
              x="-14"
              y="126"
              width="28"
              height="4"
              fill={green ? "#2DD4BF" : "#FF5A4A"}
              opacity=".5"
            />
          </g>
        );
      })}
      {/* the car */}
      <g transform={`translate(${CAR_X - 30} 22)`}>
        <path d="M6 116h88l-6-16H72l-10-12H34l-10 12H10Z" fill="#FF7A66" />
        <rect x="38" y="92" width="22" height="9" rx="2" fill="#BFE5F6" />
        <g
          className="zs-cd__wheel"
          style={{ "--spin": `${(pos * 20) % 360}deg` }}
        >
          <circle cx="26" cy="118" r="8" fill="#0B1424" />
          <rect x="25" y="111" width="2" height="14" fill="#9AA7B8" />
        </g>
        <g
          className="zs-cd__wheel"
          style={{ "--spin": `${(pos * 20) % 360}deg` }}
        >
          <circle cx="74" cy="118" r="8" fill="#0B1424" />
          <rect x="73" y="111" width="2" height="14" fill="#9AA7B8" />
        </g>
        {car.speed > 0.5 && (
          <path
            d="M2 108h-10 M2 112h-16"
            stroke="#F4F1EA"
            strokeWidth="2"
            opacity=".5"
          />
        )}
      </g>
    </svg>
  );
}

export default function CityDrive() {
  const t = useT();
  const stepMode = useGameStep(); // opened as a stair step (?step=N)
  const { user: account, addGameScore } = useApp();
  const a = useSpokenAnswer();
  const [round, setRound] = useState(0);
  const card = useMemo(() => pick(PART2), [round]);
  const [phase, setPhase] = useState("intro"); // intro | plan | drive | end
  const [car, setCar] = useState(newCar);
  const [elapsed, setElapsed] = useState(0);
  const [planLeft, setPlanLeft] = useState(PLAN);
  const [final, setFinal] = useState(null);
  const carRef = useRef(newCar());
  const lastWordAt = useRef(0);
  const words = useRef(0);
  const links = countLinks(a.text);
  const linksRef = useRef(0);
  linksRef.current = links;
  const done = useRef(false);

  useEffect(() => () => stopSpeaking(), []);

  // A new word heard (or typed): the engine gets gas.
  useEffect(() => {
    const n = wordsIn(a.text);
    if (n > words.current) lastWordAt.current = Date.now();
    words.current = n;
  }, [a.text]);

  // A new linking word: the next light turns green.
  const lastLinks = useRef(0);
  useEffect(() => {
    if (phase === "drive" && links > lastLinks.current) sfx("pop");
    lastLinks.current = links;
  }, [links, phase]);

  // Planning time.
  useEffect(() => {
    if (phase !== "plan") return undefined;
    const started = Date.now();
    const timer = setInterval(() => {
      const rest = PLAN - (Date.now() - started) / 1000;
      if (rest <= 0) {
        clearInterval(timer);
        go();
      } else setPlanLeft(rest);
    }, 200);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  // The drive: move the car every frame.
  useEffect(() => {
    if (phase !== "drive") return undefined;
    const started = Date.now();
    let prev = started;
    let raf = 0;
    const tick = () => {
      const now = Date.now();
      const dt = Math.min(0.1, (now - prev) / 1000);
      prev = now;
      const before = carRef.current;
      carRef.current = stepCar(before, dt, {
        sinceWord: (now - lastWordAt.current) / 1000,
        links: linksRef.current,
      });
      if (carRef.current.waiting && !before.waiting) sfx("wrong");
      setCar(carRef.current);
      const el = (now - started) / 1000;
      setElapsed(el);
      if (el >= DRIVE) return finish();
      raf = requestAnimationFrame(tick);
      return undefined;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  function plan() {
    primeSpeech();
    unlockAudio();
    sfx("start");
    setPlanLeft(PLAN);
    setPhase("plan");
    speak(`${card.title}. ${card.questions.join(" ")}`);
  }

  function go() {
    stopSpeaking();
    beep(880, 160);
    carRef.current = newCar();
    setCar(carRef.current);
    words.current = 0;
    lastWordAt.current = Date.now();
    done.current = false;
    setElapsed(0);
    setPhase("drive");
    a.listen();
  }

  function finish() {
    if (done.current) return;
    done.current = true;
    const text = a.stop();
    const r = {
      ...driveResult(carRef.current, countLinks(text)),
      text,
      used: linksUsed(text),
      words: wordsIn(text),
      seconds: Math.min(DRIVE, Math.round(elapsed) || DRIVE),
    };
    setFinal(r);
    setPhase("end");
    sfx(r.win ? "win" : "star");
    if (r.win)
      update((st) => ({
        ...st,
        user: { ...st.user, xpWeek: (st.user.xpWeek || 0) + 5 },
      }));
    if (account)
      addGameScore?.("city", r.metres, {
        km: r.km,
        lights: r.lights,
        stalls: r.stalls,
      });
  }

  const Card = (
    <section className="zs-cd__card">
      <span className="zs-cd__cardlabel">{t("Topic card")}</span>
      <h2>{card.title}</h2>
      <ul>
        {card.questions.map((q) => (
          <li key={q}>{q}</li>
        ))}
      </ul>
    </section>
  );

  if (phase === "intro") {
    return (
      <div className="zs-page zs-cd">
        <Link to={ZS_PATHS.games} className="zs-help__back">
          <ZIcon name="chevron-left" size={14} stroke={2.4} />
          {t("Games")}
        </Link>
        <section className="zs-card zs-cd__intro">
          <div className="zs-cd__introart">
            <Road car={{ pos: 40, speed: 0 }} links={0} />
          </div>
          <div className="zs-cd__introtext">
            <span className="zs-label">{t("Part 2 · fluency")}</span>
            <h1>{t("City Drive")}</h1>
            <ol className="zs-cd__rules">
              <li>
                {t("You get a real Part 2 card and {p} seconds to plan.", {
                  p: PLAN,
                })}
              </li>
              <li>
                {t(
                  "Then you drive for {s} seconds. Keep talking and the car keeps going.",
                  { s: DRIVE },
                )}
              </li>
              <li>
                {t("Pause too long and it slows. Stop talking and it stalls.")}
              </li>
              <li>
                {t(
                  "Each linking word (“then”, “after that”, “because”…) turns the next light green.",
                )}
              </li>
              <li>{t("Drive {n} km and you win.", { n: TARGET / 1000 })}</li>
            </ol>
            <div className="zs-cd__go">
              <button
                type="button"
                className="zs-btn zs-btn--primary"
                onClick={plan}
              >
                <ZIcon name="play" size={16} />
                {t("Get the card")}
              </button>
            </div>
            <label className="zs-cd__typeswitch">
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

  if (phase === "end" && final) {
    return (
      <div className="zs-page zs-cd">
        <section className="zs-card zs-cd__end">
          <span className="zs-label">{t("Parked")}</span>
          <h1>
            {final.win
              ? t("{km} km: a great drive!", { km: final.km })
              : t("{km} km this time.", { km: final.km })}
          </h1>
          <Road car={carRef.current} links={countLinks(final.text)} />
          <div className="zs-cd__stats">
            <div>
              <b>{final.km}</b>
              <span>{t("km driven")}</span>
            </div>
            <div>
              <b>{final.lights}</b>
              <span>{t("green lights")}</span>
            </div>
            <div>
              <b>{final.stalls}</b>
              <span>{t("stalls")}</span>
            </div>
            <div>
              <b>{final.words}</b>
              <span>{t("words")}</span>
            </div>
          </div>
          <p className="zs-soft">
            {final.win
              ? t("+5 XP.")
              : t(
                  "Drive {n} km to win: keep talking, and use a linking word for every light.",
                  { n: TARGET / 1000 },
                )}{" "}
            {final.used.length
              ? t("Your linking words: {w}.", { w: final.used.join(", ") })
              : t(
                  "No linking words this time. Try “first of all”, “then”, “after that”.",
                )}
          </p>
          {final.text && <p className="zs-cd__said">“{final.text}”</p>}
          {stepMode ? (
            <StepGameEnd
              step={stepMode}
              reached={final.win}
              detail={{ km: final.km }}
            />
          ) : (
            <div className="zs-cd__go">
              <button
                type="button"
                className="zs-btn zs-btn--primary"
                onClick={() => {
                  setRound((r) => r + 1);
                  setPhase("intro");
                }}
              >
                {t("Drive again")}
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

  const status =
    phase === "plan"
      ? null
      : car.waiting
        ? "red"
        : car.stalled
          ? "stalled"
          : car.speed < 8 && elapsed > 2
            ? "slow"
            : "go";
  return (
    <div className="zs-page zs-cd">
      <div className="zs-cd__top">
        <Link to={ZS_PATHS.games} className="zs-btn zs-btn--secondary">
          {t("Leave")}
        </Link>
        <span className="zs-cd__hud">
          <b>{Math.round(car.speed * 3.6)}</b> km/h
        </span>
        <span className="zs-cd__hud">
          <b>{(car.pos / 1000).toFixed(2)}</b> km
        </span>
        <span className="zs-cd__hud">
          <b>
            {phase === "plan"
              ? Math.ceil(planLeft)
              : Math.max(0, Math.ceil(DRIVE - elapsed))}
          </b>{" "}
          s
        </span>
      </div>

      <div className="zs-cd__layout">
        <div className="zs-cd__left">
          <Road car={car} links={links} />
          {status && (
            <p className={`zs-cd__status is-${status}`} role="status">
              {status === "red"
                ? t(
                    "Red light! Say a linking word: “then”, “after that”, “because”…",
                  )
                : status === "stalled"
                  ? t("You stopped talking and the car stalled. Keep going!")
                  : status === "slow"
                    ? t("Slowing down… keep talking.")
                    : t(
                        "Good speed. Link your story and the lights stay green.",
                      )}
            </p>
          )}
          {Card}
        </div>
        <section className="zs-card zs-cd__panel" aria-live="polite">
          {phase === "plan" ? (
            <>
              <h2>{t("Plan your story")}</h2>
              <p className="zs-soft">
                {t(
                  "When and where → what happened first → then → the best moment → how you felt.",
                )}
              </p>
              <p className="zs-muted">
                {t("The drive starts by itself in {n} seconds.", {
                  n: Math.ceil(planLeft),
                })}
              </p>
              <button
                type="button"
                className="zs-btn zs-btn--primary zs-btn--block"
                onClick={go}
              >
                {t("Start driving now")}
              </button>
            </>
          ) : (
            <>
              <h2>{t("Tell your story")}</h2>
              <SpokenAnswer
                answer={a}
                onSubmit={finish}
                label={t("Park the car")}
                placeholder={t("Keep typing your story…")}
              />
              <div className="zs-cd__chips">
                {CHIPS.map((c) => (
                  <span
                    key={c}
                    className={
                      new RegExp(`\\b${c}\\b`, "i").test(a.text) ? "is-on" : ""
                    }
                  >
                    {c}
                  </span>
                ))}
              </div>
              <p className="zs-muted zs-cd__links">
                {t("Linking words: {n} · lights green ahead: {g}", {
                  n: links,
                  g: Math.max(0, links - Math.floor(car.pos / LIGHT_EVERY)),
                })}
              </p>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
