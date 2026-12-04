// AI coach parts (guide 8.7): AI feedback button, the AI strip under every transcript,
// chat bubbles (user / AI / voice / typing), the answer card attached to a chat, the composer.
import { useState } from 'react';
import { useT } from '../../../i18n/index.js';
import SpIcon from './Icon.jsx';
import { Button, IconButton } from './controls.jsx';
import { Waveform } from './voice.jsx';
import './ai.css';

/** Green "AI feedback" button with the sparkle. */
export function AIButton({ children, ...rest }) {
  const t = useT();
  return (
    <Button icon="sparkle" {...rest}>
      {children || t('AI feedback')}
    </Button>
  );
}

/** Green box under a transcript: the AI button + quick question chips. onAsk(text) for both. */
export function AIStrip({ label, chips = [], onAsk }) {
  return (
    <div className="sp-aistrip">
      <AIButton onClick={() => onAsk?.(null)}>{label}</AIButton>
      {chips.length > 0 && (
        <div className="sp-aistrip__chips">
          {chips.map((c) => (
            <button key={c} type="button" className="sp-aichip" onClick={() => onAsk?.(c)}>
              {c}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * Chat bubble. from: 'user' | 'ai'. voice: { seconds } shows a mini wave instead of text.
 * typing: the AI is writing (3 bouncing dots + an optional note such as "Checking your pronunciation…").
 */
export function ChatBubble({ from = 'ai', voice, typing, note, children }) {
  const t = useT();
  if (typing) {
    return (
      <div className="sp-msg sp-msg--ai">
        <div className="sp-bubble sp-bubble--ai sp-bubble--typing" role="status" aria-label={note || t('The coach is writing…')}>
          <span className="sp-dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          {note && <span className="sp-bubble__note">{note}</span>}
        </div>
      </div>
    );
  }
  return (
    <div className={`sp-msg sp-msg--${from}`}>
      {from === 'ai' && (
        <span className="sp-msg__avatar" aria-hidden="true">
          <SpIcon name="sparkle" size={16} />
        </span>
      )}
      <div className={`sp-bubble sp-bubble--${from} ${voice ? 'sp-bubble--voice' : ''}`}>
        {voice ? (
          <span className="sp-bubble__voice">
            <SpIcon name="play" size={14} />
            <Waveform variant="small" bars={28} seed={voice.seed || 5} />
            <span className="sp-num">0:{String(Math.round(voice.seconds || 0)).padStart(2, '0')}</span>
          </span>
        ) : (
          children
        )}
      </div>
    </div>
  );
}

/** The answer a chat talks about: play + "Part 1.1 · Q2 · 0:30" + question + score. */
export function ChatAnswerCard({ meta, question, score, max = 25, onPlay }) {
  const t = useT();
  return (
    <div className="sp-anscard">
      <button type="button" className="sp-anscard__play" onClick={onPlay} aria-label={t('Play recording')}>
        <SpIcon name="play" size={14} />
      </button>
      <div className="sp-anscard__body">
        <small>{meta}</small>
        <span>{question}</span>
      </div>
      {score != null && (
        <strong className="sp-anscard__score sp-num">
          {score}/{max}
        </strong>
      )}
    </div>
  );
}

/**
 * Chips row + message box + mic (coral) + send (green). onSend(text).
 * Pass value + onChange to control the text from outside (a question handed over, voice typing).
 * micOn: the mic is listening (it turns solid coral).
 */
export function ChatComposer({ chips = [], onSend, onMic, micOn = false, disabled = false, placeholder, value, onChange }) {
  const t = useT();
  const [own, setOwn] = useState('');
  const text = value ?? own;
  const setText = onChange || setOwn;
  const send = (value) => {
    const v = (value ?? text).trim();
    if (!v || disabled) return;
    onSend?.(v);
    setText('');
  };
  return (
    <div className="sp-composer">
      {chips.length > 0 && (
        <div className="sp-composer__chips">
          {chips.map((c) => (
            <button key={c} type="button" className="sp-aichip" onClick={() => send(c)} disabled={disabled}>
              {c}
            </button>
          ))}
        </div>
      )}
      <form
        className="sp-composer__row"
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
      >
        <input
          className="sp-composer__input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={placeholder || t('Message AI coach')}
          aria-label={placeholder || t('Message AI coach')}
          disabled={disabled}
        />
        {onMic && (
          <IconButton
            icon="mic"
            label={micOn ? t('Stop listening') : t('Speak instead of typing')}
            className={`sp-composer__mic ${micOn ? 'is-on' : ''}`}
            onClick={onMic}
            disabled={disabled}
            aria-pressed={micOn}
          />
        )}
        <IconButton icon="arrow-right" label={t('Send')} kind="green" type="submit" disabled={disabled || !text.trim()} />
      </form>
    </div>
  );
}
