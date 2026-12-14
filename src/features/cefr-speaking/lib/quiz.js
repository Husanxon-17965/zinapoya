// The quick quiz at the end of a "Learn words" step.
/** 6 quiz questions: "Which word means …?" with the right word and 2 others from the set. */
export function buildQuiz(words, seed = 1) {
  return words.map((w, i) => {
    const others = words.filter((x) => x.id !== w.id);
    // Two wrong options that change from question to question, so nobody can guess by elimination.
    const picks = [w, others[(2 * i + seed) % others.length], others[(2 * i + seed + 2) % others.length]];
    const turn = (i + seed) % 3; // the right answer is not always in the same place
    const options = [...picks.slice(turn), ...picks.slice(0, turn)];
    return { id: w.id, meaning: w.meaning, answer: w.text, options: options.map((o) => o.text) };
  });
}
