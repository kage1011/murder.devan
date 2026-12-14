import { Award, Medal, Trophy } from 'lucide-react';
import { buildLeaderboard } from '../lib/leaderboard';
import type { PlayerProfile } from '../types/case';

interface LeaderboardPageProps {
  profile: PlayerProfile;
  onOpenCases: () => void;
}

export function LeaderboardPage({ profile, onOpenCases }: LeaderboardPageProps) {
  const entries = buildLeaderboard(profile);

  return (
    <section className="desk-surface min-h-[calc(100dvh-3.5rem)] py-14">
      <div className="mx-auto max-w-4xl px-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-brass-light">
              Bảng vinh danh thám tử · Phố Bến Đá
            </p>
            <h1 className="mt-2 font-display text-4xl font-bold text-paper sm:text-5xl">
              Bảng xếp hạng uy tín
            </h1>
          </div>
          <span className="rounded-full border border-white/15 bg-ink-900 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-mute">
            Chế độ cục bộ · Sẵn sàng kết nối Supabase
          </span>
        </div>

        <div className="dossier-panel mt-8 overflow-hidden rounded-[8px]">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-white/10 bg-ink-950/60 font-mono text-[10px] uppercase tracking-[0.16em] text-mute">
                <tr>
                  <th className="px-5 py-3.5">Hạng</th>
                  <th className="px-5 py-3.5">Thám tử</th>
                  <th className="hidden px-5 py-3.5 sm:table-cell">Danh hiệu</th>
                  <th className="px-5 py-3.5 text-center">Vụ phá</th>
                  <th className="px-5 py-3.5 text-right">Uy tín</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {entries.map((entry, idx) => {
                  const rankNum = idx + 1;
                  return (
                    <tr
                      key={entry.id}
                      className={
                        entry.isCurrentUser
                          ? 'bg-brass/15 text-paper'
                          : 'text-paper/80 hover:bg-white/[0.03]'
                      }
                    >
                      <td className="px-5 py-4 font-mono text-sm font-semibold">
                        <span className="inline-flex items-center gap-1.5">
                          {rankNum === 1 && <Trophy className="size-4 text-amber-300" />}
                          {rankNum === 2 && <Medal className="size-4 text-slate-300" />}
                          {rankNum === 3 && <Award className="size-4 text-amber-600" />}
                          #{rankNum}
                        </span>
                      </td>
                      <td className="px-5 py-4 font-medium">
                        {entry.name}
                        {entry.isCurrentUser && (
                          <span className="ml-2 rounded bg-brass/25 px-1.5 py-0.5 font-mono text-[9px] uppercase text-brass-light">
                            Bạn
                          </span>
                        )}
                      </td>
                      <td className="hidden px-5 py-4 text-xs text-paper/60 sm:table-cell">
                        {entry.rankTitle}
                      </td>
                      <td className="px-5 py-4 text-center font-mono text-xs">
                        {entry.solvedCount}
                      </td>
                      <td className="px-5 py-4 text-right font-mono text-base font-semibold text-brass-light">
                        {entry.reputation}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 text-xs text-paper/60">
          <p>
            Điểm đối chiếu hiện dùng dữ liệu mẫu cục bộ. Khi cấu hình Supabase (`supabase/schema.sql`),
            bảng sẽ đồng bộ xếp hạng trực tuyến theo thời gian thực.
          </p>
          <button
            type="button"
            onClick={onOpenCases}
            className="btn-brass cursor-pointer rounded-[3px] px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.12em]"
          >
            Phá án để tăng hạng →
          </button>
        </div>
      </div>
    </section>
  );
}
