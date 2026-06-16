import { Activity, Bell, Droplets, Leaf, Thermometer, Wifi } from "lucide-react";
import { SensorChart } from "@/src/components/charts/SensorChart";
import { StatusCard } from "@/src/components/dashboard/StatusCard";
import { AppShell } from "@/src/components/layout/AppShell";

const sensors = [
  { label: "pH", value: "6.4", status: "정상", range: "권장 5.8 - 6.5" },
  { label: "EC", value: "1.2 mS/cm", status: "정상", range: "권장 0.8 - 1.6" },
  { label: "수온", value: "23.1°C", status: "정상", range: "권장 18 - 24°C" },
  { label: "용존산소", value: "6.8 mg/L", status: "정상", range: "권장 5.0 이상" }
];

export default function DashboardPage() {
  return (
    <AppShell>
      <section className="mb-6 grid gap-2">
        <p className="text-sm font-black uppercase text-[#226f54]">Live Farm Dashboard</p>
        <h1 className="text-3xl font-black tracking-normal sm:text-4xl">
          오늘의 생장 환경은 안정적입니다.
        </h1>
        <p className="max-w-3xl text-base font-medium leading-7 text-[#66736b]">
          센서 상태, 작물 생장, 자동 제어 이력을 한 화면에서 확인하고 위험 신호가 감지되면
          즉시 알림으로 전환합니다.
        </p>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatusCard title="활성 작물" value="24주" detail="상추 18주, 바질 6주" icon={Leaf} />
        <StatusCard
          title="센서 노드"
          value="8 / 8"
          detail="모든 장치가 최근 5분 내 응답"
          icon={Wifi}
          tone="blue"
        />
        <StatusCard
          title="자동 제어"
          value="3개"
          detail="pH, 수온, 조명 규칙 활성"
          icon={Activity}
          tone="amber"
        />
        <StatusCard
          title="미확인 알림"
          value="1건"
          detail="수위 센서 점검 권장"
          icon={Bell}
          tone="red"
        />
      </section>

      <section className="mt-6 grid gap-4 xl:grid-cols-[1.4fr_0.8fr]">
        <article className="rounded-lg border border-[#dfe6dc] bg-white p-4">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-black">24시간 센서 추이</h2>
              <p className="text-sm font-medium text-[#66736b]">pH와 수온의 안정성을 확인합니다.</p>
            </div>
            <Droplets className="h-5 w-5 text-[#226f54]" aria-hidden />
          </div>
          <div className="h-72">
            <SensorChart />
          </div>
        </article>

        <article className="rounded-lg border border-[#dfe6dc] bg-white p-4">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-black">현재 센서값</h2>
            <Thermometer className="h-5 w-5 text-[#2563eb]" aria-hidden />
          </div>
          <div className="grid gap-3">
            {sensors.map((sensor) => (
              <div
                key={sensor.label}
                className="grid grid-cols-[1fr_auto] gap-3 rounded-lg border border-[#e4ebe1] p-3"
              >
                <div>
                  <strong>{sensor.label}</strong>
                  <p className="mt-1 text-xs font-semibold text-[#66736b]">{sensor.range}</p>
                </div>
                <div className="text-right">
                  <strong className="block">{sensor.value}</strong>
                  <span className="text-xs font-black text-[#226f54]">{sensor.status}</span>
                </div>
              </div>
            ))}
          </div>
        </article>
      </section>
    </AppShell>
  );
}
