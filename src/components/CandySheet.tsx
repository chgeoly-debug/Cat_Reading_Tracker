"use client";

import { useEffect, useState } from "react";
import { Gift, Minus, Plus } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { useAppState } from "@/store/AppStateProvider";
import { CANDY_PER_BOOK, DEEP_THOUGHT_BONUS, PRAISE_BONUS, SNACK } from "@/data/catalog";
import { profileEmoji } from "@/components/profile/TribeBadge";

/** 🍬 별사탕 주머니: 잔액 내역 + (부모 플레이어) 아이에게 선물하기 */
export function CandySheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { profile, profiles, progress, giftCandies } = useAppState();
  const kids = profiles.filter((p) => p.profileType === "child");
  const [to, setTo] = useState<string | null>(null);
  const [amount, setAmount] = useState(1);
  const [msg, setMsg] = useState<string | null>(null);
  const balance = Math.max(0, progress.starCandies);
  const isParent = profile.profileType === "parent";

  useEffect(() => {
    if (open) {
      setTo(kids[0]?.childProfileId ?? null);
      setAmount(1);
      setMsg(null);
    }
    // 열릴 때만 초기화
  }, [open]);

  const row = "flex justify-between text-sm";
  return (
    <Modal open={open} onClose={onClose} label="별사탕 주머니">
      <div className="flex flex-col gap-4">
        <div className="text-center">
          <div className="text-4xl">🍬</div>
          <h2 className="text-lg font-bold">별사탕 {balance}개</h2>
          <p className="text-xs text-ink/70">
            책 1권 승인 = {CANDY_PER_BOOK}개 · 🌟 칭찬 보너스 +{PRAISE_BONUS} · 🧠 깊은 생각 +{DEEP_THOUGHT_BONUS} · 🐱 묘인족 파트너 +1
          </p>
        </div>
        <div className="ui-card space-y-1 bg-white p-3">
          <p className={row}>
            <span>📚 책으로 모은 별사탕</span>
            <b>+{progress.earnedCandies}</b>
          </p>
          <p className={row}>
            <span>🍪 간식 주기 (1번 {SNACK.cost}개)</span>
            <b>−{progress.spentCandies}</b>
          </p>
          {progress.giftedIn > 0 && (
            <p className={row}>
              <span>🎁 받은 선물</span>
              <b>+{progress.giftedIn}</b>
            </p>
          )}
          {progress.giftedOut > 0 && (
            <p className={row}>
              <span>💝 보낸 선물</span>
              <b>−{progress.giftedOut}</b>
            </p>
          )}
        </div>

        {isParent ? (
          kids.length === 0 ? (
            <p className="text-center text-xs text-ink/70">선물할 아이 프로필이 아직 없어요.</p>
          ) : (
            <div className="flex flex-col gap-3">
              <h3 className="flex items-center gap-1 font-bold">
                <Gift size={16} /> 아이에게 선물하기
              </h3>
              <div className="flex flex-wrap gap-2 px-1">
                {kids.map((k) => (
                  <button key={k.childProfileId} onClick={() => setTo(k.childProfileId)} className={`ui-btn px-3 py-1.5 text-sm font-bold ${to === k.childProfileId ? "bg-[#FFF3A8]" : "bg-white"}`}>
                    {profileEmoji(k)} {k.name}
                  </button>
                ))}
              </div>
              <div className="flex items-center justify-center gap-3">
                <button onClick={() => setAmount((a) => Math.max(1, a - 1))} className="ui-btn bg-white p-2" aria-label="하나 빼기">
                  <Minus size={16} />
                </button>
                <span className="w-16 text-center text-xl font-bold">🍬 {amount}</span>
                <button onClick={() => setAmount((a) => Math.min(Math.max(1, balance), a + 1))} className="ui-btn bg-white p-2" aria-label="하나 더하기">
                  <Plus size={16} />
                </button>
              </div>
              <button
                disabled={!to || amount > balance}
                onClick={() => {
                  if (to && giftCandies(to, amount)) {
                    setMsg(`${kids.find((k) => k.childProfileId === to)?.name}에게 별사탕 ${amount}개를 보냈어요! 💝`);
                    setAmount(1);
                  } else setMsg("별사탕이 모자라요.");
                }}
                className="ui-btn bg-[#FF8FB8] py-2.5 font-bold"
              >
                🎁 선물하기
              </button>
              {msg && <p className="text-center text-xs font-bold text-[#1E9A5A]">{msg}</p>}
            </div>
          )
        ) : (
          <p className="text-center text-xs leading-relaxed text-ink/70">
            [🍬 간식 주기] 를 누르면 파트너와 친해져요.
            <br />
            부모 플레이어가 별사탕을 선물해 줄 수도 있어요!
          </p>
        )}
      </div>
    </Modal>
  );
}
