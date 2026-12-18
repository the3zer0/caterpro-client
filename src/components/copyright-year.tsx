"use client";

import { useSyncExternalStore } from "react";

function subscribe(): () => void {
  return () => {};
}

function getYearSnapshot(): number {
  return new Date().getFullYear();
}

function getServerSnapshot(): null {
  return null;
}

export function CopyrightYear() {
  const year = useSyncExternalStore(
    subscribe,
    getYearSnapshot,
    getServerSnapshot,
  );
  return year ? <>© {year}</> : <>©</>;
}
