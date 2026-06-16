import { Plus } from "lucide-react";
import { AppShell } from "@/src/components/layout/AppShell";

const farms = [
  { name: "Demo Aquaponics Farm", location: "Seoul", beds: 3, devices: 8 },
  { name: "교육용 베드", location: "Lab A", beds: 1, devices: 3 }
];

export default function FarmsPage() {
  return (
    <AppShell>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-black uppercase text-[#226f54]">Farm</p>
          <h1 className="text-3xl font-black">농장 관리</h1>
        </div>
        <button className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#226f54] px-4 font-bold text-white">
          <Plus className="h-4 w-4" aria-hidden />
          농장 추가
        </button>
      </div>
      <section className="grid gap-4 md:grid-cols-2">
        {farms.map((farm) => (
          <article key={farm.name} className="rounded-lg border border-[#dfe6dc] bg-white p-5">
            <h2 className="text-xl font-black">{farm.name}</h2>
            <p className="mt-1 text-sm font-semibold text-[#66736b]">{farm.location}</p>
            <dl className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-lg bg-[#f3f7f2] p-3">
                <dt className="text-xs font-bold text-[#66736b]">재배 베드</dt>
                <dd className="mt-1 text-2xl font-black">{farm.beds}</dd>
              </div>
              <div className="rounded-lg bg-[#f3f7f2] p-3">
                <dt className="text-xs font-bold text-[#66736b]">연결 장치</dt>
                <dd className="mt-1 text-2xl font-black">{farm.devices}</dd>
              </div>
            </dl>
          </article>
        ))}
      </section>
    </AppShell>
  );
}
