"use client";

import { useState } from "react";
import { CandySheet } from "@/components/CandySheet";
import { CelebrationModal } from "@/components/CelebrationModal";
import { Onboarding } from "@/components/profile/Onboarding";
import { ProfileSwitcher } from "@/components/profile/ProfileSwitcher";
import { ParentPanel } from "@/components/parent/ParentPanel";
import { PinModal } from "@/components/parent/PinModal";
import { TopStage } from "@/components/stage/TopStage";
import { BookForm } from "@/components/tabs/BookForm";
import { Bookshelf } from "@/components/tabs/Bookshelf";
import { Adventure } from "@/components/tabs/Adventure";
import { Collection } from "@/components/tabs/Collection";
import { TabBar, type TabId } from "@/components/tabs/TabBar";
import { Wardrobe } from "@/components/tabs/Wardrobe";
import { useAppState } from "@/store/AppStateProvider";
import type { UserState } from "@/lib/types";

/** PIN 을 입력한 뒤 할 일 */
type PinIntent = { kind: "parent" } | { kind: "switch"; id: string } | { kind: "add" };

export function BookstoreApp() {
  const { profile, books, progress, region, switchProfile, setupProfile, addProfile, isParentUnlocked, unlockParent } = useAppState();
  const [tab, setTab] = useState<TabId>("write");
  const [pin, setPin] = useState<PinIntent | null>(null);
  const [parentMode, setParentMode] = useState(false);
  const [profilesOpen, setProfilesOpen] = useState(false);
  const [candyOpen, setCandyOpen] = useState(false);
  const [adding, setAdding] = useState(false);

  const pending = books.filter((b) => b.status === "PENDING").length;
  const needsSetup = profile.selectedTribe === null;
  // 지금 마을의 보스가 나타났는데 아직 정화 전이면 모험 탭에 표시
  const townBoss = progress.towns[region.id]?.boss;
  const adventureBadge = townBoss?.appeared && !townBoss.defeated ? "!" : undefined;

  /** 부모 권한이 필요한 일: 최근에 PIN 을 입력했으면 바로, 아니면 PIN 먼저 */
  function withParent(intent: PinIntent) {
    if (isParentUnlocked()) run(intent);
    else setPin(intent);
  }
  function run(intent: PinIntent) {
    if (intent.kind === "parent") setParentMode(true);
    if (intent.kind === "switch") switchProfile(intent.id);
    if (intent.kind === "add") setAdding(true);
  }
  function pick(p: UserState) {
    setProfilesOpen(false);
    if (p.childProfileId === profile.childProfileId) return;
    if (p.profileType === "parent") withParent({ kind: "switch", id: p.childProfileId });
    else switchProfile(p.childProfileId);
  }

  return (
    <main className="mx-auto flex h-dvh max-w-2xl flex-col overflow-hidden bg-cream sm:border-x-4 sm:border-ink">
      {/* 상단 40%: 지금 머무는 마을 + 메인·파트너 캐릭터 */}
      <TopStage onProfiles={() => setProfilesOpen(true)} onCandy={() => setCandyOpen(true)} onParentMode={() => withParent({ kind: "parent" })} />

      {/* 하단 60%: 탭 */}
      <section className="relative flex min-h-0 flex-1 flex-col z-10 bg-cream shadow-[0_-6px_16px_rgba(194,120,60,0.15)]">
        <div className="px-4 pt-4">
          <TabBar tab={tab} onChange={setTab} badge={{ shelf: pending, collection: progress.recruitAvailable ? "!" : undefined, adventure: adventureBadge }} />
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-10 pt-5" key={`${tab}:${profile.childProfileId}`}>
          <div className="anim-fade">
            {tab === "write" && <BookForm onDone={() => setTab("shelf")} />}
            {tab === "adventure" && <Adventure />}
            {tab === "wardrobe" && <Wardrobe />}
            {tab === "collection" && <Collection />}
            {tab === "shelf" && <Bookshelf onWrite={() => setTab("write")} />}
          </div>
        </div>
      </section>

      <ProfileSwitcher open={profilesOpen} onClose={() => setProfilesOpen(false)} onPick={pick} onAdd={() => (setProfilesOpen(false), withParent({ kind: "add" }))} />
      <CandySheet open={candyOpen} onClose={() => setCandyOpen(false)} />
      <PinModal
        open={pin !== null}
        onClose={() => setPin(null)}
        onSuccess={() => {
          unlockParent();
          if (pin) run(pin);
          setPin(null);
        }}
      />
      {parentMode && <ParentPanel onExit={() => setParentMode(false)} onAddProfile={() => setAdding(true)} />}

      {/* 처음 실행: 이름 + 종족 고르기 (닫을 수 없음) */}
      <Onboarding
        open={needsSetup && !parentMode && pin === null}
        mode="setup"
        defaultName={profile.name}
        onDone={({ name, tribe }) => setupProfile(name, tribe)}
        onRestore={() => setPin({ kind: "parent" })}
      />
      {/* 가족 추가 */}
      <Onboarding
        open={adding}
        mode="add"
        defaultName=""
        onCancel={() => setAdding(false)}
        onDone={(v) => {
          addProfile(v);
          setAdding(false);
          setParentMode(false);
        }}
      />
      {/* 축하 팝업은 부모 대시보드·온보딩이 닫힌 뒤에 */}
      {!needsSetup && !parentMode && !adding && <CelebrationModal onGoCollection={() => setTab("collection")} onGoAdventure={() => setTab("adventure")} />}
    </main>
  );
}
