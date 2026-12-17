// ─────────────────────────────────────────────
// 🔊 음성 입출력 (Web Speech API)
//  - speak(): 사서 질문을 한국어로 읽어 줌 (window.speechSynthesis)
//  - createListener(): 누르고 있는 동안 한국어 음성 인식 (SpeechRecognition, lang ko-KR)
//  - 사서가 말하는 중인지 화면 어디서든 알 수 있게 작은 저장소(useSpeaking)를 둠
//    → 상단 무대의 캐릭터가 반짝이며 말하는 연출
// 지원하지 않는 브라우저에서는 조용히 아무것도 하지 않음 (글자로 입력은 언제나 가능)
// ─────────────────────────────────────────────

import { useSyncExternalStore } from "react";

// ── 말하는 중 상태 ─────────────────────────────

let speaking = false;
const listeners = new Set<() => void>();
function setSpeaking(v: boolean) {
  if (speaking === v) return;
  speaking = v;
  listeners.forEach((l) => l());
}
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

/** 사서가 지금 소리 내어 말하는 중인지 */
export function useSpeaking(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => speaking,
    () => false,
  );
}

// ── TTS (읽어 주기) ─────────────────────────────

export const canSpeak = () => typeof window !== "undefined" && "speechSynthesis" in window && typeof SpeechSynthesisUtterance !== "undefined";

/** 읽기 전에 그림 문자·괄호 기호를 빼서 자연스럽게 */
function forSpeech(text: string): string {
  return text
    .replace(/[『』「」]/g, "")
    .replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu, "")
    .replace(/\s+/g, " ")
    .trim();
}

function koreanVoice(): SpeechSynthesisVoice | undefined {
  const voices = window.speechSynthesis.getVoices();
  return voices.find((v) => v.lang === "ko-KR" && /yuna|female|여|google/i.test(v.name)) ?? voices.find((v) => v.lang?.startsWith("ko"));
}

/** 소리 내어 읽기. 이전에 읽던 것은 멈춤 */
export function speak(text: string): void {
  if (!canSpeak()) return;
  const synth = window.speechSynthesis;
  synth.cancel();
  const clean = forSpeech(text);
  if (!clean) return;
  const u = new SpeechSynthesisUtterance(clean);
  u.lang = "ko-KR";
  u.rate = 0.95; // 초3 아이가 따라오기 좋게 살짝 천천히
  u.pitch = 1.15;
  const v = koreanVoice();
  if (v) u.voice = v;
  u.onstart = () => setSpeaking(true);
  u.onend = () => setSpeaking(false);
  u.onerror = () => setSpeaking(false);
  setSpeaking(true);
  synth.speak(u);
}

export function stopSpeaking(): void {
  if (canSpeak()) window.speechSynthesis.cancel();
  setSpeaking(false);
}

// ── STT (꾹 누르고 말하기) ─────────────────────────

interface RecognitionResult {
  isFinal: boolean;
  0: { transcript: string };
}
interface RecognitionEvent {
  resultIndex: number;
  results: ArrayLike<RecognitionResult>;
}
interface Recognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: RecognitionEvent) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}
type RecognitionCtor = new () => Recognition;

function recognitionCtor(): RecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export const canListen = () => recognitionCtor() !== null;

export type ListenError = "not-allowed" | "no-speech" | "network" | "other";

export interface Listener {
  start: () => void;
  stop: () => void;
}

/**
 * 누르고 있는 동안 듣기. onText(확정된 글, 아직 듣는 중인 글) 이 실시간으로 불림.
 * 버튼에서 손을 떼면 stop() → 마지막 결과까지 받은 뒤 onEnd.
 */
export function createListener(handlers: { onText: (finalText: string, interim: string) => void; onError: (e: ListenError) => void; onEnd: () => void }): Listener | null {
  const Ctor = recognitionCtor();
  if (!Ctor) return null;
  let rec: Recognition | null = null;
  let finalText = "";
  return {
    start() {
      stopSpeaking(); // 사서 목소리가 마이크에 들어가지 않게
      finalText = "";
      rec = new Ctor();
      rec.lang = "ko-KR";
      rec.continuous = true; // 생각하며 천천히 말해도 끊기지 않게
      rec.interimResults = true;
      rec.onresult = (e) => {
        let interim = "";
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const r = e.results[i];
          if (r.isFinal) finalText += r[0].transcript;
          else interim += r[0].transcript;
        }
        handlers.onText(finalText, interim);
      };
      rec.onerror = (e) => {
        if (e.error === "aborted") return;
        handlers.onError(e.error === "not-allowed" || e.error === "service-not-allowed" ? "not-allowed" : e.error === "no-speech" ? "no-speech" : e.error === "network" ? "network" : "other");
      };
      rec.onend = () => {
        rec = null;
        handlers.onEnd();
      };
      try {
        rec.start();
      } catch {
        handlers.onError("other");
      }
    },
    stop() {
      try {
        rec?.stop();
      } catch {
        /* 이미 멈춤 */
      }
    },
  };
}
