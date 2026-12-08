"use client";

import { useState } from "react";
import { CatStage } from "@/components/cat/CatStage";
import { CelebrationModal } from "@/components/CelebrationModal";
import { ParentPanel } from "@/components/parent/ParentPanel";
import { PinModal } from "@/components/parent/PinModal";
import { BookForm } from "@/components/tabs/BookForm";
import { Bookshelf } from "@/components/tabs/Bookshelf";
import { TabBar, type TabId } from "@/components/tabs/TabBar";
import { Wardrobe } from "@/components/tabs/Wardrobe";
import { useAppState } from "@/store/AppStateProvider";

export function BookstoreApp() {
  const { state } = useAppState();
  const [tab, setTab] = useState<TabId>("write");
  const [pinOpen, setPinOpen] = useState(false);
  const [parentMode, setParentMode] = useState(false);

  const pending = state.books.filter((b) => b.status === "PENDING").length;

  return (
    <main className="mx-auto flex h-dvh max-w-2xl flex-col overflow-hidden bg-[#FFF8EF] shadow-xl sm:border-x sm:border-orange-100">
      {/* 상단 40%: 고양이 */}
      <CatStage onParentMode={() => setPinOpen(true)} />

      {/* 하단 60%: 탭 */}
      <section className="relative -mt-4 flex min-h-0 flex-1 flex-col rounded-t-3xl bg-[#FFF8EF] shadow-[0_-6px_20px_rgba(0,0,0,0.06)]">
        <div className="px-4 pt-4">
          <TabBar tab={tab} onChange={setTab} badge={{ shelf: pending }} />
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-8 pt-4" key={tab}>
          <div className="anim-fade">
            {tab === "write" && <BookForm onDone={() => setTab("shelf")} />}
            {tab === "wardrobe" && <Wardrobe />}
            {tab === "shelf" && <Bookshelf onWrite={() => setTab("write")} />}
          </div>
        </div>
      </section>

      <PinModal
        open={pinOpen}
        onClose={() => setPinOpen(false)}
        onSuccess={() => {
          setPinOpen(false);
          setParentMode(true);
        }}
      />
      {parentMode && <ParentPanel onExit={() => setParentMode(false)} />}
      <CelebrationModal />
    </main>
  );
}
