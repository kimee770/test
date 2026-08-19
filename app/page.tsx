import { redirect } from "next/navigation";

// 루트는 기본 색으로 리다이렉트 (uicolors.app과 동일하게 예시 색상)
export default function Home() {
  redirect("/generate/81bd24");
}
