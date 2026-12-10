"use client";

import { useEffect, useRef, useState } from "react";
import { STAGES, WORLD_BASE_ASSET } from "@/data/catalog";
import { currentStage } from "@/lib/unlock";
import { HybridAssetRenderer } from "@/components/asset/HybridAssetRenderer";

/**
 * 세계관 '냥이 도서관' 배경.
 * 현재 단계의 saturation/brightness 로 흑백 → 컬러 복원을 표현하고, 열린 단계의 장식을 겹칩니다.
 * 단계가 올라가면 색이 천천히 돌아오고 빛이 한 번 쓸고 지나갑니다.
 */
export function WorldStage({ unlockedStageIds, className = "" }: { unlockedStageIds: string[]; className?: string }) {
  const stage = currentStage(unlockedStageIds);
  const open = new Set(unlockedStageIds);
  const prevStage = useRef(stage.id);
  const [restoring, setRestoring] = useState(0);

  useEffect(() => {
    if (prevStage.current !== stage.id) {
      prevStage.current = stage.id;
      setRestoring((n) => n + 1);
    }
  }, [stage.id]);

  return (
    <div className={`absolute inset-0 overflow-hidden ${className}`}>
      <HybridAssetRenderer
        asset={WORLD_BASE_ASSET}
        fit="slice"
        className="absolute inset-0 h-full w-full transition-[filter] duration-[1800ms] ease-out"
        style={{ filter: `saturate(${stage.saturation}) brightness(${stage.brightness})` }}
      />
      {STAGES.filter((s) => s.decoration && open.has(s.id)).map((s) => (
        <HybridAssetRenderer key={s.id} asset={s.decoration!} fit="slice" className="anim-fade-in absolute inset-0 h-full w-full" />
      ))}
      {restoring > 0 && <div key={restoring} className="anim-restore pointer-events-none absolute inset-0" />}
    </div>
  );
}
