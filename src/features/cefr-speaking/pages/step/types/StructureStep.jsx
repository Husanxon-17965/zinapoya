// Step type `structure` (spec 4.2): one scoring pattern of the block ("because + example", "was …ing when…",
// "on the one hand… on the other hand…"). Answer 3 questions with it (speak or type); pass = 3 built and at
// least 2 correct. Each sentence is checked by rules (lib/stepTypes.js), then, when the AI is on and the
// student is logged in, by the AI coach (api.chat), which can only say no, with a reason.
import { useEffect, useState } from 'react';
import { useApp } from '../../../../../app/state.jsx';
import { useT } from '../../../../../i18n/index.js';
import { aiEnabled, api } from '../../../../../shared/lib/api.js';
import { primeSpeech, speak, stopSpeaking, unlockAudio } from '../../../../../shared/lib/speech.js';
import { sfx } from '../../../../../shared/lib/sound.js';
import { STRUCTURE, readVerdict, structureFor } from '../../../lib/stepTypes.js';
import { useSpokenAnswer } from '../../../lib/useSpokenAnswer.js';
import SpokenAnswer from '../../../ui/SpokenAnswer.jsx';
import { StepBar } from '../common.jsx';
import { Dots, StepIntro, useFinish } from './shared.jsx';
import '../../../ui/spoken.css';

/** Ask the AI coach for a verdict; null when it cannot say (off, signed out, slow, unclear). */
async function askCoach(s, question, text) {
  const prompt = [
    'Mark one answer of a B1 English speaking student. Reply with exactly "OK", or "NO: " and one short reason in simple English.',
    `Pattern to use: ${s.pattern} (${s.name}).`,
    `Question: ${question}`,
    `Student said: "${text}"`,
    'Say OK if it is a full answer that really uses the pattern correctly. Small slips that do not change the meaning are OK.',
  ].join('\n');
  try {
    const reply = await Promise.race([api.chat([{ role: 'user', content: prompt }], null, 'speaking'), new Promise((r) => setTimeout(() => r(null), 20000))]);
    return readVerdict(reply);
  } catch {
    return null;
  }
}

export default function StructureStep({ step }) {
  const t = useT();
  const finish = useFinish(step);
  const { user: account } = useApp();
  const a = useSpokenAnswer();
  const s = structureFor(step.block);
  const useAi = !!account && aiEnabled;
  const [started, setStarted] = useState(false);
  const [i, setI] = useState(0);
  const [checking, setChecking] = useState(false);
  const [now, setNow] = useState(null); // { text, ok, why, by }
  const [done, setDone] = useState([]);
  const q = s.prompts[i];

  useEffect(() => () => stopSpeaking(), []);
  useEffect(() => {
    if (started) a.listenAfter(speak(q));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [started, i]);

  async function check() {
    const text = a.stop().trim();
    if (!text) return a.listen();
    let verdict = { ...s.check(text), by: 'rules' };
    if (verdict.ok && useAi) {
      setChecking(true);
      const ai = await askCoach(s, q, text);
      setChecking(false);
      if (ai) verdict = { ...ai, by: 'ai' };
    }
    sfx(verdict.ok ? 'correct' : 'wrong');
    return setNow({ text, ...verdict });
  }

  function next() {
    const all = [...done, now];
    setDone(all);
    setNow(null);
    if (i + 1 < s.prompts.length) return setI(i + 1);
    const correct = all.filter((x) => x.ok).length;
    const [built, marked] = step.requirements;
    return finish(
      [
        { req: built, got: all.length, ok: all.length >= STRUCTURE.count, total: STRUCTURE.count },
        { req: marked, got: correct, ok: correct >= STRUCTURE.need, total: STRUCTURE.count },
      ],
      { byAi: all.some((x) => x.by === 'ai') },
    );
  }

  const card = (
    <div className="zs-ty__pattern">
      <span className="zs-label">{t('The pattern')}</span>
      <b>{s.pattern}</b>
      <p>“{s.example}”</p>
      <small className="zs-muted">{t(s.tip)}</small>
    </div>
  );

  if (!started) {
    return (
      <StepIntro
        step={step}
        title={t(s.name)}
        lines={[t('Answer 3 short questions. Use the pattern in each answer.'), useAi ? t('The AI coach checks each sentence.') : t('Each sentence is checked for the pattern. Log in to have the AI coach check it too.')]}
        action={
          <>
            <button
              type="button"
              className="zs-btn zs-btn--primary zs-btn--block"
              onClick={() => {
                primeSpeech();
                unlockAudio();
                setStarted(true);
              }}
            >
              {t('Start')}
            </button>
            <label className="zs-cl__typeswitch">
              <input type="checkbox" checked={a.typing} onChange={(e) => a.setTyping(e.target.checked)} disabled={!a.canListen} /> {t('Type my answers instead of speaking')}
            </label>
          </>
        }
      >
        {card}
      </StepIntro>
    );
  }

  return (
    <div className="zs-page zs-ty">
      <StepBar step={step} states={[]} exitTo="/cefr/speaking/stair" />
      <Dots n={s.prompts.length} now={i} ok={done.map((x) => x.ok)} label={t('Sentence {a} of {b}', { a: i + 1, b: s.prompts.length })} />
      <div className="zs-ty__split">
        <section className="zs-card zs-ty__card">
          <span className="zs-label">{t('Examiner')}</span>
          <h2 className="zs-ty__q">{q}</h2>
          {now ? (
            <>
              <p className="zs-ty__said">“{now.text}”</p>
              <p className={`zs-fx__verdict ${now.ok ? 'is-right' : 'is-wrong'}`}>
                {now.ok ? `✓ ${now.by === 'ai' ? t('Correct: the AI coach agrees.') : t('Correct: you used the pattern.')}` : `✗ ${t(now.why)}`}
              </p>
              <button type="button" className="zs-btn zs-btn--primary zs-btn--block" onClick={next}>
                {i + 1 < s.prompts.length ? t('Next question') : t('See my result')} →
              </button>
            </>
          ) : checking ? (
            <p className="zs-pres__wait" role="status">
              <span className="zs-spinner zs-spinner--s" aria-hidden="true" /> {t('The AI coach is checking your sentence…')}
            </p>
          ) : (
            <SpokenAnswer answer={a} onSubmit={check} label={t('Check')} placeholder={s.pattern} />
          )}
        </section>
        <aside className="zs-card zs-ty__side">{card}</aside>
      </div>
    </div>
  );
}
