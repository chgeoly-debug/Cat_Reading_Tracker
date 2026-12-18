// ─────────────────────────────────────────────
// 🎙️ AI 사서 인터뷰 (초등 3학년 맞춤 4단계) — 서버·화면이 같이 쓰는 규칙
//  turn 1 : 핵심 사건·줄거리를 묻는 첫 질문
//  turn 2 : 1번 답을 받아 인물의 감정 변화·행동 이유를 묻는 꼬리 질문
//  turn 3 : "만약 네가 주인공이라면?" 생각을 넓히는 질문
//  turn 4 : 1~3번 대화를 모아 3단 독후감(① 줄거리와 중심 사건 ② 마음이 움직인 이유 ③ 나의 상상과 다짐)
//           + 부모님 대화 팁 1줄
// LLM 키가 없거나 응답이 이상하면 아래 '로컬 사서'가 같은 형식으로 대신 답합니다.
// 이 파일은 순수 함수만 있어서 서버(api/book-interview)와 화면 어디서든 쓸 수 있어요.
// ─────────────────────────────────────────────

import type { Genre, InterviewTurn, StructuredEssay } from "./types";

export const INTERVIEW_QUESTION_TURNS = 3;
/** 글자 수 제한 (요청·저장 공통) */
export const ANSWER_MAX = 300;
export const ESSAY_PART_MAX = 400;

export type InterviewAction = "question" | "essay" | "polish";

export interface InterviewBook {
  title: string;
  genre: Genre;
  rating: number;
}

export interface InterviewRequest {
  action: InterviewAction;
  /** question: 1~3 */
  turn?: number;
  book: InterviewBook;
  characterId: string;
  history: InterviewTurn[];
  /** polish: 다듬을 독후감 */
  essay?: Pick<StructuredEssay, "summary" | "deepThought" | "myOpinion">;
}

export type InterviewResponse =
  | { kind: "question"; turn: number; question: string; source: "ai" | "local" }
  | { kind: "essay"; essay: StructuredEssay; parentConversationTip: string; source: "ai" | "local"; /** 마지막 대답에 주는 사서의 맺음 피드백 (essay 일 때만) */ feedback?: string };

/** 독후감 목표 길이 (세 문단 합, 띄어쓰기 포함) */
export const ESSAY_TARGET_MIN = 250;
export const ESSAY_TARGET_MAX = 350;

// ── 사서 캐릭터 말투 ─────────────────────────────

export interface LibrarianVoice {
  name: string;
  /** 짧은 부름말 (모모, 부박사 …) */
  short: string;
  /** LLM 에게 주는 말투 설명 */
  style: string;
  /** 로컬 사서: 칭찬 한마디 */
  praise: string[];
  /** 로컬 사서: 첫인사 */
  hello: (title: string) => string;
  /** 로컬 사서: 3번째(상상) 질문 앞에 붙는 말 */
  cheer: string;
  /** 로컬 사서: 마지막 대답 뒤 맺음 인사 */
  wrap: string;
}

