import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { AppShell } from "@/src/components/layout/AppShell";

const notifications = [
  { title: "수위 센서 점검 권장", message: "최근 30분간 수위 값 변동이 없습니다.", severity: "warning" },
  { title: "상추 A구역 생장 안정", message: "최근 24시간 pH와 수온이 권장 범위입니다.", severity: "info" }
];

export default function NotificationsPage() {
  return (
    <AppShell>
      <div className="mb-6">
        <p className="text-sm font-black uppercase text-[#226f54]">Alerts</p>
        <h1 className="text-3xl font-black">알림</h1>
      </div>
      <section className="grid gap-3">
        {notifications.map((item) => {
          const Icon = item.severity === "warning" ? AlertTriangle : CheckCircle2;
          return (
            <article key={item.title} className="flex gap-3 rounded-lg border border-[#dfe6dc] bg-white p-4">
              <Icon className="mt-1 h-5 w-5 text-[#b86e00]" aria-hidden />
              <div>
                <h2 className="font-black">{item.title}</h2>
                <p className="mt-1 text-sm font-semibold text-[#66736b]">{item.message}</p>
              </div>
            </article>
          );
        })}
      </section>
    </AppShell>
  );
}
