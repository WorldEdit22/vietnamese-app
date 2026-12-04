// Prints generated example sentences for proofreading: Vietnamese | Swedish.
// Usage: node tools/sample.mjs [wordsPerTemplate] [patternId,patternId,...]
// tools/review.mjs picks its sample sentences with sampleWords too.
import { WORDS } from '../data/words.js';
import { PATTERNS } from '../data/patterns.js';
import { fill, fits } from '../js/combine.js';

// `per` of the words that fit `slot`, spread evenly over the word list (most useful first):
// the first fitting word, then every step-th. The same every time.
export function sampleWords(slot, words, per) {
  const fitting = words.filter((w) => fits(slot, w));
  const step = Math.max(1, Math.floor(fitting.length / per));
  return fitting.filter((_, i) => i % step === 0).slice(0, per);
}

// Run directly, not imported by tools/review.mjs.
if (import.meta.main ?? process.argv[1]?.endsWith('sample.mjs')) {
  const per = Number(process.argv[2] || 4);
  const only = process.argv[3]?.split(',');

  for (const p of PATTERNS) {
    if (only && !only.includes(p.id)) continue;
    for (const v of p.variants) {
      const picked = sampleWords(v.slot || p.slot, WORDS, per);
      if (!v.t.length || !picked.length) continue;
      console.log(`\n## ${p.id} — ${v.vi}`);
      for (const [vi, sv] of v.t) {
        for (const w of picked) {
          const r = fill({ vi, sv }, w);
          console.log(`  ${r.vi.padEnd(44)} ${r.sv}`);
        }
      }
    }
  }
}
