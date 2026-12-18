"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { Volume2, VolumeX, X } from "lucide-react";
import { useAppState, type BookInterview } from "@/store/AppStateProvider";
import { CharacterArt } from "@/components/art/Art";
import { DEEP_THOUGHT_BONUS } from "@/data/catalog";
import {
  ANSWER_MAX,
  ESSAY_PART_MAX,
  INTERVIEW_QUESTION_TURNS,
  cleanSpeech,
  joinEssay,
  localEssay,
  localFeedback,
  localPolish,
  localQuestion,
  type InterviewBook,
  type InterviewRequest,
  type InterviewResponse,
} from "@/lib/interview";
import { canListen, canSpeak, createListener, speak, stopSpeaking, useSpeaking, type ListenError, type Listener } from "@/lib/speech";
import type { InterviewTurn, StructuredEssay } from "@/lib/types";
import { josa } from "@/lib/josa";
import { ESSAY_PARTS, EssayCards } from "./EssayView";

const MUTE_KEY = "nyang-bookstore:tts-muted";

/** 서버의 AI 사서에게 묻기. 서버에 닿지 못하면(오프라인 등) 같은 규칙의 로컬 사서가 바로 대답 */
async function askLibrarian(req: InterviewRequest): Promise<InterviewResponse> {
  try {
    const res = await fetch("/api/book-interview", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(req) });
    if (!res.ok) throw new Error(String(res.status));
    return (await res.json()) as InterviewResponse;
  } catch {
    if (req.action === "question") {
      const turn = req.turn ?? 1;
      return { kind: "question", turn, question: localQuestion(turn, req.book, req.characterId, req.history), source: "local" };
    }
    if (req.action === "polish" && req.essay) return { kind: "essay", essay: localPolish(req.essay), parentConversationTip: "", source: "local" };
    return { kind: "essay", ...localEssay(req.book, req.history), feedback: localFeedback(req.book, req.characterId, req.history), source: "local" };
  }
}

const MIC_ERROR: Record<ListenError, string> = {
  "not-allowed": "마이크를 쓸 수 없어요. 브라우저에서 마이크를 허락하거나, 글자로 적어 주세요.",
  "no-speech": "목소리가 잘 안 들렸어요. 버튼을 꾹 누른 채로 또박또박 말해 볼까요?",
  network: "음성 인식이 잠깐 안 돼요. 글자로 적어도 괜찮아요!",
  other: "음성 인식이 잠깐 안 돼요. 글자로 적어도 괜찮아요!",
};

type Phase = "asking" | "thinking" | "writing" | "essay";

/**
 * 🎙️ AI 사서 인터뷰 (기록 탭 안에서 열림 → 위쪽 무대의 캐릭터가 질문을 읽어 줌)
 *  질문 3개 (줄거리 → 마음·이유 → 만약 나라면) → 3단 독후감 → 다듬기 → 제출
 */
