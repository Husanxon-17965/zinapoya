// The answer box of the games (with lib/useSpokenAnswer.js): live words while speaking and a main button,
// or a text box when typing. One main button: `label` (e.g. "Shoot now", "Sell").
import { useT } from '../../../i18n/index.js';
import './spoken.css';

export default function SpokenAnswer({ answer, onSubmit, label, placeholder }) {
  const t = useT();
  return (
    <div className="zs-spoken">
      {answer.typing ? (
        <form
          className="zs-spoken__type"
          onSubmit={(e) => {
            e.preventDefault();
            onSubmit();
          }}
        >
          <input autoFocus aria-label={t('Your answer')} placeholder={placeholder || t('Type a full sentence…')} value={answer.typed} onChange={(e) => answer.setTyped(e.target.value)} />
          <button type="submit" className="zs-btn zs-btn--primary">
            {label}
          </button>
        </form>
      ) : (
        <>
          <p className={`zs-spoken__heard ${answer.heard ? '' : 'is-empty'}`} aria-live="polite">
            {answer.heard || (answer.reading ? t('Listen to the question… then answer.') : t('Speak now… your words appear here.'))}
          </p>
          <button type="button" className="zs-btn zs-btn--primary zs-btn--block" onClick={onSubmit}>
            {label}
          </button>
          <button type="button" className="zs-spoken__switch" onClick={answer.switchToTyping}>
            {t('Type instead')}
          </button>
        </>
      )}
      {answer.micError && <p className="zs-spoken__err">{t(answer.micError)}</p>}
    </div>
  );
}
