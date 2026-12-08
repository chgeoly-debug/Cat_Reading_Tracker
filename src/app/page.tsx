"use client";

import { AppStateProvider } from "@/store/AppStateProvider";
import { BookstoreApp } from "@/components/BookstoreApp";

export default function Home() {
  return (
    <AppStateProvider>
      <BookstoreApp />
    </AppStateProvider>
  );
}
