// ─────────────────────────────────────────────
// POST /api/book-interview — 🎙️ AI 사서 인터뷰 (초3 맞춤 4단계)
//  body: InterviewRequest (src/lib/interview.ts)
//   - action "question" + turn 1~3 → { kind: "question", question }
//   - action "essay"   (turn 4)    → { kind: "essay", essay, parentConversationTip }
//   - action "polish"  (다듬기)     → { kind: "essay", essay, parentConversationTip: "" }
//  LLM: GEMINI_API_KEY 가 있으면 Gemini, 없고 OPENAI_API_KEY 가 있으면 OpenAI.
//       모델은 GEMINI_MODEL / OPENAI_MODEL 로 바꿀 수 있음.
//  키가 없거나, 응답이 늦거나 이상하면 → 로컬 사서(규칙 기반)가 같은 형식으로 답함.
//  키는 서버에서만 읽고 브라우저로 보내지 않습니다.
// ─────────────────────────────────────────────

import {
  ANSWER_MAX,
  ESSAY_PART_MAX,
  ESSAY_TARGET_MIN,
  cleanSpeech,
  essayPrompt,
  joinEssay,
  localEssay,
  localFeedback,
  localPolish,
  localQuestion,
  polishPrompt,
  questionPrompt,
  systemPrompt,
  type InterviewBook,
  type InterviewRequest,
  type InterviewResponse,
} from "@/lib/interview";
import type { Genre, InterviewTurn, StructuredEssay } from "@/lib/types";

const GENRES: Genre[] = ["SCIENCE", "LITERATURE", "HISTORY", "ART", "ETC"];
const LLM_TIMEOUT_MS = 20_000;

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
const str = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : "");

/** 들어온 요청을 검증·정리 (이상하면 null) */
function parseRequest(raw: unknown): InterviewRequest | null {
  if (!isObj(raw) || !isObj(raw.book)) return null;
  const action = raw.action;
  if (action !== "question" && action !== "essay" && action !== "polish") return null;
  const genre = GENRES.includes(raw.book.genre as Genre) ? (raw.book.genre as Genre) : "ETC";
  const book: InterviewBook = {
    title: cleanSpeech(str(raw.book.title, 40), 40) || "이 책",
    genre,
    rating: Math.min(5, Math.max(1, Math.round(Number(raw.book.rating) || 3))),
  };
  const history: InterviewTurn[] = (Array.isArray(raw.history) ? raw.history : [])
    .filter(isObj)
    .map((h) => ({ turn: Math.round(Number(h.turn)) || 0, question: str(h.question, 400), answer: cleanSpeech(str(h.answer, ANSWER_MAX)) }))
    .filter((h) => h.turn >= 1 && h.turn <= 3)
    .slice(0, 3);
  const turn = Math.min(3, Math.max(1, Math.round(Number(raw.turn) || 1)));
  const essay = isObj(raw.essay)
    ? { summary: str(raw.essay.summary, ESSAY_PART_MAX * 2), deepThought: str(raw.essay.deepThought, ESSAY_PART_MAX * 2), myOpinion: str(raw.essay.myOpinion, ESSAY_PART_MAX * 2) }
    : undefined;
  if (action === "polish" && !essay) return null;
  return { action, turn, book, characterId: str(raw.characterId, 40), history, essay };
}

// ── LLM 호출 ───────────────────────────────────

type Provider = { name: "gemini" | "openai"; key: string; model: string };