const VOICES: Record<string, LibrarianVoice> = {
  momo: {
    name: "치즈냥 모모",
    short: "모모",
    style: "다정하고 명랑한 아기 고양이. 반말로 상냥하게 말하고 가끔 문장 끝에 '냥'을 붙인다(한 문장에 한 번 이하).",
    praise: ["우와, 정말 잘 기억하고 있다냥!", "멋진 생각이다냥! 모모 꼬리가 살랑살랑해.", "역시 책을 꼼꼼히 읽었구나냥!"],
    hello: (t) => `『${t}』 다 읽었구나! 모모랑 책 이야기 나눠 볼래냥?`,
    cheer: "이번엔 상상 놀이다냥!",
    wrap: "세 가지 대답이 이어져서 멋진 독후감이 됐다냥!",
  },
  "owl-dr-bu": {
    name: "부엉이 부박사",
    short: "부박사",
    style: "지혜롭고 차분한 부엉이 박사님. '~구나', '~란다' 같은 따뜻한 말투로, 아이의 생각을 탐구하듯 궁금해한다.",
    praise: ["호오, 아주 날카로운 관찰이로구나!", "훌륭하구나. 박사도 미처 생각 못 한 점이란다.", "부엉! 생각을 차근차근 잘 정리했구나."],
    hello: (t) => `『${t}』${eulReul(t)} 다 읽었다니 대단하구나. 부박사와 함께 생각을 탐구해 보자꾸나.`,
    cheer: "자, 이번엔 상상의 날개를 펴 보자꾸나.",
    wrap: "세 대답을 이어 보니 생각이 한 계단씩 깊어졌구나. 참 훌륭하단다.",
  },
  "dragon-coco": {
    name: "아기용 코코",
    short: "코코",
    style: "씩씩하고 호기심 많은 아기 용. 신나는 반말로 말하고 '와!' 같은 감탄을 자주 한다.",
    praise: ["와! 코코 가슴이 두근두근해!", "최고야! 이야기 불꽃이 활활 타오른다!", "우와, 진짜 멋진 대답이야!"],
    hello: (t) => `와! 『${t}』 다 읽었어? 코코한테 이야기 들려줘!`,
    cheer: "이번엔 상상 놀이야!",
    wrap: "와! 세 대답이 이어져서 이야기 불꽃이 완성됐어!",
  },
  tori: {
    name: "레서판다 토리",
    short: "토리",
    style: "차분하고 섬세한 꼬마 화가 레서판다. 부드러운 반말로 장면을 그림처럼 떠올리게 돕는다.",
    praise: ["그 장면이 그림처럼 떠오른다!", "섬세하게 잘 느꼈구나. 토리 붓이 춤추고 싶대.", "참 따뜻한 생각이야."],
    hello: (t) => `『${t}』 다 읽었구나. 토리랑 이야기를 한 장면씩 그려 볼까?`,
    cheer: "이번엔 마음속에 그림을 그려 보자.",
    wrap: "세 대답을 이어 그리니 한 폭의 그림 같은 독후감이 됐어.",
  },
  lumi: {
    name: "책갈피 정령 루미",
    short: "루미",
    style: "반짝이는 책갈피 정령. 신비롭고 다정한 반말로, 아이의 기억을 책갈피처럼 소중히 꽂아 준다.",
    praise: ["반짝반짝! 그 생각, 루미가 책갈피에 꽂아 둘게.", "정말 소중한 기억이야, 반짝!", "와, 마음이 빛나는 대답이야."],
    hello: (t) => `『${t}』 마지막 장까지 왔구나. 루미랑 기억을 하나씩 꺼내 볼까? 반짝!`,
    cheer: "이번엔 반짝 상상을 해 볼까?",
    wrap: "세 대답을 책갈피처럼 차곡차곡 꽂아서 독후감을 만들었어, 반짝!",
  },
};

export function voiceOf(characterId: string): LibrarianVoice {
  return VOICES[characterId] ?? VOICES.momo;
}

// ── 글 다듬기 도우미 ─────────────────────────────

