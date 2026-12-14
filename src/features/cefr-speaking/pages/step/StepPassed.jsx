// S08 Step passed: confetti (CSS only), stars and XP earned, the step that just opened,
// and one main button: "Next step".
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useT } from '../../../../i18n/index.js';
import { useRun } from '../../lib/run.js';
import { STEP_TYPES } from '../../lib/stair.js';
import { nextLevel, passScore } from '../../lib/levels.js';
import { ZS_PATHS } from '../../routes.js';
import StairHero from '../../ui/StairHero.jsx';
import { Stars } from '../../ui/StepTile.jsx';
import { partLabel } from '../../ui/StepDetailPanel.jsx';

const COLOURS = ['#F2544A', '#FF8A2E', '#FFC928', '#18B888', '#3B8CF0', '#7B6BE6', '#2DD4BF'];
const CONFETTI = Array.from({ length: 24 }, (_, i) => ({
  left: (i * 37) % 100,
  w: 6 + (i % 3) * 2,
  h: 10 + (i % 4) * 3,
  c: COLOURS[i % 7],
  d: 0.5 + (i % 5) * 0.02, // ≤ 600 ms (spec 9)
  delay: (i % 6) * 0.015,
}));

export default function StepPassed({ step, next, stair, user }) {
  const t = useT();
  const navigate = useNavigate();
  const run = useRun(step.id);
  const res = run?.result;
  const final = step.type === 'final';
  if (!res?.passed) return <Navigate to={ZS_PATHS.step(step.id)} replace />;

  const part = partLabel(t, step.part);
  const avgRes = res.results.find((r) => r.req.kind === 'avgScore');
  const avg = avgRes?.got;
  // Structure steps: say how many were correct, not how many were built.
  const quiz = res.results.find((r) => r.req.kind === 'aiCorrect') || res.results.find((r) => r.req.kind === 'quizCorrect');
  const line =
    avg != null
      ? final
        ? t('You scored {n}. You needed {p} for {lv}.', { n: avg, p: avgRes.req.target, lv: stair.to })
        : t('Your average was {n}, above your pass mark of {p}.', { n: avg, p: passScore(stair.from) })
      : quiz && step.type === 'words'
        ? t('You got {n} of 6 in the quiz and said every word.', { n: quiz.got })
        : quiz
          ? t('You got {n} of {total}.', { n: quiz.got, total: quiz.total ?? 6 })
        : t('You passed every rule of this step.');

  return (
    <div className="zs-page zs-passed">
      <div className="zs-confetti" aria-hidden="true">
        {CONFETTI.map((c, i) => (
          <span key={i} style={{ left: `${c.left}%`, width: c.w, height: c.h, background: c.c, animationDuration: `${c.d}s`, animationDelay: `${c.delay}s` }} />
        ))}
      </div>

      <span className="zs-passed__badge">
        ✓ {part ? `${part} · ` : ''}
        {t('Step {n} passed', { n: step.n })}
      </span>
      <h1 className="zs-passed__title">{final ? t('You reached {lv}!', { lv: stair.to }) : t('One step higher.')}</h1>
      <p className="zs-passed__line">{line}</p>

      <div className="zs-passed__stair">
        <StairHero level={user.level} goal={user.goal} score={user.score} eager={false} />
      </div>

      <div className="zs-passed__cards">
        <div className="zs-card zs-passed__card">
          <span className="zs-muted">{t('Stars')}</span>
          <strong className="zs-passed__stars">
            <span aria-hidden="true">
              <Stars n={res.stars} />
            </span>
            <span className="zs-sr">{t('{n} of 3 stars', { n: res.stars })}</span>
          </strong>
          <small className="zs-muted">{res.stars === 3 ? t('No hints. Perfect.') : res.stars === 2 ? t('Passed with hints') : t('Passed on a retry')}</small>
        </div>
        <div className="zs-card zs-passed__card">
          <span className="zs-muted">{t('XP earned')}</span>
          <strong className="zs-passed__xp">+{res.xp} XP</strong>
          <small className="zs-muted">{res.xp ? t('This week: {n} XP', { n: user.xpWeek }) : t('No new XP: you passed this step before')}</small>
        </div>
        <div className="zs-card zs-passed__card">
          <span className="zs-muted">{t('Now open')}</span>
          <strong className="zs-passed__next">{next ? `${t('Step {n}', { n: next.n })} · ${t(next.title)}` : t('Your stair is finished')}</strong>
          {next && <small className="zs-muted">{t(STEP_TYPES[next.type].name)}</small>}
        </div>
      </div>

      <div className="zs-passed__actions">
        {final ? (
          // Level up (spec 4.2 final): the next stair starts from step 1.
          <button
            type="button"
            className="zs-btn zs-btn--primary"
            // Home does the level up (?levelup=B2): done here, this page's step would vanish under it.
            onClick={() => navigate(`${ZS_PATHS.home}?levelup=${stair.to}`)}
          >
            {nextLevel(stair.to) ? t('Start my {a} → {b} stair', { a: stair.to, b: nextLevel(stair.to) }) : t('Back to my staircase')}
          </button>
        ) : next ? (
          <Link to={ZS_PATHS.step(next.id)} className="zs-btn zs-btn--primary">
            {t('Next step · {n} min', { n: next.minutes })}
          </Link>
        ) : (
          <Link to={ZS_PATHS.stair} className="zs-btn zs-btn--primary">
            {t('See my stair')}
          </Link>
        )}
        {!final && (
          <Link to={ZS_PATHS.home} className="zs-btn zs-btn--secondary">
            {t('Back to my staircase')}
          </Link>
        )}
      </div>
    </div>
  );
}
