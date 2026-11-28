// How he talks with her relatives: the words for "I" and "you" in every pattern sentence and
// example, kept here only. The data files build their sentences from these with template
// literals (`${A.me} chào ${A.you} ạ`), so one edit here changes every sentence.
//
// The default is talking to older relatives of her parents' generation: he calls himself con
// and calls them cô (a woman) and chú (a man), together cô chú. If they turn out to be older
// than his own parents, it is bác.
//   me     what he calls himself
//   you    the two of them together; youF one woman, youM one man
//   youSv  the Swedish for `you` (ni: more than one person)

export const ADDRESS = { me: 'con', you: 'cô chú', youF: 'cô', youM: 'chú', youSv: 'ni' };
