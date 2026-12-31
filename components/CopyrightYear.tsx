"use client";

import { useSyncExternalStore } from "react";
import { formatKolkataYear, millisecondsUntilKolkataMidnight } from "@/lib/kolkata-time";

function currentYear() {
  return formatKolkataYear(Date.now());
}

function subscribe(refresh: () => void) {
  // Wake at Kolkata midnight without relying on a rebuild or a year-long timer.
  let timer: number;
  function schedule() {
    timer = window.setTimeout(() => {
      refresh();
      schedule();
    }, millisecondsUntilKolkataMidnight(Date.now()));
  }
  schedule();
  document.addEventListener("visibilitychange", refresh);
  window.addEventListener("pageshow", refresh);
  return () => {
    window.clearTimeout(timer);
    document.removeEventListener("visibilitychange", refresh);
    window.removeEventListener("pageshow", refresh);
  };
}

export default function CopyrightYear() {
  const year = useSyncExternalStore(subscribe, currentYear, currentYear);
  return <span suppressHydrationWarning>{year}</span>;
}
