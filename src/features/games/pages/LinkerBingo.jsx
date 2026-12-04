import { useEffect, useRef, useState } from 'react';
import ExamRunner from '../../speaking/components/ExamRunner.jsx';
import GameResult from '../components/GameResult.jsx';
import GameShell from '../components/GameShell.jsx';
import { PART1_2 } from '../../speaking/data/part1_2.js';
import { BINGO_LINKERS } from '../../words/data/phrases.js';
import { pick, shuffle } from '../../../shared/lib/steps.js';
import { phrasesUsed } from '../../speaking/lib/metrics.js';
import { useT } from '../../../i18n/index.js';
import { sfx } from '../../../shared/lib/sound.js';
import { Button } from '../../speaking/ui/controls.jsx';

const LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

function newGame() {
  const set = pick(PART1_2);
  return {
    set,
    board: shuffle(BINGO_LINKERS).slice(0, 9),
    step: {
      part: '1.2',
      questionId: `${set.id}-q4`,
      questionText: `Describe and compare the two pictures (${set.title}). What do you see in these pictures?`,
      label: 'Linker Bingo',
      prompt: 'Describe and compare these two pictures.',
      image: set.image,
      setTitle: set.title,
      tts: 'Look at the pictures. Describe and compare them.',
      prep: 10,
      speak: 60,
    },
  };
}

function check(board, text) {
  const used = new Set(phrasesUsed(text, board));
  const hit = board.map((w) => used.has(w));
  return { hit, count: hit.filter(Boolean).length, lines: LINES.filter((l) => l.every((i) => hit[i])).length };
}

function Board({ board, text, live = false }) {
  const t = useT();
  const { hit, count, lines } = check(board, text);
  const prev = useRef({ count: 0, lines: 0 });
  useEffect(() => {
    if (live) {
      if (lines > prev.current.lines) sfx('win');
      else if (count > prev.current.count) sfx('pop');
    }
    prev.current = { count, lines };
  }, [count, lines, live]);

  return (
    <div>
      <div className="bingo">
        {board.map((w, i) => (
          <div key={w} className={`bingo__cell ${hit[i] ? 'bingo__cell--on' : ''}`}>
            {w}
          </div>
        ))}
      </div>
      {lines > 0 && <p className="bingo__win">{t('BINGO × {n}!', { n: lines })}</p>}
    </div>
  );
}

export default function LinkerBingo() {
  const t = useT();
  const [game, setGame] = useState(newGame);
  const [round, setRound] = useState(0);

  return (
    <GameShell id="bingo" how={t('Compare the two pictures for 1 minute and use the phrases on your card. When you finish, every phrase you used fills its square. Get a full line for BINGO!')}>
      <ExamRunner
        key={round}
        steps={[game.step]}
        mode="game"
        title={t('Your bingo card')}
        intro={<Board board={game.board} text="" />}
        liveExtra={(text, phase) => <Board board={game.board} text={text} live={phase === 'speak'} />}
        renderExtra={(results) => {
          const said = results[0].row.transcript || '';
          const { count, lines } = check(game.board, said);
          const stars = lines >= 2 ? 3 : lines === 1 ? 2 : count >= 3 ? 1 : 0;
          return (
            <GameResult game="bingo" score={count * 100 + lines * 300} stars={stars} title={lines ? t('BINGO × {n}!', { n: lines }) : t('{n} of 9 phrases', { n: count })} detail={{ set: game.set.id, count, lines }}>
              <Board board={game.board} text={said} />
              <p className="gm-muted">
                {!said ? t('We could not get the words of your answer, so the card could not be checked.') : count >= 5 ? t('Excellent linking!') : t('Try to use “whereas”, “while” and “both” next time.')}
              </p>
              <div className="gm-btns">
                <Button
                  icon="refresh"
                  onClick={() => {
                    setGame(newGame());
                    setRound(round + 1);
                  }}
                >
                  {t('New card')}
                </Button>
              </div>
            </GameResult>
          );
        }}
      />
    </GameShell>
  );
}
