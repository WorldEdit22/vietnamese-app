// Helper for the no-Turkish tests (not a test file itself).
// A word counts as Turkish if it has a letter that neither Swedish nor Vietnamese uses
// (ı İ ş Ş ğ Ğ ç Ç ü Ü), or if it is one of a few common Turkish words. Swedish words that look
// Turkish ("var", "her") are left out on purpose.

const LETTERS = /[ıİşŞğĞçÇüÜ]/u;
const COMMON = new Set('ve bir için değil yok gibi çok daha ama veya'.split(' '));

// The Turkish words found in `text`.
export function turkishWords(text) {
  return String(text)
    .split(/[^\p{L}]+/u)
    .filter((t) => t && (LETTERS.test(t) || COMMON.has(t.toLowerCase())))
    .map((t) => t.toLowerCase());
}
