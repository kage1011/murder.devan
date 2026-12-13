import { FileText, FolderOpen, Home, Users } from 'lucide-react';

export type AppRoute = 'home' | 'cases' | 'briefing' | 'desk' | 'guide';

interface NavbarProps {
  route: AppRoute;
  onNavigate: (route: AppRoute) => void;
  detectiveName: string;
}

export function Navbar({ route, onNavigate, detectiveName }: NavbarProps) {
  const navItems: { id: AppRoute; label: string; icon: typeof Home }[] = [
    { id: 'home', label: 'Văn phòng', icon: Home },
    { id: 'cases', label: 'Hồ sơ', icon: FolderOpen },
    { id: 'guide', label: 'Cách chơi', icon: FileText },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-ink-950/85 shadow-[0_8px_24px_rgb(0_0_0/0.55)] backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-5">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="neon-amber shrink-0 cursor-pointer font-display text-2xl font-bold tracking-tight"
        >
          HỒ SƠ ĐÊM
        </button>

        <nav className="flex items-center gap-2 sm:gap-5">
          {navItems.map(({ id, label, icon: Icon }) => {
            const active =
              route === id || (id === 'cases' && (route === 'briefing' || route === 'desk'));
            return (
              <button
                key={id}
                type="button"
                onClick={() => onNavigate(id)}
                className={`hidden cursor-pointer items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] transition sm:inline-flex ${
                  active ? 'text-brass-light' : 'text-mute hover:text-paper'
                }`}
              >
                <Icon className="size-3.5" />
                {label}
              </button>
            );
          })}

          {detectiveName ? (
            <span className="hidden items-center gap-1.5 rounded-full border border-brass/30 bg-brass/10 px-3 py-1 text-xs text-brass-light lg:inline-flex">
              <Users className="size-3" />
              {detectiveName}
            </span>
          ) : null}

          <button
            type="button"
            onClick={() => onNavigate('cases')}
            className="btn-brass cursor-pointer rounded-[3px] px-4 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.14em]"
          >
            Chơi ngay
          </button>
        </nav>
      </div>
    </header>
  );
}
