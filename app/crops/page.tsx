import { Camera, Leaf } from "lucide-react";
import { AppShell } from "@/src/components/layout/AppShell";

const crops = [
  { name: "상추 A구역", stage: "생장기", progress: 68, harvest: "12일 후" },
  { name: "바질 테스트", stage: "활착기", progress: 32, harvest: "24일 후" }
];

export default function CropsPage() {
  return (
    <AppShell>
      <div className="mb-6">
        <p className="text-sm font-black uppercase text-[#226f54]">Crops</p>
        <h1 className="text-3xl font-black">작물 관리</h1>
      </div>
      <section className="grid gap-4 md:grid-cols-2">
        {crops.map((crop) => (
          <article key={crop.name} className="rounded-lg border border-[#dfe6dc] bg-white p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-xl font-black">{crop.name}</h2>
                <p className="mt-1 text-sm font-semibold text-[#66736b]">{crop.stage}</p>
              </div>
              <Leaf className="h-6 w-6 text-[#226f54]" aria-hidden />
            </div>
            <div className="mt-5 h-3 overflow-hidden rounded-full bg-[#e5ece2]">
              <div className="h-full bg-[#226f54]" style={{ width: `${crop.progress}%` }} />
            </div>
            <div className="mt-4 flex items-center justify-between text-sm font-bold">
              <span>{crop.progress}% 진행</span>
              <span className="text-[#226f54]">{crop.harvest}</span>
            </div>
            <button className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-lg border border-[#ccd8cf] px-3 text-sm font-bold">
              <Camera className="h-4 w-4" aria-hidden />
              생장 로그 추가
            </button>
          </article>
        ))}
      </section>
    </AppShell>
  );
}
