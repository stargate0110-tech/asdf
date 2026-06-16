import { Database, ShieldCheck, Wifi } from "lucide-react";
import { AppShell } from "@/src/components/layout/AppShell";
import { StatusCard } from "@/src/components/dashboard/StatusCard";

export default function AdminPage() {
  return (
    <AppShell>
      <div className="mb-6">
        <p className="text-sm font-black uppercase text-[#226f54]">Admin</p>
        <h1 className="text-3xl font-black">관리자 페이지</h1>
      </div>
      <section className="grid gap-4 md:grid-cols-3">
        <StatusCard title="API" value="OK" detail="라우트 상태 정상" icon={ShieldCheck} />
        <StatusCard title="PostgreSQL" value="대기" detail="Docker Compose 연결 필요" icon={Database} tone="blue" />
        <StatusCard title="MQTT" value="대기" detail="Mosquitto broker 연결 필요" icon={Wifi} tone="amber" />
      </section>
    </AppShell>
  );
}
