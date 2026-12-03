// What a green ("good") mark is about. Used for the student's own text (strengths) and for explained samples.
// cls = the underline colour: blue = words, ink = grammar structures, cherry = linking, green = style / ideas / task.
export const KINDS = {
  vocabulary: { label: 'Good vocabulary', short: 'Vocabulary', cls: 'k-vocab' },
  structure: { label: 'Strong structure', short: 'Structure', cls: 'k-struct' },
  linking: { label: 'Good linking', short: 'Linking', cls: 'k-link' },
  register: { label: 'Right style', short: 'Style', cls: 'k-good' },
  idea: { label: 'Clear idea', short: 'Ideas', cls: 'k-good' },
  task: { label: 'Task point covered', short: 'Task', cls: 'k-good' },
};
export const kindOf = (k) => KINDS[k] || KINDS.idea;
