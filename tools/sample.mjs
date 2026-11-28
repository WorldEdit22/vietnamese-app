// Prints generated example sentences for proofreading: Vietnamese | Swedish.
// Usage: node tools/sample.mjs [wordsPerTemplate] [patternId,patternId,...]
import { WORDS } from '../data/words.js';
import { PATTERNS } from '../data/patterns.js';
import { fill, fits } from '../js/combine.js';

const per = Number(process.argv[2] || 4);
const only = process.argv[3]?.split(',');

for (const p of PATTERNS) {
  if (only && !only.includes(p.id)) continue;
  for (const v of p.variants) {
    const slot = v.slot || p.slot;
    const words = WORDS.filter((w) => fits(slot, w));
    if (!v.t.length || !words.length) continue;
    const step = Math.max(1, Math.floor(words.length / per));
    const picked = words.filter((_, i) => i % step === 0).slice(0, per);
    console.log(`\n## ${p.id} — ${v.vi}`);
    for (const [vi, sv] of v.t) {
      for (const w of picked) {
        const r = fill({ vi, sv }, w);
        console.log(`  ${r.vi.padEnd(44)} ${r.sv}`);
      }
    }
  }
}
