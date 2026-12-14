// CEFR Speaking — the stair (ZINAPOYA_SPEAKING_SPEC.md). All its pages live under /cefr/speaking.
// app/App.jsx sends /cefr/speaking/* here; the addresses below are relative to that.
import { lazy } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import SpeakingShell from './layout/SpeakingShell.jsx';
import { ZS } from './routes.js';

// Each screen is downloaded only when it is opened (the frame shows a spinner meanwhile).
const Home = lazy(() => import('./pages/Home.jsx'));
const LevelCheck = lazy(() => import('./pages/check/LevelCheck.jsx'));
const CheckResult = lazy(() => import('./pages/check/CheckResult.jsx'));
const Stair = lazy(() => import('./pages/Stair.jsx'));
const StepPage = lazy(() => import('./pages/step/StepPage.jsx'));
const Words = lazy(() => import('./pages/Words.jsx'));
const WordShelf = lazy(() => import('./pages/WordShelf.jsx'));
const Leaderboard = lazy(() => import('./pages/Leaderboard.jsx'));
const Reminders = lazy(() => import('./pages/Reminders.jsx'));
const Practice = lazy(() => import('./pages/practice/Practice.jsx'));
const PracticeRun = lazy(() => import('./pages/practice/PracticeRun.jsx'));
const Mock = lazy(() => import('./pages/mock/Mock.jsx'));
const Results = lazy(() => import('./pages/results/Results.jsx'));
const Coach = lazy(() => import('./pages/coach/Coach.jsx'));
const Games = lazy(() => import('./pages/games/Games.jsx'));
const PenaltyShootout = lazy(() => import('./pages/games/PenaltyShootout.jsx'));
const MarketDay = lazy(() => import('./pages/games/MarketDay.jsx'));
const TugOfWar = lazy(() => import('./pages/games/TugOfWar.jsx'));
const HarbourRace = lazy(() => import('./pages/games/HarbourRace.jsx'));
const CityDrive = lazy(() => import('./pages/games/CityDrive.jsx'));
const JobInterview = lazy(() => import('./pages/games/JobInterview.jsx'));
const Airport = lazy(() => import('./pages/games/Airport.jsx'));
const RapidFire = lazy(() => import('./pages/games/RapidFire.jsx'));
const PictureDetective = lazy(() => import('./pages/games/PictureDetective.jsx'));
const StoryBuilder = lazy(() => import('./pages/games/StoryBuilder.jsx'));
const DebateArena = lazy(() => import('./pages/games/DebateArena.jsx'));
const ShadowingStudio = lazy(() => import('./pages/games/ShadowingStudio.jsx'));
const FixTheSentence = lazy(() => import('./pages/games/FixTheSentence.jsx'));


export default function SpeakingApp() {
  return (
    <Routes>
      <Route element={<SpeakingShell />}>
        <Route index element={<Home />} />
        <Route path="check" element={<LevelCheck />} />
        <Route path="check/result" element={<CheckResult />} />
        <Route path="stair" element={<Stair />} />
        <Route path="step/:id/*" element={<StepPage />} />
        <Route path="practice" element={<Practice />} />
        <Route path="practice/:part/:id" element={<PracticeRun />} />
        <Route path="mock/*" element={<Mock />} />
        <Route path="words" element={<Words />} />
        <Route path="words/:shelf" element={<WordShelf />} />
        <Route path="games" element={<Games />} />
        <Route path="games/penalty" element={<PenaltyShootout />} />
        <Route path="games/market" element={<MarketDay />} />
        <Route path="games/tug" element={<TugOfWar />} />
        <Route path="games/harbour" element={<HarbourRace />} />
        <Route path="games/city" element={<CityDrive />} />
        <Route path="games/interview" element={<JobInterview />} />
        <Route path="games/airport" element={<Airport />} />
        <Route path="games/rapid" element={<RapidFire />} />
        <Route path="games/detective" element={<PictureDetective />} />
        <Route path="games/story" element={<StoryBuilder />} />
        <Route path="games/debate" element={<DebateArena />} />
        <Route path="games/shadow" element={<ShadowingStudio />} />
        <Route path="games/fix" element={<FixTheSentence />} />
        <Route path="results" element={<Results />} />
        <Route path="coach" element={<Coach />} />
        <Route path="reminders" element={<Reminders />} />
        <Route path="leaderboard" element={<Leaderboard />} />
        <Route path="*" element={<Navigate to={ZS} replace />} />
      </Route>
    </Routes>
  );
}
