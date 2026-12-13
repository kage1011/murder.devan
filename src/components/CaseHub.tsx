import { ArrowRight, Clock, FileText, Lock, MapPin, Users } from 'lucide-react';
import type { CaseFile } from '../types/case';

interface CaseHubProps {
  cases: CaseFile[];
  onSelectCase: (caseFile: CaseFile) => void;
}

export function CaseHub({ cases, onSelectCase }: CaseHubProps) {
  return (
    <section className="desk-surface min-h-[calc(100dvh-3.5rem)] py-14">
      <div className="mx-auto max-w-6xl px-5">
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-brass-light">
          Kho hồ sơ · Phố Bến Đá
        </p>
        <h2 className="mt-2 font-display text-4xl font-bold text-paper sm:text-5xl">
          Những vụ án đang chờ lời giải
        </h2>
        <p className="mt-3 max-w-2xl text-sm text-paper/70 sm:text-base">
          Mỗi tập hồ sơ là một chuỗi lời khai, hóa đơn và tin nhắn có thật sự mâu thuẫn. Khép xong
          vụ đang mở để tiếp nhận hồ sơ kế tiếp.
        </p>

        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {cases.map((caseFile) => (
            <article
              key={caseFile.id}
              className="dossier-panel group relative flex flex-col justify-between rounded-[6px] p-6 transition hover:border-brass/45 sm:p-7"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-brass-light">
                    <span className="size-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgb(52_211_153/0.7)]" />
                    Hồ sơ {caseFile.number} · Đang mở
                  </span>

                  <span className="font-mono text-[11px] text-mute" title="Độ khó">
                    Độ khó{' '}
                    <span className="text-brass-light">
                      {'●'.repeat(caseFile.difficulty)}
                    </span>
                    <span className="text-white/20">
                      {'●'.repeat(5 - caseFile.difficulty)}
                    </span>
                  </span>
                </div>

                <h3 className="mt-4 font-display text-3xl font-bold text-paper">
                  {caseFile.title}
                </h3>
                <p className="mt-2 flex items-center gap-1.5 font-mono text-[11px] text-paper/55">
                  <MapPin className="size-3.5 text-brass" />
                  {caseFile.location} · {caseFile.dateLabel}
                </p>

                <p className="mt-4 text-sm leading-relaxed text-paper/75">{caseFile.hook}</p>
              </div>

              <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
                <div className="flex flex-wrap items-center gap-4 font-mono text-[11px] text-paper/65">
                  <span className="inline-flex items-center gap-1.5">
                    <FileText className="size-3.5 text-brass" />
                    {caseFile.documents.length} tài liệu
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Users className="size-3.5 text-brass" />
                    {caseFile.suspects.length} nghi phạm
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="size-3.5 text-brass" />~{caseFile.estimatedMinutes} phút
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectCase(caseFile)}
                  className="btn-brass inline-flex cursor-pointer items-center gap-2 rounded-[3px] px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.12em]"
                >
                  Nhận vụ này
                  <ArrowRight className="size-3.5" />
                </button>
              </div>
            </article>
          ))}

          {/* Locked teaser card */}
          <article className="flex flex-col items-center justify-center rounded-[6px] border border-dashed border-white/15 bg-ink-900/40 p-8 text-center">
            <div className="flex size-12 items-center justify-center rounded-full border border-white/15 bg-ink-850 text-mute">
              <Lock className="size-5" />
            </div>
            <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.18em] text-mute">
              Hồ sơ 02 · Chưa mở khóa
            </p>
            <h3 className="mt-2 font-display text-2xl font-semibold text-paper/75">
              Chưa ai gõ cửa
            </h3>
            <p className="mt-2 max-w-xs text-sm text-paper/50">
              Hoàn thành vụ án ở phòng trà Lam Sơn để mở tiếp câu chuyện ở phố Bến Đá.
            </p>
          </article>
        </div>
      </div>
    </section>
  );
}
