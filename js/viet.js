// Vietnamese forms a template asks for. Vietnamese words never change their form; a noun
// only takes a classifier in front when it is counted or served (con chó, cái muỗng,
// trái xoài, ly cà phê). Pure functions.
//
// viForm(word, form) — form is one of:
//   ''    as written                                    chó
//   cl    the classifier phrase: cl + word              con chó, ly nước
//         (the word alone when it has no classifier)
//   mot   counted once: một + cl + word                 một con chó, một ngày
//         (the word alone for a mass noun m: nước, cà phê)
//
// Word fields: vi; cl, the classifier (for a mass noun: the container it is served in,
// such as ly or chén); m, a mass noun that is never counted.
//
// capVi(s): the first letter as a capital, with its marks (đi chợ → Đi chợ).
// compareVi(a, b): Vietnamese alphabet order, for sort (a ă â b c d đ e ê … o ô ơ … u ư …).

const FORMS = {
  '': (w) => w.vi,
  cl: (w) => (w.cl ? `${w.cl} ${w.vi}` : w.vi),
  mot: (w) => (w.m ? w.vi : `một ${w.cl ? `${w.cl} ` : ''}${w.vi}`),
};

export function viForm(word, form = '') {
  const f = FORMS[form];
  if (!f) throw new Error(`Unknown Vietnamese form "${form}"`);
  return f(word);
}

export const capVi = (s) => (s ? s[0].toLocaleUpperCase('vi') + s.slice(1) : s);

export const compareVi = (a, b) => a.localeCompare(b, 'vi');
