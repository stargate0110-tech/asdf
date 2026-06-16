import Link from "next/link";
import { Bell, Gauge, Leaf, Settings, ShieldCheck, SlidersHorizontal } from "lucide-react";

const navItems = [
  { href: "/dashboard", label: "대시보드", icon: Gauge },
  { href: "/farms", label: "농장", icon: Leaf },
  { href: "/crops", label: "작물", icon: Leaf },
  { href: "/control", label: "제어", icon: SlidersHorizontal },
  { href: "/notifications", label: "알림", icon: Bell },
  { href: "/admin", label: "관리자", icon: ShieldCheck }
];

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#f5f7f3] text-[#172018]">
      <aside className="fixed left-0 top-0 z-20 hidden h-screen w-64 border-r border-[#dfe6dc] bg-white/92 px-4 py-5 lg:block">
        <Link href="/dashboard" className="mb-8 flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-lg bg-[#226f54] text-sm font-black text-white">
            AG
          </span>
          <span>
            <strong className="block text-lg leading-tight">AquaGrow</strong>
            <span className="text-xs font-semibold text-[#66736b]">Control Platform</span>
          </span>
        </Link>
        <nav className="grid gap-1" aria-label="주요 메뉴">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-bold text-[#334138] hover:bg-[#edf4ef]"
              >
                <Icon className="h-4 w-4" aria-hidden />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>

      <header className="sticky top-0 z-10 border-b border-[#dfe6dc] bg-white/90 px-4 py-3 backdrop-blur lg:ml-64 lg:px-8">
        <div className="flex items-center justify-between gap-3">
          <Link href="/dashboard" className="font-black lg:hidden">
            AquaGrow
          </Link>
          <div className="hidden text-sm font-semibold text-[#66736b] sm:block">
            초보자도 관리 가능한 아쿠아포닉스 자동 생장 제어
          </div>
          <Link
            href="/login"
            className="rounded-lg border border-[#ccd8cf] bg-white px-4 py-2 text-sm font-bold"
          >
            로그인
          </Link>
        </div>
      </header>

      <main className="pb-20 lg:ml-64">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">{children}</div>
      </main>

      <nav className="fixed bottom-0 left-0 right-0 z-20 grid grid-cols-5 border-t border-[#dfe6dc] bg-white lg:hidden">
        {navItems.slice(0, 5).map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="grid min-h-16 place-items-center gap-1 text-[11px] font-bold text-[#334138]"
            >
              <Icon className="h-5 w-5" aria-hidden />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
