import { redirect } from "next/navigation";
import { isValidHex, normalizeHex } from "@/lib/color";
import Generator from "@/components/Generator";

export default function GeneratePage({
  params,
}: {
  params: { hex: string };
}) {
  const raw = decodeURIComponent(params.hex);
  if (!isValidHex(raw)) {
    redirect("/generate/81bd24");
  }
  const hex = normalizeHex(raw);
  // 표준형(6자리 소문자)이 아니면 정규화된 URL로 이동
  if ("#" + raw.replace(/^#/, "").toLowerCase() !== hex) {
    redirect(`/generate/${hex.slice(1)}`);
  }
  return <Generator baseHex={hex} />;
}
