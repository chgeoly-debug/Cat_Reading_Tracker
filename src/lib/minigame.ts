// ─────────────────────────────────────────────
// 🎮 친밀도 미니게임 — 공통 규칙
//  · 캐릭터 친밀도 하트가 차면 그 캐릭터의 놀이가 열림
//  · 책 읽기가 중심이 되도록 하루에 할 수 있는 판 수를 제한
//  · 보상(별사탕·아이템)은 없음 → 기존 밸런스·저장 형식(schemaVersion)은 그대로
//  · 판 수와 최고 점수는 이 기기에만 저장 (프로필마다 따로)
// ─────────────────────────────────────────────

import type { BookRecord, Genre } from "./types";
import { localDay } from "./progress";

export interface MiniGameDefinition {
  id: string;
  characterId: string;
  name: string;
  emoji: string;
  description: string;
  /** 이 친밀도 레벨(하트 수)부터 열림 */
  needLevel: number;
}

export const MINI_GAMES: MiniGameDefinition[] = [
  {
    id: "book-sort",
    characterId: "momo",
    name: "모모의 책 정리 퍼즐",
    emoji: "📚",
    description: "떨어지는 책을 알맞은 분야 책장에 쏙! 모모랑 도서관을 정리해요",
    needLevel: 1,
  },
];

/** 하루에 할 수 있는 판 수 (게임마다) */
export const DAILY_PLAYS = 3;

/** 정리 퍼즐에 나오는 분야 (기타는 책장이 없어 뺌) */
export const SORT_GENRES: Exclude<Genre, "ETC">[] = ["SCIENCE", "LITERATURE", "HISTORY", "ART"];

/** 아이 책이 적을 때 섞어 넣는 예시 제목 */
const SAMPLE_TITLES: Record<Exclude<Genre, "ETC">, string[]> = {
  SCIENCE: ["별자리 여행", "공룡 대탐험", "우리 몸 속 모험", "날씨 실험실", "바닷속 친구들", "꿀벌의 하루"],
  LITERATURE: ["구름 빵집", "용감한 꼬마 기사", "달님과 고양이", "숲속 편지", "마법 우산", "잠꾸러기 곰"],
  HISTORY: ["옛날 장터 이야기", "한글이 태어난 날", "성곽을 지킨 아이", "고인돌의 비밀", "실크로드 여행", "조선의 발명품"],
  ART: ["색깔 마법사", "춤추는 붓", "음악 상자", "종이접기 놀이", "그림 속 산책", "도자기 친구"],
};

export interface SortBook {
  title: string;
  genre: Exclude<Genre, "ETC">;
  /** 아이가 직접 읽은 책이면 true (⭐ 표시) */
  mine: boolean;
}

/** 아이가 읽은(승인된) 책 + 예시 제목으로 책 더미 만들기 */
export function buildBookPool(books: BookRecord[]): SortBook[] {
  const mine: SortBook[] = books
    .filter((b) => b.status === "APPROVED" && b.genre !== "ETC" && !b.deletedAt)
    .map((b) => ({ title: b.title, genre: b.genre as Exclude<Genre, "ETC">, mine: true }));
  const samples: SortBook[] = SORT_GENRES.flatMap((g) => SAMPLE_TITLES[g].map((title) => ({ title, genre: g, mine: false })));
  return [...mine, ...samples];
}

/** 다음 책 고르기: 아이 책이 가끔(약 1/3) 나오고, 같은 분야가 너무 이어지지 않게 */
export function nextBook(pool: SortBook[], prev: SortBook | null): SortBook {
  const mine = pool.filter((b) => b.mine);
  const from = mine.length && Math.random() < 0.35 ? mine : pool.filter((b) => !b.mine);
  for (let i = 0; i < 6; i++) {
    const b = from[Math.floor(Math.random() * from.length)];
    if (!prev || b.genre !== prev.genre || b.title !== prev.title) return b;
  }
  return from[0];
}

// ── 이 기기에 저장하는 판 수·최고 점수 ─────────────────

interface PlayRecord {
  day: string;
  plays: number;
  best: number;
}

const key = (profileId: string, gameId: string) => `nyang-bookstore:minigame:${gameId}:${profileId}`;

export function readPlays(profileId: string, gameId: string): { playsLeft: number; best: number } {
  const today = localDay(new Date());
  let rec: PlayRecord = { day: today, plays: 0, best: 0 };
  try {
    const raw = JSON.parse(localStorage.getItem(key(profileId, gameId)) ?? "null");
    if (raw && typeof raw === "object") {
      const best = Number.isFinite(raw.best) ? Math.max(0, Math.floor(raw.best)) : 0;
      rec = raw.day === today && Number.isFinite(raw.plays) ? { day: today, plays: Math.max(0, Math.floor(raw.plays)), best } : { day: today, plays: 0, best };
    }
  } catch {
    // 저장소를 못 쓰면 오늘 처음인 것처럼
  }
  return { playsLeft: Math.max(0, DAILY_PLAYS - rec.plays), best: rec.best };
}

function write(profileId: string, gameId: string, rec: PlayRecord) {
  try {
    localStorage.setItem(key(profileId, gameId), JSON.stringify(rec));
  } catch {
    // 저장소가 가득 차거나 막혀 있으면 기록만 건너뜀
  }
}

/** 한 판 시작: 남은 판이 없으면 false */
export function startPlay(profileId: string, gameId: string): boolean {
  const { playsLeft, best } = readPlays(profileId, gameId);
  if (playsLeft <= 0) return false;
  write(profileId, gameId, { day: localDay(new Date()), plays: DAILY_PLAYS - playsLeft + 1, best });
  return true;
}

/** 한 판 끝: 최고 점수 갱신이면 true */
export function saveScore(profileId: string, gameId: string, score: number): boolean {
  const { playsLeft, best } = readPlays(profileId, gameId);
  if (score <= best) return false;
  write(profileId, gameId, { day: localDay(new Date()), plays: DAILY_PLAYS - playsLeft, best: score });
  return true;
}
