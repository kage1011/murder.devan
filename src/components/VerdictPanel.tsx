import { Award, CheckCircle2, Lightbulb, RotateCcw, Stamp, XCircle } from 'lucide-react';
import type { CaseFile, CaseProgress } from '../types/case';

interface VerdictPanelProps {
  caseFile: CaseFile;
  progress: CaseProgress;
  onSelectAnswer: (questionId: string, optionId: string) => void;
  onRevealHint: (questionId: string) => void;
  onSubmitVerdict: () => void;
  onResetCase: () => void;
  onBackHome: () => void;
}

export function VerdictPanel({
  caseFile,
  progress,
  onSelectAnswer,
  onRevealHint,
  onSubmitVerdict,
  onResetCase,
  onBackHome,
}: VerdictPanelProps) {
  const allAnswered = caseFile.questions.every((q) => Boolean(progress.answers[q.id]));
  const totalHintsUsed = Object.values(progress.hintsRevealed).reduce((sum, n) => sum + n, 0);
  const correctCount = caseFile.questions.filter(
    (q) => progress.answers[q.id] === q.correctOptionId,
  ).length;
  const allCorrect = progress.submitted && correctCount === caseFile.questions.length;

  return (
    <div className="space-y-6">
      {/* Intro summary */}
      <div className="dossier-panel rounded-[6px] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-brass-light">
              Báo cáo kết luận cho thân chủ
            </p>
            <h2 className="mt-1 font-display text-3xl font-bold text-paper">
              Chốt án · {caseFile.title}
            </h2>
          </div>
          <div className="flex flex-wrap gap-3 font-mono text-[11px]">
            <span className="rounded-[3px] border border-white/15 bg-ink-900 px-3 py-1.5 text-paper/80">
              Mâu thuẫn: <b className="text-brass-light">{progress.discoveredContradictionIds.length}/{caseFile.contradictions.length}</b>
            </span>
            <span className="rounded-[3px] border border-white/15 bg-ink-900 px-3 py-1.5 text-paper/80">
              Gợi ý đã dùng: <b className="text-amber-300">{totalHintsUsed}</b> (-{totalHintsUsed * 15} uy tín)
            </span>
          </div>
        </div>
      </div>

      {/* Verdict stamped banner after submit */}
      {progress.submitted && (
        <div
          className={`relative overflow-hidden rounded-[8px] border p-6 sm:p-7 ${
            allCorrect
              ? 'border-emerald-400/50 bg-emerald-500/12'
              : 'border-amber-400/50 bg-amber-500/10'
          }`}
        >
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute right-5 top-4 rotate-[-8deg] rounded-[4px] border-2 px-3 py-1 font-mono text-xs font-bold uppercase tracking-[0.2em] ${
              allCorrect
                ? 'border-emerald-400/70 text-emerald-300'
                : 'border-crimson-bright/80 text-crimson-bright'
            }`}
          >
            {allCorrect ? 'ĐÃ KHÉP ÁN' : 'CHƯA ĐỦ CĂN CỨ'}
          </div>

          <div className="flex items-start gap-3">
            {allCorrect ? (
              <Award className="mt-0.5 size-8 shrink-0 text-emerald-300" />
            ) : (
              <Stamp className="mt-0.5 size-8 shrink-0 text-amber-300" />
            )}
            <div>
              <h3 className="font-display text-3xl font-bold text-paper">
                {allCorrect
                  ? 'Phá án chính xác!'
                  : `Bạn trả lời đúng ${correctCount}/${caseFile.questions.length} câu hỏi`}
              </h3>
              <p className="mt-1.5 text-sm text-paper/80">
                {allCorrect
                  ? 'Mọi mảnh ghép đều khớp. Uy tín và thành tích đã được cập nhật lên danh thiếp thám tử của bạn.'
                  : 'Xem lại giải thích bên dưới hoặc chơi lại để tự mình khép án hoàn hảo.'}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-3 font-mono text-xs">
                <span className="rounded-full border border-brass/40 bg-brass/15 px-3.5 py-1 text-brass-light">
                  Điểm uy tín vụ này: <b>+{progress.lastScore ?? 0}</b>
                </span>
                <button
                  type="button"
                  onClick={onBackHome}
                  className="cursor-pointer rounded-[3px] border border-white/20 px-3 py-1 text-paper/85 hover:border-brass/60 hover:text-brass-light"
                >
                  Xem danh thiếp mới →
                </button>
                <button
                  type="button"
                  onClick={onResetCase}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-[3px] border border-white/15 px-3 py-1 text-paper/65 hover:border-white/35 hover:text-paper"
                >
                  <RotateCcw className="size-3.5" />
                  Làm lại vụ này
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Questions list */}
      <div className="space-y-4">
        {caseFile.questions.map((question, qIndex) => {
          const selectedOptionId = progress.answers[question.id];
          const revealedCount = progress.hintsRevealed[question.id] ?? 0;
          const canRevealMore = revealedCount < question.hints.length && !progress.submitted;
          const isCorrect = selectedOptionId === question.correctOptionId;

          return (
            <div key={question.id} className="dossier-panel rounded-[6px] p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-brass-light">
                    Câu hỏi 0{qIndex + 1}
                  </span>
                  <h3 className="mt-1 font-display text-2xl font-bold text-paper">
                    {question.prompt}
                  </h3>
                </div>

                {canRevealMore && (
                  <button
                    type="button"
                    onClick={() => onRevealHint(question.id)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-[3px] border border-amber-400/35 bg-amber-500/10 px-3 py-1.5 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-amber-200 transition hover:bg-amber-500/20"
                  >
                    <Lightbulb className="size-3.5" />
                    Xin gợi ý (-15 uy tín)
                  </button>
                )}
              </div>

              {/* Options */}
              <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                {question.options.map((opt) => {
                  const chosen = selectedOptionId === opt.id;
                  const optIsCorrect = opt.id === question.correctOptionId;

                  let styleClass =
                    'border-white/15 bg-ink-900/70 text-paper/85 hover:border-brass/45';
                  if (progress.submitted) {
                    if (optIsCorrect) {
                      styleClass = 'border-emerald-400/70 bg-emerald-500/15 text-emerald-100';
                    } else if (chosen && !optIsCorrect) {
                      styleClass = 'border-crimson-bright/70 bg-crimson/20 text-[#ffb8ae]';
                    } else {
                      styleClass = 'border-white/10 bg-ink-900/40 text-paper/45';
                    }
                  } else if (chosen) {
                    styleClass = 'border-brass-light bg-brass/20 text-paper';
                  }

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={progress.submitted}
                      onClick={() => onSelectAnswer(question.id, opt.id)}
                      className={`flex cursor-pointer items-center justify-between gap-2 rounded-[4px] border px-4 py-3 text-left text-sm transition disabled:cursor-default ${styleClass}`}
                    >
                      <span>{opt.label}</span>
                      {progress.submitted && optIsCorrect && (
                        <CheckCircle2 className="size-4 shrink-0 text-emerald-300" />
                      )}
                      {progress.submitted && chosen && !optIsCorrect && (
                        <XCircle className="size-4 shrink-0 text-crimson-bright" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Revealed hints */}
              {revealedCount > 0 && (
                <div className="mt-4 space-y-2 rounded-[4px] border border-amber-400/25 bg-amber-500/10 p-3.5">
                  {question.hints.slice(0, revealedCount).map((hint, idx) => (
                    <p key={idx} className="flex items-start gap-2 text-xs text-amber-100">
                      <Lightbulb className="mt-0.5 size-3.5 shrink-0 text-amber-300" />
                      <span>
                        <strong className="font-mono uppercase">Gợi ý {idx + 1}:</strong> {hint}
                      </span>
                    </p>
                  ))}
                </div>
              )}

              {/* Post-submit explanation */}
              {progress.submitted && (
                <div
                  className={`mt-4 rounded-[4px] border p-3.5 text-sm leading-relaxed ${
                    isCorrect
                      ? 'border-emerald-400/30 bg-emerald-500/10 text-emerald-100'
                      : 'border-white/15 bg-ink-900/80 text-paper/80'
                  }`}
                >
                  <strong className="font-mono text-[11px] uppercase tracking-[0.12em] text-brass-light">
                    Lời giải:{' '}
                  </strong>
                  {question.explanation}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Submit bar */}
      {!progress.submitted && (
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
          <p className="text-xs text-paper/60">
            {allAnswered
              ? 'Bạn đã chọn đủ cả 3 câu trả lời. Sẵn sàng đóng dấu kết luận?'
              : 'Hãy trả lời đủ tất cả các câu hỏi trước khi chốt án.'}
          </p>
          <button
            type="button"
            disabled={!allAnswered}
            onClick={onSubmitVerdict}
            className="btn-brass inline-flex cursor-pointer items-center gap-2 rounded-[3px] px-7 py-3 font-mono text-xs font-semibold uppercase tracking-[0.14em] disabled:cursor-not-allowed disabled:opacity-45 disabled:grayscale"
          >
            <Stamp className="size-4" />
            Chốt kết luận vụ án
          </button>
        </div>
      )}
    </div>
  );
}
