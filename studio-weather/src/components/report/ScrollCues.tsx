"use client";

import { useEffect } from "react";

/**
 * 화면 아래에 있는 [data-cue] 요소만 "대기" 상태로 두었다가 보이면 푼다.
 * 스크립트가 없거나 모션을 줄인 환경에서는 처음부터 완성된 상태로 보인다.
 */
export function ScrollCues() {
  useEffect(() => {
    const read = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      document.documentElement.style.setProperty("--read", String(max > 0 ? Math.min(1, window.scrollY / max) : 0));
    };
    read();
    window.addEventListener("scroll", read, { passive: true });
    const stop = () => window.removeEventListener("scroll", read);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return stop;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          // 이미 지나친 요소도 풀어서, 앵커로 건너뛴 뒤 위로 올라와도 비어 보이지 않게 한다.
          if (!entry.isIntersecting && entry.boundingClientRect.top > 0) continue;
          (entry.target as HTMLElement).dataset.cue = "go";
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -18% 0px" },
    );
    document.querySelectorAll<HTMLElement>("[data-cue]").forEach((el) => {
      if (el.getBoundingClientRect().top < window.innerHeight) return;
      el.dataset.cue = "wait";
      observer.observe(el);
    });
    return () => {
      stop();
      observer.disconnect();
    };
  }, []);
  return null;
}
