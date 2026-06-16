import { Power, SlidersHorizontal } from "lucide-react";
import { AppShell } from "@/src/components/layout/AppShell";

const rules = [
  { name: "pH 보정 펌프", condition: "pH < 5.8", action: "도징 펌프 20초 작동", enabled: true },
  { name: "수온 냉각", condition: "수온 > 26°C", action: "냉각 장치 ON", enabled: true },
  { name: "야간 조명", condition: "조도 < 300 lux", action: "LED 조명 ON", enabled: false }
];

export default function ControlPage() {
  return (
    <AppShell>
      <div className="mb-6">
        <p className="text-sm font-black uppercase text-[#226f54]">Automation</p>
        <h1 className="text-3xl font-black">자동 제어 설정</h1>
      </div>
      <section className="grid gap-3">
        {rules.map((rule) => (
          <article
            key={rule.name}
            className="grid gap-4 rounded-lg border border-[#dfe6dc] bg-white p-4 sm:grid-cols-[1fr_auto]"
          >
            <div className="flex gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-lg bg-[#e8f4ed] text-[#226f54]">
                <SlidersHorizontal className="h-5 w-5" aria-hidden />
              </span>
              <div>
                <h2 className="font-black">{rule.name}</h2>
                <p className="mt-1 text-sm font-semibold text-[#66736b]">
                  {rule.condition}이면 {rule.action}
                </p>
              </div>
            </div>
            <button
              className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-lg px-4 text-sm font-black ${
                rule.enabled ? "bg-[#226f54] text-white" : "border border-[#ccd8cf] bg-white"
              }`}
            >
              <Power className="h-4 w-4" aria-hidden />
              {rule.enabled ? "활성" : "비활성"}
            </button>
          </article>
        ))}
      </section>
    </AppShell>
  );
}
