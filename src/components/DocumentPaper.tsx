import { useEffect, useState } from 'react';
import {
  BookmarkCheck,
  BookmarkPlus,
  Check,
  Pin,
  PinOff,
  Square,
  Volume2,
} from 'lucide-react';
import { speakText, stopSpeech } from '../lib/tts';
import type { DocumentItem, DocumentKind, Suspect, VoicePreference } from '../types/case';

interface DocumentPaperProps {
  doc: DocumentItem;
  suspects: Suspect[];
  isPinned: boolean;
  collectedClues: string[];
  voicePreference: VoicePreference;
  onTogglePin: () => void;
  onToggleClue: (clue: string) => void;
}

const KIND_LABELS: Record<DocumentKind, string> = {
  report: 'Biên bản kỹ thuật / hiện trường',
  testimony: 'Bản ghi lời khai',
  receipt: 'Biên lai & giấy tờ kèm theo',
  chat: 'Trích xuất tin nhắn',
  note: 'Ghi chép sổ tay',
  photo: 'Ảnh chụp hiện trường',
};

export function DocumentPaper({
  doc,
  suspects,
  isPinned,
  collectedClues,
  voicePreference,
  onTogglePin,
  onToggleClue,
}: DocumentPaperProps) {
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    stopSpeech();
    setSpeaking(false);
    return () => {
      stopSpeech();
    };
  }, [doc.id]);

  const handleToggleSpeech = () => {
    if (speaking) {
      stopSpeech();
      setSpeaking(false);
      return;
    }

    const fullText = [
      doc.title,
      ...(doc.messages ? doc.messages.map((m) => `${m.sender}: ${m.text}`) : []),
      ...doc.body,
    ].join('. ');

    const started = speakText(fullText, voicePreference, () => setSpeaking(false), doc.audioUrl);
    setSpeaking(started);
  };

  const relatedSuspects = suspects.filter((s) => doc.suspectIds.includes(s.id));

  const paperTone =
    doc.kind === 'receipt'
      ? 'bg-[#efe6d0] text-[#242018] border-dashed border-[#8a7a5a]'
      : doc.kind === 'note'
        ? 'bg-[#f4ecd6] text-[#231f16] border-[#c4b48f]'
        : doc.kind === 'chat'
          ? 'bg-[#12161d] text-paper border-white/15'
          : 'bg-[#e9e1ce] text-[#1e1b16] border-[#b7a98c]';

  const isDarkPaper = doc.kind === 'chat';

  return (
    <div className="space-y-4">
      {/* Action toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-[3px] border border-brass/35 bg-brass/10 px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-brass-light">
            {doc.code}
          </span>
          <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-mute">
            {KIND_LABELS[doc.kind]}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {voicePreference !== 'off' && (
            <button
              type="button"
              onClick={handleToggleSpeech}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-[3px] border px-3 py-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.12em] transition ${
                speaking
                  ? 'border-amber-400/70 bg-amber-500/20 text-amber-200'
                  : 'border-white/20 bg-ink-900/70 text-paper/80 hover:border-brass/50 hover:text-brass-light'
              }`}
            >
              {speaking ? <Square className="size-3" /> : <Volume2 className="size-3.5" />}
              {speaking ? 'Dừng đọc' : 'Nghe tài liệu'}
            </button>
          )}

          <button
            type="button"
            onClick={onTogglePin}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-[3px] border px-3 py-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.12em] transition ${
              isPinned
                ? 'border-crimson-bright/60 bg-crimson/20 text-[#ffb4a8] hover:bg-crimson/30'
                : 'border-brass/45 bg-brass/10 text-brass-light hover:bg-brass/20'
            }`}
          >
            {isPinned ? <PinOff className="size-3.5" /> : <Pin className="size-3.5" />}
            {isPinned ? 'Gỡ khỏi bảng dây đỏ' : 'Ghim lên bảng dây đỏ'}
          </button>
        </div>
      </div>

      {/* Physical document sheet */}
      <article
        className={`relative overflow-hidden rounded-[6px] border p-6 shadow-[0_20px_48px_rgb(0_0_0/0.55)] sm:p-8 ${paperTone}`}
      >
        {/* Subtle stamp for reports */}
        {doc.kind === 'report' && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-5 top-5 rotate-6 rounded-[3px] border-2 border-[#a83226]/70 px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#a83226]/75"
          >
            Hồ sơ mật
          </div>
        )}

        {/* Header */}
        <header
          className={`border-b pb-4 ${
            isDarkPaper ? 'border-white/15' : 'border-[#231f16]/20 border-dashed'
          }`}
        >
          <h2
            className={`font-display text-3xl font-bold leading-tight sm:text-4xl ${
              isDarkPaper ? 'text-paper' : 'text-[#1c1813]'
            }`}
          >
            {doc.title}
          </h2>
          <div
            className={`mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11px] ${
              isDarkPaper ? 'text-paper/60' : 'text-[#4d4436]'
            }`}
          >
            <span>Thời gian: {doc.timestamp}</span>
            <span>Nguồn: {doc.source}</span>
          </div>
        </header>

        {/* Body */}
        <div className="mt-5 space-y-4">
          {doc.kind === 'chat' && doc.messages ? (
            <div className="space-y-3 rounded-[8px] border border-white/10 bg-[#0b0e13] p-4">
              {doc.messages.map((msg, idx) => (
                <div
                  key={`${doc.id}-msg-${idx}`}
                  className={`flex flex-col ${msg.isSelf ? 'items-end' : 'items-start'}`}
                >
                  <span className="mb-1 font-mono text-[10px] text-paper/45">
                    {msg.sender} · {msg.time}
                  </span>
                  <p
                    className={`max-w-[85%] rounded-lg px-3.5 py-2 text-sm leading-relaxed ${
                      msg.isSelf
                        ? 'bg-brass/25 text-paper border border-brass/40'
                        : 'bg-ink-850 text-paper/90 border border-white/10'
                    }`}
                  >
                    {msg.text}
                  </p>
                </div>
              ))}
            </div>
          ) : null}

          <div
            className={`space-y-3.5 text-[15px] leading-relaxed ${
              doc.kind === 'note'
                ? 'font-hand text-[20px] leading-[1.6] text-[#282218]'
                : doc.kind === 'receipt'
                  ? 'font-mono text-[13px] leading-relaxed text-[#242018]'
                  : isDarkPaper
                    ? 'text-paper/80'
                    : 'text-[#262119]'
            }`}
          >
            {doc.body.map((paragraph, idx) => (
              <p
                key={`${doc.id}-p-${idx}`}
                className={
                  doc.kind === 'testimony'
                    ? 'border-l-2 border-[#a87c32]/60 pl-4 italic'
                    : doc.kind === 'report'
                      ? 'flex gap-3'
                      : ''
                }
              >
                {doc.kind === 'report' && (
                  <span className="shrink-0 font-mono text-xs font-semibold text-[#786a50]">
                    0{idx + 1}.
                  </span>
                )}
                <span>{paragraph}</span>
              </p>
            ))}
          </div>
        </div>

        {/* Related suspects tags */}
        {relatedSuspects.length > 0 && (
          <div
            className={`mt-6 flex flex-wrap items-center gap-2 border-t pt-4 ${
              isDarkPaper ? 'border-white/10' : 'border-[#231f16]/15'
            }`}
          >
            <span
              className={`font-mono text-[10px] uppercase tracking-[0.14em] ${
                isDarkPaper ? 'text-mute' : 'text-[#5f5544]'
              }`}
            >
              Liên quan tới:
            </span>
            {relatedSuspects.map((s) => (
              <span
                key={s.id}
                className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                  isDarkPaper
                    ? 'bg-white/10 text-paper'
                    : 'bg-[#231f16]/10 text-[#231f16]'
                }`}
              >
                {s.name}
              </span>
            ))}
          </div>
        )}
      </article>

      {/* Interactive clue collection strip */}
      <div className="dossier-panel rounded-[6px] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-brass-light">
            Chi tiết đáng chú ý (bấm để đánh dấu vào sổ tay)
          </p>
          <span className="font-mono text-[10px] text-mute">
            Đã đánh dấu {doc.clues.filter((c) => collectedClues.includes(c)).length}/
            {doc.clues.length}
          </span>
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {doc.clues.map((clue) => {
            const collected = collectedClues.includes(clue);
            return (
              <button
                key={clue}
                type="button"
                onClick={() => onToggleClue(clue)}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-[4px] border px-3 py-1.5 text-xs transition ${
                  collected
                    ? 'border-emerald-400/60 bg-emerald-500/15 text-emerald-200'
                    : 'border-white/15 bg-ink-900 text-paper/80 hover:border-brass/50 hover:text-paper'
                }`}
              >
                {collected ? (
                  <BookmarkCheck className="size-3.5 text-emerald-300" />
                ) : (
                  <BookmarkPlus className="size-3.5 text-brass-light" />
                )}
                {clue}
                {collected && <Check className="size-3 text-emerald-300" />}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
