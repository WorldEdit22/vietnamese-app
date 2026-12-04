// Helper for the Vietnamese checks (not a test file itself): the Northern words the South says
// otherwise, the words never said to an older relative, the syllable search, the letter check
// and the guess at an older relative's line to him. Used by the word and pattern tests
// (content.test.js) and the book's (bok.test.js).

import { ADDRESS as A } from '../data/address.js';

// Northern words with a different Southern word (the South says ly, muỗng, chén, heo, bắp,
// thơm / khóm, ba, dạ, ốm, nón, mền, xe hơi, trái cây; đó, nha, chụp hình, vậy hả; chiên,
// đậu hũ, chả lụa, bột ngọt, dưa leo, xà bông, máy lạnh, thắp nhang, đám hỏi, lì xì; ngàn, dơ,
// trễ, nhà thuốc; quẹo, kẹt xe, bóp kèn, mắc, khuyến mãi, áo thun, kính mát, phô mai).
// sắn stays out: in the South củ sắn is jicama, and bột sắn dây is said everywhere. ốm must
// never be here: in the South it means thin (the North's gầy), while the North uses it for ill
// (the South's bệnh). đắt is here because the South says mắc; it lives on in the South only in
// set phrases such as đắt hàng (selling well), which no word uses.
// They may appear only in a word's `north`, in notes and in the book's Swedish prose. Later
// content tasks add the cases they meet.
export const NORTH_ONLY = [
  'cốc', 'thìa', 'bát', 'lợn', 'ngô', 'dứa', 'bố', 'vâng', 'gầy', 'mũ', 'chăn', 'ô tô', 'hoa quả',
  'đấy', 'nhé', 'chụp ảnh', 'thế à',
  'rán', 'đậu phụ', 'giò lụa', 'mì chính', 'dưa chuột', 'xà phòng', 'điều hòa', 'thắp hương',
  'ăn hỏi', 'tiền mừng tuổi',
  'nghìn', 'bẩn', 'muộn', 'hiệu thuốc',
  'rẽ', 'tắc đường', 'bấm còi', 'đắt', 'khuyến mại', 'áo phông', 'kính râm', 'pho mát',
];
// Never said to an older relative.
export const ELDER_FORBIDDEN = ['tôi', 'bạn', 'tao', 'mày'];
// bạn as a noun (girlfriend, friends) is fine: these are taken out before the check.
export const BAN_NOUNS = ['bạn gái', 'bạn trai', 'bạn bè', 'bạn thân', 'người bạn'];

// Whole syllables, lower case. Letters, digits and _ stay, so a gap (___ or a template's
// {w}) keeps two syllables apart.
export const syllables = (s) => String(s).toLocaleLowerCase('vi').split(/[^\p{L}\p{N}_]+/u).filter(Boolean);
const startsAt = (syl, seq, i) => seq.every((x, j) => syl[i + j] === x);
export const gaps = (s) => String(s).replace(/\{[^}]*\}/g, ' _ ');

// The entries of `list` found in `text` as whole syllables (a multi-syllable entry as a
// sequence), after every sequence in `skip` is taken out.
export function syllableHits(text, list, skip = []) {
  const syl = syllables(gaps(text));
  for (const seq of skip.map(syllables)) {
    for (let i = 0; i + seq.length <= syl.length; i++) if (startsAt(syl, seq, i)) syl.splice(i, seq.length, '_');
  }
  return list.filter((entry) => {
    const seq = syllables(entry);
    return syl.some((_, i) => startsAt(syl, seq, i));
  });
}

// The labels that end the Swedish of an older relative's line to him, in the book and in the
// patterns: anything unlabelled is his own, said to an older relative.
export const BY_ELDERS = ['(en äldre frågar dig)', '(en äldre säger till dig)'];

// An older relative's line to him: it ends by calling him A.me, after a closing little word or a
// comma (Vô nhà đi con! Không sao đâu, con.), or it asks about him, A.me as "you", without ạ.
// His own questions to the elders always end in ạ. A.me last after anything else is him as
// "me" (ba má con, cao hơn con). A template's gaps are left as gaps.
const CLOSING = ['đi', 'nha', 'nghen', 'nè', 'ơi', 'không', 'chưa', 'hả', 'vậy', 'đâu', 'thôi', 'hen', 'à', 'mà'];
export const toHim = (vi) => {
  const text = gaps(vi);
  const syl = syllables(text);
  const me = syllables(A.me);
  const lastIsMe = startsAt(syl.slice(-me.length), me, 0);
  const afterComma = text.includes(',') ? syllables(text.slice(text.lastIndexOf(',') + 1)) : [];
  const callsHim = lastIsMe && (CLOSING.includes(syl.at(-me.length - 1)) || afterComma.join(' ') === me.join(' '));
  const asksHim = text.trim().endsWith('?') && syllableHits(text, [A.me]).length > 0 && !syllableHits(text, ['ạ', 'dạ']).length;
  return callsHim || asksHim;
};

// The Vietnamese alphabet (no f, j, w, z) with its vowel marks and the five tone marks, precomposed.
const TONES = ['', '̀', '́', '̉', '̃', '̣'];
const LETTERS = new Set([...'bcdđghklmnpqrstvx', ...[...'aăâeêioôơuưy'].flatMap((v) => TONES.map((t) => (v + t).normalize('NFC')))]);
const NOT_A_LETTER = /[\s\d.,!?…:;'"()\-–_/%]/u;
// The characters of `s` that are neither Vietnamese letters nor punctuation.
export const foreign = (s) => [...s].filter((c) => !LETTERS.has(c.toLocaleLowerCase('vi')) && !NOT_A_LETTER.test(c));
// Loanwords everyone in Vietnam says and spells this way, though they need f, j, w or z.
// Each one is listed here on purpose; anything else with those letters is a mistake. Zalo is
// the app the families call and write in.
export const LOANWORDS = ['wifi', 'Zalo'];
const withoutLoanwords = (s) => String(s).replace(new RegExp(`(?<![\\p{L}])(?:${LOANWORDS.join('|')})(?![\\p{L}])`, 'giu'), ' ');
export const foreignIn = (s) => foreign(withoutLoanwords(s));
