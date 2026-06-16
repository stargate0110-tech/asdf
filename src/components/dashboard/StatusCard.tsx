import type { LucideIcon } from "lucide-react";

type StatusCardProps = {
  title: string;
  value: string;
  detail: string;
  icon: LucideIcon;
  tone?: "green" | "blue" | "amber" | "red";
};

const tones = {
  green: "bg-[#e8f4ed] text-[#226f54]",
  blue: "bg-[#eaf1ff] text-[#2563eb]",
  amber: "bg-[#fff4df] text-[#b86e00]",
  red: "bg-[#fff0ef] text-[#b42318]"
};

export function StatusCard({ title, value, detail, icon: Icon, tone = "green" }: StatusCardProps) {
  return (
    <article className="rounded-lg border border-[#dfe6dc] bg-white p-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-bold text-[#66736b]">{title}</p>
          <strong className="mt-2 block text-2xl">{value}</strong>
        </div>
        <span className={`grid h-10 w-10 place-items-center rounded-lg ${tones[tone]}`}>
          <Icon className="h-5 w-5" aria-hidden />
        </span>
      </div>
      <p className="mt-4 text-sm font-medium text-[#66736b]">{detail}</p>
    </article>
  );
}
