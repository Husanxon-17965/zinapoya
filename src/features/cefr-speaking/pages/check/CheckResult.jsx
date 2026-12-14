// S03 Your level and plan (spec 3.1): the estimate ("B1 · 44/75"), the goal, the exam, minutes a day, and the
// plan: 24 steps on the stair, about N steps a week, done in W weeks (before the exam or not). "Start my stair".
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useT } from '../../../../i18n/index.js';
import { planFor } from '../../lib/levelCheck.js';
import { LEVEL_COLOURS, towardsGoal } from '../../lib/levels.js';
import { useStair } from '../../lib/store.js';
import { ZS_PATHS } from '../../routes.js';
import StairHero from '../../ui/StairHero.jsx';
import './check.css';

const FEEL_NOTE = {
  nervous: 'You said speaking makes you nervous. We start with short, easy answers, and the coach keeps it calm.',
  unsure: 'You said you are not sure. Short daily steps build confidence fast.',
  okay: 'You feel okay speaking. Now we make your answers longer and richer.',
  confident: 'You feel confident. We push you with harder questions and less help.',
};

export default function CheckResult() {
  const t = useT();
  const navigate = useNavigate();
  const { user, stair } = useStair();
  if (!user.checkedAt) return <Navigate to={ZS_PATHS.check} replace />;
  const plan = planFor(user.minutesPerDay || 10, user.examDate);
  const { points } = towardsGoal(user.score, user.goal);
  const now = stair.blocks.flatMap((b) => b.steps).find((x) => x.state === 'now');

  return (
    <div className="zs-page zs-ck zs-ck--result">
      <section className="zs-card zs-ck__res">
        <div className="zs-ck__resmain">
          <span className="zs-label">{user.checkBy === 'ai' ? t('AI estimate') : t('Quick estimate')}</span>
          <h1 className="zs-ck__score">
            <b style={{ '--lv': LEVEL_COLOURS[user.level] }}>{user.level}</b>
            <span>
              {user.score}
              <small>/75</small>
            </span>
          </h1>
          <ul className="zs-ck__facts">
            <li>
              <span>{t('Goal')}</span>
              <b>
                {user.goal}
                {points > 0 && <small> · {t('{n} points to go', { n: points })}</small>}
              </b>
            </li>
            <li>
              <span>{t('Exam')}</span>
              <b>{plan.examWeeks == null ? t('Date not set') : plan.examWeeks === 1 ? t('in 1 week') : t('in {n} weeks', { n: plan.examWeeks })}</b>
            </li>
            <li>
              <span>{t('Every day')}</span>
              <b>{t('{n} min', { n: user.minutesPerDay || 10 })}</b>
            </li>
          </ul>
          {user.checkBy !== 'ai' && <p className="zs-muted">{t('This is a quick estimate from your words. Your first mock test gives the exact score.')}</p>}
        </div>
        <div className="zs-ck__hero">
          <StairHero level={user.level} goal={user.goal} score={user.score} />
        </div>
      </section>

      <section className="zs-card zs-ck__plan">
        <h2 className="zs-ck__h2">
          {t('Your plan: {from} → {to}', { from: user.level, to: user.goal })}
        </h2>
        <ol className="zs-ck__planlist">
          <li>
            <b>{plan.steps}</b> {t('steps on your stair, in 3 blocks of 8')}
          </li>
          <li>
            <b>{t('about {n}', { n: plan.perWeek })}</b> {t('steps a week at {m} minutes a day', { m: user.minutesPerDay || 10 })}
          </li>
          <li>
            <b>{plan.weeks === 1 ? t('1 week') : t('{n} weeks', { n: plan.weeks })}</b> {t('to the top')}
            {plan.fits === true && <span className="zs-ck__fit is-ok"> ✓ {t('{n} weeks before your exam', { n: plan.examWeeks - plan.weeks })}</span>}
            {plan.fits === false && <span className="zs-ck__fit is-tight"> {t('Tight: your exam is sooner. Try 20 minutes a day.')}</span>}
          </li>
        </ol>
        {user.feeling && FEEL_NOTE[user.feeling] && <p className="zs-soft">{t(FEEL_NOTE[user.feeling])}</p>}
        <div className="zs-ck__nav">
          <Link to={ZS_PATHS.check} className="zs-btn zs-btn--secondary">
            {t('Check again')}
          </Link>
          <button type="button" className="zs-btn zs-btn--primary" onClick={() => navigate(now ? ZS_PATHS.step(now.id) : ZS_PATHS.stair)}>
            {t('Start my stair')} →
          </button>
        </div>
      </section>
    </div>
  );
}
