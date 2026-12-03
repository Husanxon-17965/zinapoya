// supabase/seed/writing_bank.json → rows shaped like the writing_tasks table (+ writing_samples).
/** The seed JSON → database-shaped rows (also used by the tests). */
export function rowsFromSeed(seed) {
  const one = (t) =>
    t.email !== undefined
      ? {
          id: t.id,
          grp: '1',
          n: Number(t.n),
          title: t.title,
          genre: null,
          intro: t.role,
          from_name: t.from,
          input: t.email,
          task11: t.task11,
          task12: t.task12,
          instruction: null,
          points: t.points,
          writing_samples: ['1.1', '1.2'].flatMap((part) =>
            ['b', 'c1'].filter((l) => t.samples[part][l]).map((level) => ({ part, level, body: t.samples[part][level].text, words: t.samples[part][level].words })),
          ),
        }
      : {
          id: t.id,
          grp: '2',
          n: Number(t.n),
          title: t.title,
          genre: t.genre,
          intro: t.context,
          from_name: null,
          input: t.question,
          task11: null,
          task12: null,
          instruction: t.instruction,
          points: [],
          writing_samples: ['b', 'c1'].filter((l) => t.samples[l]).map((level) => ({ part: '2', level, body: t.samples[level].text, words: t.samples[level].words })),
        };
  return [...seed.part1, ...seed.part2].map(one);
}
