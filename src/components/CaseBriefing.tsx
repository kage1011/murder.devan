import {
  ArrowLeft,
  ArrowRight,
  FileSearch,
  MessageSquareText,
  Receipt,
  StickyNote,
  FileText,
  Camera,
  FolderOpen,
} from 'lucide-react';
import type { CaseFile, DocumentKind } from '../types/case';

interface CaseBriefingProps {
  caseFile: CaseFile;
  onBack: () => void;
  onStartInvestigation: () => void;
}

const DOC_KIND_META: Record<DocumentKind, { label: string; icon: typeof FileText }> = {
  report: { label: 'Biên bản', icon: FileSearch },
  testimony: { label: 'Lời khai', icon: MessageSquareText },
  receipt: { label: 'Hóa đơn', icon: Receipt },
  chat: { label: 'Tin nhắn', icon: MessageSquareText },
  note: { label: 'Ghi chú', icon: StickyNote },
  photo: { label: 'Ảnh chụp', icon: Camera },
};

export function CaseBriefing({ caseFile, onBack, onStartInvestigation }: CaseBriefingProps) {
  return (
    <section className="desk-surface min-h-[calc(100dvh-3.5rem)] py-12">
      <div className="mx-auto max-w-6xl px-5">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex cursor-pointer items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-paper/65 transition hover:text-brass-light"
        >
          <ArrowLeft className="size-4" />
          Quay lại kho hồ sơ
        </button>

        {/* Case header */}
        <div className="dossier-panel relative mt-6 overflow-hidden rounded-[8px]">
          {caseFile.sceneImage && (
            <div className="relative h-52 w-full overflow-hidden border-b border-white/10 sm:h-64">
              <img
                src={caseFile.sceneImage}
                alt={caseFile.title}
                onError={(e) => {
                  e.currentTarget.parentElement?.classList.add('hidden');
                }}
                className="size-full object-cover object-center opacity-85"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#12151a] via-[#12151a]/45 to-transparent"
              />
              <span className="absolute bottom-3 left-6 font-mono text-[10px] uppercase tracking-[0.18em] text-brass-light/90">
                Hiện trường · {caseFile.location}
              </span>
            </div>
          )}

          <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-brass-light">
              Hồ sơ {caseFile.number} · Sẵn sàng điều tra
            </span>
            <span className="rounded-full border border-brass/35 bg-brass/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-brass-light">
              {caseFile.documents.length} tài liệu · {caseFile.suspects.length} nghi phạm ·{' '}
              {caseFile.contradictions.length} mâu thuẫn logic
            </span>
          </div>

          <h1 className="mt-4 font-display text-4xl font-bold text-paper sm:text-5xl">
            {caseFile.title}
          </h1>
          <p className="mt-2 font-display text-xl italic text-brass-light/90">
            {caseFile.subtitle}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onStartInvestigation}
              className="btn-brass inline-flex cursor-pointer items-center gap-2 rounded-[3px] px-7 py-3.5 font-mono text-xs font-semibold uppercase tracking-[0.14em]"
            >
              <FolderOpen className="size-4" />
              Cắt dây hộp hồ sơ · Bắt đầu điều tra
              <ArrowRight className="size-4" />
            </button>
          </div>

          <div className="mt-6 grid gap-4 border-t border-white/10 pt-6 md:grid-cols-2">
            <div>
              <h2 className="font-mono text-[11px] uppercase tracking-[0.16em] text-mute">
                Bối cảnh vụ việc
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-paper/80">{caseFile.hook}</p>
            </div>
            <div>
              <h2 className="font-mono text-[11px] uppercase tracking-[0.16em] text-mute">
                Tình trạng nạn nhân & hiện trường
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-paper/80">{caseFile.victimSummary}</p>
            </div>
          </div>
          </div>
        </div>

        {/* Suspects list */}
        <div className="mt-10">
          <h2 className="font-mono text-xs uppercase tracking-[0.18em] text-brass-light">
            01 · Danh sách người liên quan
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {caseFile.suspects.map((suspect) => (
              <div
                key={suspect.id}
                className="dossier-panel flex flex-col rounded-[6px] p-5"
              >
                <div className="flex items-center gap-3">
                  <div
                    className="flex size-11 shrink-0 items-center justify-center rounded-full border border-white/20 font-display text-lg font-bold text-paper"
                    style={{ backgroundColor: `${suspect.accentColor}33` }}
                  >
                    {suspect.avatarInitials}
                  </div>
                  <div className="min-w-0">
                    <h3 className="truncate font-display text-xl font-bold text-paper">
                      {suspect.name}
                    </h3>
                    <p className="truncate text-xs text-brass-light/90">
                      {suspect.role} · {suspect.age} tuổi
                    </p>
                  </div>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-paper/75">
                  <strong className="text-paper/90">Lời khai ban đầu:</strong>{' '}
                  {suspect.alibiSummary}
                </p>
                <p className="mt-2 text-[11px] text-mute">{suspect.relation}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Document inventory preview */}
        <div className="mt-10">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-mono text-xs uppercase tracking-[0.18em] text-brass-light">
              02 · Mục lục tài liệu trong hộp hồ sơ
            </h2>
            <button
              type="button"
              onClick={onStartInvestigation}
              className="inline-flex cursor-pointer items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-brass-light underline decoration-brass/50 underline-offset-4 hover:text-paper"
            >
              Mở bàn đọc & nối dây đỏ →
            </button>
          </div>

          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {caseFile.documents.map((doc) => {
              const meta = DOC_KIND_META[doc.kind];
              const Icon = meta.icon;
              return (
                <div
                  key={doc.id}
                  className="flex items-start gap-3 rounded-[5px] border border-white/10 bg-ink-900/75 p-4 transition hover:border-brass/35"
                >
                  <div className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-[4px] border border-brass/30 bg-brass/10 text-brass-light">
                    <Icon className="size-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-brass-light/85">
                        {doc.code} · {meta.label}
                      </span>
                      <span className="font-mono text-[10px] text-mute">{doc.timestamp}</span>
                    </div>
                    <h3 className="mt-1 font-display text-lg font-bold text-paper">{doc.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-paper/65">{doc.summary}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
