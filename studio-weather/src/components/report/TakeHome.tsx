"use client";

import { useState } from "react";
import { toCsv } from "@/lib/data";
import { saveBlob } from "@/lib/download";

export function TakeHome() {
  const [note, setNote] = useState("");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setNote("주소를 복사했습니다.");
    } catch {
      setNote("복사하지 못했습니다. 주소창의 주소를 직접 복사해 주세요.");
    }
  };
  return (
    <div className="take">
      <button
        type="button"
        className="solid"
        onClick={() => {
          saveBlob(new Blob(["\uFEFF" + toCsv()], { type: "text/csv;charset=utf-8" }), "studio-weather-2026.csv");
          setNote("CSV 파일을 저장했습니다.");
        }}
      >
        CSV 내려받기
      </button>
      <button type="button" className="outline" onClick={copy}>주소 복사</button>
      <p role="status">{note}</p>
    </div>
  );
}
