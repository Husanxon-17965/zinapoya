// Every /cefr/speaking/step/:id/… screen. Picks the screen for the step's type:
//   words → the word cards + quiz (S14b UI)
//   speak → intro (S05) → q/:n answering (S06) → feedback (S07) → passed (S08)
// Not passed → help (S19) → a quick fix (help/:fix) → try again. After 3 hard tries in a row the
// coach adds a warm-up (warmup), which must be passed first (spec 4.4).
//   game · listen · structure · fix · check · final → pages/step/types/ (built 2026-12-15)
import { Navigate, Route, Routes, useParams } from 'react-router-dom';
import { ZS_PATHS } from '../../routes.js';
import { SPEAK_SETS, WORD_SETS } from '../../data/stepContent.js';
import Placeholder from '../Placeholder.jsx';
import { useStep } from './common.jsx';
import SpeakIntro from './SpeakIntro.jsx';
import SpeakAnswer from './SpeakAnswer.jsx';
import SpeakFeedback from './SpeakFeedback.jsx';
import WordsStep from './WordsStep.jsx';
import StepPassed from './StepPassed.jsx';
import StepHelp from './StepHelp.jsx';
import HelpFix from './HelpFix.jsx';
import WarmupStep from './WarmupStep.jsx';
import GameStep from './types/GameStep.jsx';
import ListenStep from './types/ListenStep.jsx';
import StructureStep from './types/StructureStep.jsx';
import FixStep from './types/FixStep.jsx';
import TestStep from './types/TestStep.jsx';

const TYPE_PAGES = { game: GameStep, listen: ListenStep, structure: StructureStep, fix: FixStep, check: TestStep, final: TestStep };
import '../../ui/cards.css';
import './step.css';
import './help.css';

// A new question number = a fresh answering screen (timers and microphone start again).
function AnswerKeyed(props) {
  const { n } = useParams();
  return <SpeakAnswer key={n} {...props} />;
}

export default function StepPage() {
  const { step, next, stair, user } = useStep();
  if (!step) return <Navigate to={ZS_PATHS.home} replace />;
  // Steps open in order (spec 4.4): a locked step shows its details on My stair instead.
  if (step.state === 'locked') return <Navigate to={ZS_PATHS.stair} replace />;

  const p = { step, next, stair, user };
  const built = (step.type === 'words' && WORD_SETS[step.n]) || (step.type === 'speak' && SPEAK_SETS[step.n]) || TYPE_PAGES[step.type];
  const TypePage = TYPE_PAGES[step.type];

  return (
    <Routes>
      <Route
        index
        element={
          step.warmup ? (
            <Navigate to="warmup" replace />
          ) : !built ? (
            <Placeholder id={`Step ${step.n}`} title={step.title} stage={null} />
          ) : TypePage ? (
            <TypePage key={`${step.id}-${step.tries}`} {...p} />
          ) : step.type === 'words' ? (
            <WordsStep key={step.id} {...p} />
          ) : (
            <SpeakIntro key={step.id} {...p} />
          )
        }
      />
      <Route path="q/:n" element={<AnswerKeyed {...p} />} />
      <Route path="feedback" element={<SpeakFeedback {...p} />} />
      <Route path="passed" element={<StepPassed {...p} />} />
      <Route path="help" element={<StepHelp {...p} />} />
      <Route path="help/:fix" element={<HelpFix {...p} />} />
      <Route path="warmup" element={<WarmupStep key={step.id} {...p} />} />
      <Route path="*" element={<Navigate to={ZS_PATHS.step(step.id)} replace />} />
    </Routes>
  );
}