function detectProvider(): Provider | null {
  if (process.env.GEMINI_API_KEY) return { name: "gemini", key: process.env.GEMINI_API_KEY, model: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite" };
  if (process.env.OPENAI_API_KEY) return { name: "openai", key: process.env.OPENAI_API_KEY, model: process.env.OPENAI_MODEL || "gpt-4o-mini" };
  return null;
}

/** Gemini 가 붐빌 때(503 등) 다시 시도할 예비 모델 */
const GEMINI_BACKUP_MODEL = "gemini-3.1-flash-lite";

/**
 * 잠깐 몰려서 생기는 오류(429·500·502·503·504)면 한 번만 다시 시도 (전체 시간 제한은 그대로)
 *  retry 를 주면 두 번째는 그쪽으로 (예: 예비 모델)
 */
async function withRetry(send: () => Promise<Response>, signal: AbortSignal, retry: () => Promise<Response> = send): Promise<Response> {
  const res = await send();
  if (![429, 500, 502, 503, 504].includes(res.status) || signal.aborted) return res;
  await new Promise((r) => setTimeout(r, 500));
  return retry();
}

async function callLLM(p: Provider, system: string, user: string): Promise<Record<string, unknown> | null> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), LLM_TIMEOUT_MS);
  try {
    let text = "";
    if (p.name === "gemini") {
      const send = (model: string) =>
        fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-goog-api-key": p.key },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: system }] },
            contents: [{ role: "user", parts: [{ text: user }] }],
            generationConfig: { temperature: 0.8, responseMimeType: "application/json" },
          }),
          signal: ctrl.signal,
        });
      const backup = GEMINI_BACKUP_MODEL;
      const res = await withRetry(() => send(p.model), ctrl.signal, () => send(backup));
      if (!res.ok) throw new Error(`gemini ${res.status}`);
      const data = await res.json();
      text = data?.candidates?.[0]?.content?.parts?.map((x: { text?: string }) => x.text ?? "").join("") ?? "";
    } else {
      const res = await withRetry(() => fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${p.key}` },
        body: JSON.stringify({
          model: p.model,
          temperature: 0.8,
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: system },
            { role: "user", content: user },
          ],
        }),
        signal: ctrl.signal,
      }), ctrl.signal);
      if (!res.ok) throw new Error(`openai ${res.status}`);
      const data = await res.json();
      text = data?.choices?.[0]?.message?.content ?? "";
    }
    const json = JSON.parse(text.replace(/^```(?:json)?\s*|\s*```$/g, ""));
    return isObj(json) ? json : null;
  } catch (e) {
    console.warn("[book-interview] LLM 실패 → 로컬 사서로 대신:", e instanceof Error ? e.message : e);
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/** LLM 이 준 독후감이 쓸 만한지 확인하고 정리 */
function toEssay(j: Record<string, unknown> | null): StructuredEssay | null {
  if (!j) return null;
  const part = (v: unknown) => cleanSpeech(str(v, ESSAY_PART_MAX * 2), ESSAY_PART_MAX);
  const e = { summary: part(j.summary), deepThought: part(j.deepThought), myOpinion: part(j.myOpinion), fullText: "" };
  if (e.summary.length < 15 || e.deepThought.length < 15 || e.myOpinion.length < 15) return null;
  e.fullText = joinEssay(e);
  return e;
}

// ── 핸들러 ─────────────────────────────────────

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "잘못된 요청이에요" }, { status: 400 });
  }
  const req = parseRequest(body);
  if (!req) return Response.json({ error: "잘못된 요청이에요" }, { status: 400 });

  const provider = detectProvider();
  const system = systemPrompt(req.characterId, req.book);
  let out: InterviewResponse;

  if (req.action === "question") {
    const turn = req.turn ?? 1;
    const history = req.history.filter((h) => h.turn < turn);
    const j = provider ? await callLLM(provider, system, questionPrompt(turn, history)) : null;
    const q = cleanSpeech(str(j?.question, 400), 300);
    out = q.length >= 8 ? { kind: "question", turn, question: q, source: "ai" } : { kind: "question", turn, question: localQuestion(turn, req.book, req.characterId, history), source: "local" };
  } else if (req.action === "essay") {
    let j = provider ? await callLLM(provider, system, essayPrompt(req.history)) : null;
    let essay = toEssay(j);
    // 너무 짧으면 한 번만 다시 부탁하고, 둘 중 긴 쪽을 씀
    if (provider && essay && essay.fullText.replace(/\n/g, "").length < ESSAY_TARGET_MIN) {
      const j2 = await callLLM(provider, system, essayPrompt(req.history, essay.fullText.length));
      const e2 = toEssay(j2);
      if (e2 && e2.fullText.length > essay.fullText.length) {
        essay = e2;
        j = j2;
      }
    }
    const tip = cleanSpeech(str(j?.parentConversationTip, 300), 200);
    const said = cleanSpeech(str(j?.feedback, 500), 400);
    const feedback = said.length >= 10 ? said : localFeedback(req.book, req.characterId, req.history);
    if (essay) {
      out = { kind: "essay", essay, parentConversationTip: tip || localEssay(req.book, req.history).parentConversationTip, feedback, source: "ai" };
    } else {
      out = { kind: "essay", ...localEssay(req.book, req.history), feedback: localFeedback(req.book, req.characterId, req.history), source: "local" };
    }
  } else {
    const base = req.essay!;
    const j = provider ? await callLLM(provider, system, polishPrompt(base)) : null;
    const essay = toEssay(j);
    out = essay ? { kind: "essay", essay, parentConversationTip: "", source: "ai" } : { kind: "essay", essay: localPolish(base), parentConversationTip: "", source: "local" };
  }

  return Response.json(out, { headers: { "Cache-Control": "no-store" } });
}
