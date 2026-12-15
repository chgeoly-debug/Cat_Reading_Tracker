/** 받침에 맞는 조사: josa("아빠", "이", "가") → "아빠가", josa("첫째", "이", "가") → "첫째가" */
export function josa(word: string, withBatchim: string, withoutBatchim: string): string {
  const code = word.charCodeAt(word.length - 1) - 0xac00;
  const has = code >= 0 && code <= 11171 && code % 28 !== 0;
  return word + (has ? withBatchim : withoutBatchim);
}

/** '(으)로': 받침이 없거나 ㄹ 받침이면 "로" (마을로 · 도서관으로) */
export function josaRo(word: string): string {
  const code = word.charCodeAt(word.length - 1) - 0xac00;
  const jong = code >= 0 && code <= 11171 ? code % 28 : 0;
  return word + (jong === 0 || jong === 8 ? "로" : "으로");
}