/** 받침 있는지 */
function hasBatchim(word: string): boolean {
  const ch = word.trim().replace(/[』」"')\]\s.!?~]+$/u, "");
  const code = ch.charCodeAt(ch.length - 1) - 0xac00;
  return code >= 0 && code <= 11171 && code % 28 !== 0;
}
const eunNeun = (w: string) => (hasBatchim(w) ? "은" : "는");
const eulReul = (w: string) => (hasBatchim(w) ? "을" : "를");

/** 음성 인식 결과 정리: 공백 정리, 같은 말 반복 줄이기, 길이 제한 */
export function cleanSpeech(text: string, max = ANSWER_MAX): string {
  return text
    .replace(/\s+/g, " ")
    .replace(/(\S+)( \1){2,}/g, "$1") // "그래서 그래서 그래서" → "그래서"
    .trim()
    .slice(0, max);
}

/**
 * 음성 인식에서 자주 생기는 띄어쓰기 실수를 가볍게 고침 (독후감 문장에만 씀)
 *  "토끼가낮잠을" → "토끼가 낮잠을", "방심한거 같다" → "방심한 거 같다"
 *  확실한 경우만 고치고, 애매하면 그대로 둠
 */
export function fixSpacing(text: string): string {
  return text
    .split(" ")
    .map((w) => {
      if (w.length < 5) return w;
      // 두 글자 이상 낱말 + 조사(가·를·을·에서·에게·한테) 뒤에 두 글자 이상이 바로 붙은 경우
      const m = w.match(/^([가-힣]{2,}?(?:에서|에게|한테|가|를|을))([가-힣]{2,})$/u);
      return m ? `${m[1]} ${m[2]}` : w;
    })
    .join(" ")
    .replace(/([가-힣])(거|것) ?(같)/gu, "$1 $2 $3")
    .replace(/([가-힣])는사이/gu, "$1는 사이")
    .replace(/\s+/g, " ")
    .trim();
}

/** 말하듯 쓴 답(반말·존댓말)을 독후감 문장(~다.)으로. 바꿀 수 없으면 null */
export function toWrittenSentence(raw: string): string | null {
  let s = cleanSpeech(raw).replace(/[.!?~…ㅋㅎ\s]+$/u, "");
  if (!s) return null;
  s = s.replace(/요$/u, "");
  const rules: [RegExp, string][] = [
    [/(했|됐|봤|왔|갔|줬|났|졌|웠|렀|였|았|었|겠)어$/u, "$1다"],
    [/(했|됐|봤|왔|갔|줬|났|졌|웠|렀|였|았|었)지$/u, "$1다"],
    [/(했|됐|봤|왔|갔|줬|났|졌|웠|렀|였|았|었)음$/u, "$1다"],
    [/ ?(거야|거예|거에)$/u, " 것이다"],
    [/(이)?야$/u, "이다"],
    [/(있|없|같|좋|싫|싶|많|적|크|작)어$/u, "$1다"],
    [/(있|없|같|좋|싫|싶|많|적)아$/u, "$1다"],
    [/해$/u, "한다"],
    [/돼$/u, "된다"],
    [/할래$/u, "하고 싶다"],
    [/(을|ㄹ) ?것 같아$/u, "것 같다"],
    [/(이|가)에$/u, "$1다"],
  ];
  for (const [re, to] of rules) if (re.test(s)) return s.replace(re, to) + ".";
  if (/다$/u.test(s)) return s + ".";
  return null;
}

/** 답을 문장으로 바꾸거나, 안 되면 따옴표로 감싸 문장 틀에 넣음 */
function sentence(answer: string, quoted: (q: string) => string): string {
  const cut = fixSpacing(cleanSpeech(answer, 140));
  return toWrittenSentence(cut) ?? quoted(cut.replace(/[.!?~]+$/u, ""));
}

/** 답에서 짧은 핵심 구절 (꼬리 질문에서 되짚기용) */
export function keyPhrase(answer: string, max = 16): string {
  const s = cleanSpeech(answer).replace(/[.!?~…]+$/u, "");
  if (s.length <= max) return s;
  const cut = s.slice(0, max);
  const sp = cut.lastIndexOf(" ");
  return (sp > 6 ? cut.slice(0, sp) : cut) + "…";
}

const GENRE_WORD: Record<Genre, string> = { SCIENCE: "과학", LITERATURE: "동화", HISTORY: "역사", ART: "예술", ETC: "" };
const GENRE_BOOK: Record<Genre, string> = { SCIENCE: "과학 책", LITERATURE: "동화책", HISTORY: "역사 책", ART: "예술 책", ETC: "" };

// ── 로컬 사서: 질문 ─────────────────────────────

const pick = <T,>(list: T[], seed: string): T => {
  let h = 0;
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return list[h % list.length];
};

export function localQuestion(turn: number, book: InterviewBook, characterId: string, history: InterviewTurn[]): string {
  const v = voiceOf(characterId);
  const t = book.title.trim() || "이 책";
  const prev = history.find((h) => h.turn === turn - 1)?.answer ?? "";
  const praise = pick(v.praise, `${t}:${turn}:${prev}`);
  const echo = prev ? `'${keyPhrase(prev)}' 이야기, 잘 들었어. ` : "";

  if (turn <= 1) {
    const q: Record<Genre, string> = {
      SCIENCE: `이 책에서 새로 알게 된 사실 중에 가장 신기했던 건 뭐야? 무엇이 어떻게 되는지 말해 줄래?`,
      LITERATURE: `이 이야기에서 가장 중요한 사건은 뭐였어? 누가, 어떤 일을 겪었는지 말해 줄래?`,
      HISTORY: `이 책에는 어떤 사람이나 사건이 나왔어? 그때 무슨 일이 있었는지 말해 줄래?`,
      ART: `이 책에서 가장 기억에 남는 장면이나 그림은 뭐야? 어떤 장면이었는지 말해 줄래?`,
      ETC: `이 책은 어떤 내용이었어? 가장 기억에 남는 부분을 말해 줄래?`,
    };
    return `${v.hello(t)} ${q[book.genre]}`;
  }
  if (turn === 2) {
    const q: Record<Genre, string> = {
      SCIENCE: `왜 그런 일이 일어난다고 생각해? 그걸 알게 됐을 때 너는 어떤 기분이 들었어?`,
      LITERATURE: `그 일이 생겼을 때 주인공은 어떤 마음이었을까? 왜 그렇게 행동했는지도 생각해 볼래?`,
      HISTORY: `그 사람은 왜 그런 선택을 했을까? 그때 그 사람의 마음은 어땠을 것 같아?`,
      ART: `그 장면을 보고 어떤 느낌이 들었어? 왜 그런 느낌이 들었는지 말해 줄래?`,
      ETC: `그 부분을 읽을 때 어떤 마음이 들었어? 왜 그런 마음이 들었는지 말해 줄래?`,
    };
    return `${praise} ${echo}${q[book.genre]}`;
  }
  const q: Record<Genre, string> = {
    SCIENCE: `만약 네가 과학자라면, 이걸 가지고 어떤 실험이나 발명을 해 보고 싶어?`,
    LITERATURE: `만약 네가 주인공이라면 그때 어떻게 했을 것 같아? 이야기가 어떻게 달라졌을까?`,
    HISTORY: `만약 네가 그 시대에 살았다면 어떻게 했을 것 같아? 그 이유도 알려 줘!`,
    ART: `만약 네가 이 책을 만든 사람이라면 어떤 장면을 더 넣고 싶어?`,
    ETC: `만약 네가 이 책 속에 들어간다면 무엇을 해 보고 싶어?`,
  };
  return `${praise} ${prev ? `'${keyPhrase(prev)}'라고 생각했구나. ` : ""}${v.cheer} ${q[book.genre]}`.replace(/\s+/g, " ").trim();
}

// ── 로컬 사서: 마지막 대답 피드백 ───────────────────

/** 3번째 대답을 콕 집어 칭찬하고, 1~3번 대답 전체를 이어 주는 맺음말 */
export function localFeedback(book: InterviewBook, characterId: string, history: InterviewTurn[]): string {
  const v = voiceOf(characterId);
  const a = (n: number) => history.find((h) => h.turn === n)?.answer?.trim() ?? "";
  const praise = pick(v.praise, `${book.title}:wrap:${a(3)}`);
  const third = a(3) ? `'${keyPhrase(fixSpacing(a(3)))}'라는 상상, 정말 너다운 생각이야.` : "";
  const link =
    a(1) && a(2)
      ? `'${keyPhrase(fixSpacing(a(1)), 12)}' 이야기에서 시작해서, '${keyPhrase(fixSpacing(a(2)), 12)}'라는 마음을 지나, 나라면 어떻게 할지까지 생각했구나.`
      : "책 내용부터 내 생각까지 차근차근 잘 이야기해 줬어.";
  return `${praise} ${third} ${link} ${v.wrap}`.replace(/\s+/g, " ").trim();
}

// ── 로컬 사서: 3단 독후감 ─────────────────────────

export function joinEssay(e: Pick<StructuredEssay, "summary" | "deepThought" | "myOpinion">): string {
  return [e.summary, e.deepThought, e.myOpinion].map((s) => s.trim()).filter(Boolean).join("\n\n");
}

const FEELING_BY_RATING = ["", "조금 어려웠지만 끝까지 읽어서 뿌듯했다.", "생각보다 재미있는 부분이 있었다.", "읽는 내내 재미있었다.", "정말 재미있어서 책장을 넘기는 손이 바빴다.", "지금까지 읽은 책 중에서 손꼽히게 재미있었다."];

export function localEssay(book: InterviewBook, history: InterviewTurn[]): { essay: StructuredEssay; parentConversationTip: string } {
  const t = book.title.trim() || "이 책";
  const a = (n: number) => history.find((h) => h.turn === n)?.answer?.trim() ?? "";
  const g = GENRE_BOOK[book.genre];
  const intro = `『${t}』${eunNeun(t)} ${g ? `${g}이다` : "내가 고른 책이다"}.`;

  const s1 = a(1)
    ? sentence(a(1), (q) => `이 책에서 가장 기억에 남는 일은 "${q}"라는 부분이다.`)
    : "이 책에는 기억에 남는 사건이 여러 가지 나온다.";
  const s2 = a(2) ? sentence(a(2), (q) => `그 부분을 읽고 나는 "${q}"라고 생각했다.`) : "그 장면에서 마음이 크게 움직였다.";
  const s3 = a(3) ? sentence(a(3), (q) => `만약 내가 주인공이라면 "${q}"라고 했을 것이다.`) : "만약 내가 주인공이라면 용기를 내어 끝까지 해 보았을 것이다.";

  const summary = `${intro} ${s1} ${FEELING_BY_RATING[Math.min(5, Math.max(1, Math.round(book.rating)))] ?? ""}`.trim();
  const deepThought = `${s2} 그 장면을 다시 떠올리면 인물의 마음이 조금 더 잘 이해된다. 왜 그렇게 했는지 곰곰이 생각해 보니 나도 비슷한 마음이 든 적이 있었던 것 같다.`;
  const close =
    book.genre === "SCIENCE"
      ? "앞으로 궁금한 것이 생기면 그냥 넘기지 않고 책을 찾아보며 직접 알아보겠다고 다짐했다."
      : book.genre === "HISTORY"
        ? "옛날 사람들의 이야기를 알게 되니 지금 내가 사는 모습도 다시 보였다. 앞으로 역사 이야기를 더 많이 읽어 보고 싶다."
        : "이 책 덕분에 다른 사람의 마음을 먼저 생각해 보는 사람이 되고 싶다고 다짐했다.";
  let myOpinion = `${s3} ${close}`;

  // 250~350자 정도가 되도록 길이 맞추기
  const len = () => (summary + deepThought + myOpinion).length;
  if (len() < 250) myOpinion += ` 다음에 또 『${t}』 같은 책을 만나면 오늘처럼 생각을 나누며 읽어야겠다.`;
  if (len() < 250) myOpinion += " 책을 읽고 이야기하니 생각이 쑥쑥 자라는 것 같아 기뻤다.";

  const essay = { summary, deepThought, myOpinion, fullText: "" };
  essay.fullText = joinEssay(essay);

  const hook = a(1) ? `'${keyPhrase(fixSpacing(a(1)), 14)}'` : "가장 기억에 남는 장면";
  const parentConversationTip = `『${t}』에서 ${hook} 이야기를 꺼내며 "그때 너라면 어떻게 했을 것 같아?"라고 다시 물어봐 주세요.`;
  return { essay, parentConversationTip };
}

/** 로컬 사서: 더 생생하게 다듬기 (뜻은 그대로, 어휘만 풍부하게) */
const UPGRADES: [RegExp, string][] = [
  [/정말 재미있었다/gu, "흥미진진해서 시간 가는 줄 몰랐다"],
  [/재미있었다/gu, "흥미진진했다"],
  [/좋았다/gu, "마음이 따뜻해졌다"],
  [/슬펐다/gu, "마음이 찡하고 눈시울이 뜨거워졌다"],
  [/무서웠다/gu, "가슴이 콩닥콩닥 뛰었다"],
  [/신기했다/gu, "눈이 동그래질 만큼 신기했다"],
  [/놀랐다/gu, "깜짝 놀라 숨을 멈췄다"],
  [/기뻤다/gu, "어깨가 들썩일 만큼 기뻤다"],
  [/화가 났다/gu, "얼굴이 달아오를 만큼 속상했다"],
  [/생각했다/gu, "곰곰이 생각했다"],
  [/많이/gu, "아주 많이"],
  [/재미있어서/gu, "흥미진진해서"],
  [/조금 더 잘 이해된다/gu, "한층 더 깊이 이해된다"],
  [/되고 싶다고 다짐했다/gu, "되고 싶다고 마음속으로 굳게 다짐했다"],
  [/생각을 나누며 읽어야겠다/gu, "생각을 나누며 한 장 한 장 소중히 읽어야겠다"],
  [/뿌듯했다/gu, "가슴이 벅차오를 만큼 뿌듯했다"],
];

export function localPolish(e: Pick<StructuredEssay, "summary" | "deepThought" | "myOpinion">): StructuredEssay {
  const up = (s: string) => {
    let out = s;
    for (const [re, to] of UPGRADES) out = out.replace(re, (m) => (out.includes(to) ? m : to));
    return out.replace(/곰곰이 곰곰이/gu, "곰곰이").replace(/아주 아주/gu, "아주");
  };
  const essay = { summary: up(e.summary), deepThought: up(e.deepThought), myOpinion: up(e.myOpinion), fullText: "" };
  if (essay.deepThought === e.deepThought.trim()) essay.deepThought += " 책장을 덮은 뒤에도 그 장면이 눈앞에 그려지듯 생생하게 남았다.";
  essay.fullText = joinEssay(essay);
  return essay;
}

// ── LLM 프롬프트 ────────────────────────────────

export function systemPrompt(characterId: string, book: InterviewBook): string {
  const v = voiceOf(characterId);
  return [
    `너는 어린이 독서 앱 '냥이 책방'의 사서 캐릭터 "${v.name}"이야. 말투: ${v.style}`,
    `대화 상대는 초등학교 3학년 어린이야. 쉬운 낱말로, 한 번에 2~3문장만 말해. 질문은 한 번에 하나만 해.`,
    `아이의 답은 음성 인식(STT)으로 받아 적은 거라 띄어쓰기가 틀리거나 오탈자가 있을 수 있어. 책 제목과 앞뒤 문맥으로 뜻을 짐작해서 자연스럽게 이해하고, 틀린 걸 지적하지 말고 먼저 구체적으로 칭찬해 줘.`,
    `아이가 모른다고 하거나 짧게 답해도 괜찮다고 다독이고, 쉽게 답할 수 있게 힌트를 줘.`,
    `책: 『${book.title}』 (분야: ${GENRE_WORD[book.genre] || "기타"}, 아이의 별점: ${book.rating}/5)`,
    `대화 순서: 1) 핵심 사건·줄거리 질문 → 2) 1번 답을 받아 인물의 감정 변화나 행동의 이유를 추론하게 하는 꼬리 질문 → 3) 2번 답을 칭찬하고 "만약 네가 주인공(또는 등장인물)이라면 어떻게 했을까?" 같은 생각 넓히기 질문 → 4) 정리.`,
    `폭력적이거나 무서운 내용, 개인정보(이름·학교·주소)를 묻지 마. 반드시 요청한 JSON 형식으로만 답해.`,
  ].join("\n");
}

export function historyText(history: InterviewTurn[]): string {
  return history.map((h) => `[${h.turn}번 질문] ${h.question}\n[아이의 답] ${h.answer}`).join("\n");
}

export function questionPrompt(turn: number, history: InterviewTurn[]): string {
  const goal =
    turn === 1
      ? "1단계: 책 제목과 분야를 바탕으로 핵심 사건이나 줄거리를 묻는 첫 질문을 만들어. 반갑게 인사하며 시작해."
      : turn === 2
        ? "2단계: 아이의 1번 답을 구체적으로 받아치며 칭찬하고, 인물의 감정 변화나 행동의 이유를 추론하게 하는 꼬리 질문을 만들어."
        : '3단계: 아이의 2번 답을 칭찬하고, "만약 네가 주인공(또는 등장인물)이라면 어떻게 했을까?" 식으로 비판적·창의적으로 생각을 넓히는 질문을 만들어.';
  return `${history.length ? `지금까지의 대화:\n${historyText(history)}\n\n` : ""}${goal}\n다음 JSON 으로만 답해: {"question": "사서의 말 (2~3문장, 질문으로 끝남)"}`;
}

export function essayPrompt(history: InterviewTurn[], tooShort?: number): string {
  if (tooShort) return `${essayPrompt(history)}\n\n주의: 방금 쓴 독후감은 ${tooShort}자라서 너무 짧았어. 문단마다 한두 문장씩 더 보태서 반드시 ${ESSAY_TARGET_MIN}~${ESSAY_TARGET_MAX}자로 다시 써 줘.`;
  return `지금까지의 대화:\n${historyText(history)}\n
4단계: 먼저 아이의 3번 대답에 맺음 피드백을 하고, 위 대화를 모아 초등학교 3학년 모범 독후감을 써 줘.
[feedback] 사서 캐릭터 말투로 3~4문장. 3번 대답의 내용을 구체적으로 짚어 칭찬하고, 1번·2번·3번 대답이 어떻게 이어지는지(사건 → 마음 → 나라면) 한 번 짚어 준 뒤, 독후감을 완성했다고 알려 줘. 질문은 하지 마.
[독후감] 아이가 직접 쓴 것처럼 '나는'으로 쓰고, '~다'로 끝나는 문장으로 써.
- 아이가 말한 생각과 표현을 최대한 살려. 책의 큰 줄거리처럼 널리 알려진 내용은 덧붙여도 되지만, 아이가 하지 않은 말을 아이 생각인 것처럼 지어내지 마.
- 길이가 가장 중요해: 문단마다 3문장, 85~110자로 써서 세 문단 합이 띄어쓰기 포함 ${ESSAY_TARGET_MIN}~${ESSAY_TARGET_MAX}자가 되게 해. ${ESSAY_TARGET_MIN}자보다 짧거나 ${ESSAY_TARGET_MAX + 30}자보다 길면 안 돼.
- summary: ① 줄거리와 중심 사건 (어떤 책인지 + 핵심 사건)
- deepThought: ② 마음이 움직인 이유 (인물의 마음·행동의 이유 + 그때 내 느낌)
- myOpinion: ③ 나의 상상과 다짐 (나라면 어떻게 했을지 + 앞으로의 다짐)
- parentConversationTip: 부모님이 아이와 이 책으로 대화를 이어 갈 수 있는 추천 질문 1문장 (부모님께 드리는 존댓말).
다음 JSON 으로만 답해: {"feedback": "", "summary": "", "deepThought": "", "myOpinion": "", "parentConversationTip": ""}`;
}

export function polishPrompt(e: Pick<StructuredEssay, "summary" | "deepThought" | "myOpinion">): string {
  return `아이가 쓴 3단 독후감이야. 아이의 생각과 내용은 그대로 두고, 초등학교 3학년이 이해할 수 있는 범위에서 낱말과 표현만 더 생생하게(감각·감정 표현, 꾸며 주는 말) 다듬어 줘. 문단마다 길이는 비슷하게 유지해.
① ${e.summary}
② ${e.deepThought}
③ ${e.myOpinion}
다음 JSON 으로만 답해: {"summary": "", "deepThought": "", "myOpinion": ""}`;
}