export function LibrarianInterview({ book, onCancel, onSubmit }: { book: InterviewBook; onCancel: () => void; onSubmit: (interview: BookInterview) => void }) {
  const { partner, profile } = useAppState();
  const talking = useSpeaking();
  const [muted, setMuted] = useState(false);
  const [phase, setPhase] = useState<Phase>("thinking");
  const [turns, setTurns] = useState<InterviewTurn[]>([]);
  const [turn, setTurn] = useState(1);
  const [question, setQuestion] = useState("");
  const [draft, setDraft] = useState("");
  const [interim, setInterim] = useState("");
  const [listening, setListening] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const [hint, setHint] = useState<string | null>(null);
  const [essay, setEssay] = useState<StructuredEssay | null>(null);
  const [tip, setTip] = useState("");
  const [feedback, setFeedback] = useState("");
  const [editing, setEditing] = useState(false);
  const [polishing, setPolishing] = useState(false);
  const [before, setBefore] = useState<StructuredEssay | null>(null);
  const [quitting, setQuitting] = useState(false);
  const listener = useRef<Listener | null>(null);
  const draftBase = useRef("");
  const mutedRef = useRef(false);
  const bottom = useRef<HTMLDivElement>(null);
  const essayTop = useRef<HTMLDivElement>(null);
  const alive = useRef(true);

  const micOk = canListen();
  const ttsOk = canSpeak();
  const characterId = partner.id;

  // 음소거 설정 기억 + 화면을 떠나면 읽기·듣기 멈춤
  useEffect(() => {
    alive.current = true;
    const m = localStorage.getItem(MUTE_KEY) === "1";
    setMuted(m);
    mutedRef.current = m;
    void ask(1, []);
    return () => {
      alive.current = false;
      listener.current?.stop();
      stopSpeaking();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    // 독후감이 나오면 맨 위(사서의 마지막 한마디)부터 보이게, 그 전에는 대화 맨 아래로
    if (phase === "essay") essayTop.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    else bottom.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [turns.length, phase, question]);

  function say(text: string) {
    if (!mutedRef.current) speak(text);
  }

  function toggleMute() {
    const m = !muted;
    setMuted(m);
    mutedRef.current = m;
    localStorage.setItem(MUTE_KEY, m ? "1" : "0");
    if (m) stopSpeaking();
    else if (phase === "asking" && question) speak(question);
  }

  async function ask(n: number, history: InterviewTurn[]) {
    setPhase("thinking");
    const r = await askLibrarian({ action: "question", turn: n, book, characterId, history });
    if (!alive.current || r.kind !== "question") return;
    setTurn(n);
    setQuestion(r.question);
    setDraft("");
    setPhase("asking");
    say(r.question);
  }

  async function writeEssay(history: InterviewTurn[]) {
    setPhase("writing");
    const r = await askLibrarian({ action: "essay", turn: 4, book, characterId, history });
    if (!alive.current || r.kind !== "essay") return;
    const fb = r.feedback?.trim() || localFeedback(book, characterId, history);
    setEssay(r.essay);
    setTip(r.parentConversationTip);
    setFeedback(fb);
    setPhase("essay");
    say(`${fb} 독후감을 한번 읽어 보고, 마음에 안 드는 곳은 살짝 고쳐 써 봐.`);
  }

  function send() {
    const answer = cleanSpeech(draft);
    if (answer.length < 2) {
      setHint("조금만 더 말해 줄래? 한 문장이면 충분해!");
      return;
    }
    setHint(null);
    listener.current?.stop();
    stopSpeaking();
    const history = [...turns, { turn, question, answer }];
    setTurns(history);
    setQuestion("");
    if (turn < INTERVIEW_QUESTION_TURNS) void ask(turn + 1, history);
    else void writeEssay(history);
  }

  // ── 🎙️ 꾹 누르고 말하기 ──
  function startListening() {
    if (listening || phase !== "asking") return;
    setMicError(null);
    const l = createListener({
      onText: (finalText, partial) => {
        const base = draftBase.current;
        setDraft(cleanSpeech(`${base}${base && finalText ? " " : ""}${finalText}`, ANSWER_MAX));
        setInterim(partial);
      },
      onError: (e) => setMicError(MIC_ERROR[e]),
      onEnd: () => {
        setListening(false);
        setInterim("");
      },
    });
    if (!l) return;
    draftBase.current = draft.trim();
    listener.current = l;
    setListening(true);
    l.start();
  }
  function stopListening() {
    listener.current?.stop();
  }
  const micDown = (e: PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    startListening();
  };
  const micKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if ((e.key === " " || e.key === "Enter") && !e.repeat) {
      e.preventDefault();
      startListening();
    }
  };
  const micKeyUp = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === " " || e.key === "Enter") stopListening();
  };

  // ── 독후감 다듬기 ──
  async function polish() {
    if (!essay || polishing) return;
    setPolishing(true);
    setEditing(false);
    const r = await askLibrarian({ action: "polish", book, characterId, history: turns, essay });
    if (!alive.current) return;
    setPolishing(false);
    if (r.kind === "essay") {
      setBefore(essay);
      setEssay(r.essay);
      say("반짝반짝! 표현을 더 생생하게 다듬어 봤어. 어때?");
    }
  }
  function editPart(key: (typeof ESSAY_PARTS)[number]["key"], value: string) {
    setEssay((e) => {
      if (!e) return e;
      const next = { ...e, [key]: value.slice(0, ESSAY_PART_MAX) };
      return { ...next, fullText: joinEssay(next) };
    });
  }
  function submit() {
    if (!essay) return;
    stopSpeaking();
    const clean = { summary: essay.summary.trim(), deepThought: essay.deepThought.trim(), myOpinion: essay.myOpinion.trim() };
    onSubmit({ history: turns, essay: { ...clean, fullText: joinEssay(clean) }, parentConversationTip: tip });
  }

  const avatar = (size: string) => (
    <span className={`relative shrink-0 ${size}`}>
      <CharacterArt character={partner} equipped={{ ...profile.equipped, background: null }} idle={false} className="h-full w-full" />
    </span>
  );
  const charCount = essay ? essay.fullText.replace(/\n/g, "").length : 0;

  return (
    <div className="flex flex-col gap-4 px-1">
      {/* 머리: 책 · 진행 단계 · 소리 · 닫기 */}
      <div className="ui-card flex items-center gap-2 bg-white p-2.5">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold">🎙️ 『{book.title}』 사서 인터뷰</p>
          <div className="mt-1 flex items-center gap-1" aria-label={`${Math.min(turns.length + 1, 4)}단계 / 4단계`}>
            {[1, 2, 3, 4].map((n) => {
              const done = n <= turns.length || phase === "essay";
              const now = !done && (n === turns.length + 1 || (n === 4 && phase === "writing"));
              return <span key={n} className={`h-2 flex-1 rounded-full ${done ? "bg-orange-400" : now ? "bg-orange-200" : "bg-slate-100"}`} />;
            })}
          </div>
        </div>
        {ttsOk && (
          <button onClick={toggleMute} className="ui-btn flex h-9 w-9 items-center justify-center bg-white" aria-label={muted ? "읽어 주기 켜기" : "읽어 주기 끄기"} aria-pressed={!muted}>
            {muted ? <VolumeX size={17} className="text-ink/60" /> : <Volume2 size={17} className="text-orange-600" />}
          </button>
        )}
        <button onClick={() => setQuitting(true)} className="ui-btn flex h-9 w-9 items-center justify-center bg-white" aria-label="인터뷰 그만하기">
          <X size={17} />
        </button>
      </div>

      {quitting && (
        <div className="ui-card anim-pop flex flex-col gap-2 bg-[#FFF5F7] p-3 text-center text-sm" style={{ ["--ring" as string]: "#F687B3" }}>
          <p className="font-bold">인터뷰를 그만할까요?</p>
          <p className="text-xs text-ink/70">지금까지 나눈 이야기는 저장되지 않아요. 책 제목·분야·별점은 그대로 남아요.</p>
          <div className="mt-1 grid grid-cols-2 gap-2">
            <button onClick={() => setQuitting(false)} className="ui-btn bg-white py-2 text-sm font-bold">
              계속할래요
            </button>
            <button
              onClick={() => {
                stopSpeaking();
                onCancel();
              }}
              className="ui-btn bg-[#FBB6CE] py-2 text-sm font-bold"
            >
              그만하기
            </button>
          </div>
        </div>
      )}

      {/* 대화 */}
      {phase !== "essay" && (
        <ol className="flex flex-col gap-3" aria-live="polite">
          {turns.map((t) => (
            <li key={t.turn} className="flex flex-col gap-2">
              <div className="flex items-end gap-2">
                {avatar("h-10 w-10")}
                <p className="ui-card max-w-[85%] rounded-bl-sm bg-white px-3 py-2 text-sm leading-relaxed text-ink/70">{t.question}</p>
              </div>
              <p className="ui-card ml-auto max-w-[85%] rounded-br-sm bg-[#FFF7E0] px-3 py-2 text-sm leading-relaxed" style={{ ["--ring" as string]: "#F6AD55" }}>
                {t.answer}
              </p>
            </li>
          ))}

          {phase === "asking" && question && (
            <li className="flex items-end gap-2">
              {avatar(`h-14 w-14 ${talking ? "anim-talk" : ""}`)}
              <div className="ui-card anim-pop relative max-w-[85%] rounded-bl-sm bg-white px-3 py-2.5 text-[15px] leading-relaxed">
                <span className="mb-0.5 block text-[11px] font-bold text-orange-600">
                  {partner.name} · {["첫", "두", "세"][turn - 1] ?? turn} 번째 질문 {talking && "🔊"}
                </span>
                {question}
                {ttsOk && !muted && (
                  <button onClick={() => speak(question)} className="ml-1 align-middle text-xs font-bold text-orange-600 underline-offset-2 hover:underline">
                    🔁 다시 듣기
                  </button>
                )}
              </div>
            </li>
          )}

          {(phase === "thinking" || phase === "writing") && (
            <li className="flex items-end gap-2">
              {avatar("h-12 w-12")}
              <p className="ui-card bg-white px-3 py-2 text-sm text-ink/70">
                <span className="anim-float inline-block">{phase === "writing" ? "✍️" : "💭"}</span>{" "}
                {phase === "writing" ? `${josa(partner.name, "이", "가")} 우리 이야기를 독후감으로 정리하고 있어요…` : `${josa(partner.name, "이", "가")} 질문을 생각하고 있어요…`}
              </p>
            </li>
          )}
        </ol>
      )}

      {/* 답하기: 꾹 누르고 말하기 + 글자로 적기 */}
      {phase === "asking" && (
        <div className="flex flex-col gap-2.5">
          {micOk ? (
            <button
              type="button"
              onPointerDown={micDown}
              onPointerUp={stopListening}
              onPointerCancel={stopListening}
              onLostPointerCapture={stopListening}
              onContextMenu={(e) => e.preventDefault()}
              onKeyDown={micKeyDown}
              onKeyUp={micKeyUp}
              aria-pressed={listening}
              className={`ui-btn flex touch-none select-none flex-col items-center justify-center gap-0.5 py-4 text-lg font-bold ${listening ? "anim-mic bg-[#FB7185] text-white" : "bg-[#F6AD55] text-white"}`}
              style={{ WebkitTouchCallout: "none", WebkitUserSelect: "none" }}
            >
              <span className="text-3xl">{listening ? "👂" : "🎙️"}</span>
              {listening ? "듣고 있어요… 다 말하면 손을 떼요" : "꾹 누르고 말하기"}
            </button>
          ) : (
            <p className="rounded-xl bg-[#FFF7E0] px-3 py-2 text-center text-xs text-ink/70">이 브라우저는 음성 인식을 지원하지 않아요. 아래에 글자로 적어 주세요 ✏️</p>
          )}
          {micError && <p className="text-center text-xs font-bold text-rose-500">{micError}</p>}
          <label className="flex flex-col gap-1">
            <span className="text-xs font-bold text-ink/70">✏️ 내 대답 (말한 내용이 여기에 적혀요. 직접 고쳐도 돼요)</span>
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value.slice(0, ANSWER_MAX))}
              rows={3}
              placeholder="예) 토끼가 낮잠을 자는 사이에 거북이가 먼저 도착했어"
              className="ui-card resize-none bg-white px-3 py-2 text-base leading-relaxed outline-none focus:bg-[#FFF7E0]/50"
            />
          </label>
          <p className={`-mt-1 text-right text-[11px] ${draft.length >= ANSWER_MAX ? "font-bold text-rose-500" : "text-ink/50"}`}>
            {draft.length >= ANSWER_MAX ? `한 번에 ${ANSWER_MAX}자까지 적을 수 있어요` : `${draft.length} / ${ANSWER_MAX}자`}
          </p>
          {interim && <p className="-mt-1 text-xs italic text-ink/50">👂 {interim}</p>}
          {hint && <p className="text-center text-xs font-bold text-rose-500">{hint}</p>}
          <button type="button" onClick={send} disabled={listening || !draft.trim()} className="ui-btn bg-[#68D391] py-3 text-base font-bold">
            {turn < INTERVIEW_QUESTION_TURNS ? "💬 대답 보내기" : "📝 대답 보내고 독후감 만들기"}
          </button>
        </div>
      )}

      {/* 완성된 3단 독후감 */}
      {phase === "essay" && essay && (
        <div ref={essayTop} className="anim-fade flex scroll-mt-3 flex-col gap-3">
          <div className="flex items-end gap-2">
            {avatar(`h-14 w-14 ${talking ? "anim-talk" : ""}`)}
            <p className="ui-card max-w-[85%] bg-white px-3 py-2 text-sm leading-relaxed">
              <span className="mb-0.5 block text-[11px] font-bold text-orange-600">
                {partner.name} · 마지막 대답에 한마디 {talking && "🔊"}
              </span>
              {feedback}
              <span className="mt-1.5 block text-ink/70">우리가 나눈 이야기로 만든 독후감이야. 읽어 보고 내 말투로 살짝 고쳐 써도 좋아.</span>
              {ttsOk && !muted && (
                <button onClick={() => speak(feedback)} className="mt-0.5 text-xs font-bold text-orange-600 underline-offset-2 hover:underline">
                  🔁 다시 듣기
                </button>
              )}
            </p>
          </div>

          {editing ? (
            <div className="flex flex-col gap-3">
              {ESSAY_PARTS.map((p) => (
                <label key={p.key} className="ui-card flex flex-col gap-1 p-3" style={{ background: p.bg, ["--ring" as string]: p.ring }}>
                  <span className="text-sm font-bold">
                    {p.emoji} {p.label}
                  </span>
                  <textarea
                    value={essay[p.key]}
                    onChange={(e) => editPart(p.key, e.target.value)}
                    rows={4}
                    className="resize-y rounded-lg bg-white/80 px-2 py-1.5 text-sm leading-relaxed outline-none focus:bg-white"
                  />
                </label>
              ))}
            </div>
          ) : (
            <div className={polishing ? "pointer-events-none opacity-60" : ""}>
              <EssayCards essay={essay} />
            </div>
          )}
          <p className="text-right text-[11px] text-ink/60">글자 수 {charCount}자 (띄어쓰기 포함)</p>

          <div className="grid grid-cols-2 gap-2.5">
            <button type="button" onClick={polish} disabled={polishing} className="ui-btn bg-[#D6BCFA] py-2.5 text-sm font-bold">
              {polishing ? "✨ 다듬는 중…" : "✨ 더 생생하게 다듬기"}
            </button>
            <button type="button" onClick={() => setEditing((v) => !v)} disabled={polishing} className="ui-btn bg-white py-2.5 text-sm font-bold">
              {editing ? "✅ 고치기 끝" : "✍️ 살짝 고쳐 쓰기"}
            </button>
          </div>
          {before && !editing && (
            <button
              type="button"
              onClick={() => {
                setEssay(before);
                setBefore(null);
              }}
              className="-mt-1 text-xs font-bold text-ink/60 underline underline-offset-2"
            >
              ↩️ 다듬기 전으로 되돌리기
            </button>
          )}
          <button
            type="button"
            onClick={submit}
            disabled={polishing || !essay.summary.trim() || !essay.deepThought.trim() || !essay.myOpinion.trim()}
            className="ui-btn bg-[#F6AD55] py-3.5 text-lg font-bold text-white"
          >
            🌟 이대로 제출하기 (+별사탕 보너스)
          </button>
          <p className="-mt-1 text-center text-[11px] text-ink/65">
            부모님이 승인하면 🧠 깊은 생각 보너스로 별사탕 +{DEEP_THOUGHT_BONUS}개를 더 받아요!
          </p>
        </div>
      )}
      <div ref={bottom} />
    </div>
  );
}
