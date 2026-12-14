import { useState } from 'react';
import { Send, Star, X } from 'lucide-react';
import { loadFeedback, saveFeedback, type FeedbackItem } from '../lib/leaderboard';

interface FeedbackModalProps {
  defaultAuthor: string;
  onClose: () => void;
}

export function FeedbackModal({ defaultAuthor, onClose }: FeedbackModalProps) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [items, setItems] = useState<FeedbackItem[]>(() => loadFeedback());
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;
    const updated = saveFeedback({
      author: defaultAuthor.trim() || 'Thám tử ẩn danh',
      rating,
      comment: comment.trim(),
    });
    setItems(updated);
    setComment('');
    setSent(true);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="feedback-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="dossier-panel relative w-full max-w-md rounded-[8px] p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng"
          className="absolute right-4 top-4 cursor-pointer rounded p-1 text-mute hover:bg-white/10 hover:text-paper"
        >
          <X className="size-4" />
        </button>

        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-brass-light">
          Hòm thư văn phòng
        </p>
        <h2 id="feedback-modal-title" className="mt-1 font-display text-3xl font-bold text-paper">
          Đánh giá & Góp ý
        </h2>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div className="flex items-center gap-1.5">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                aria-label={`Đánh giá ${star} sao`}
                className="cursor-pointer p-0.5 transition hover:scale-110"
              >
                <Star
                  className={`size-6 ${
                    star <= rating
                      ? 'fill-brass-light text-brass-light'
                      : 'text-white/20'
                  }`}
                />
              </button>
            ))}
            <span className="ml-2 font-mono text-xs text-paper/60">{rating}/5 sao</span>
          </div>

          <textarea
            rows={3}
            value={comment}
            onChange={(e) => {
              setComment(e.target.value);
              setSent(false);
            }}
            placeholder="Cảm nhận của bạn về vụ án, giao diện hoặc ý tưởng vụ tiếp theo..."
            className="w-full rounded-[4px] border border-white/15 bg-ink-950 p-3 text-sm text-paper placeholder:text-paper/35 focus:border-brass-light focus:outline-none"
          />

          <button
            type="submit"
            disabled={!comment.trim()}
            className="btn-brass inline-flex cursor-pointer items-center gap-2 rounded-[3px] px-5 py-2.5 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Send className="size-3.5" />
            Gửi góp ý
          </button>

          {sent && (
            <p className="text-xs text-emerald-300">
              Cảm ơn bạn! Góp ý đã được lưu vào sổ ghi chú (cục bộ).
            </p>
          )}
        </form>

        {items.length > 0 && (
          <div className="mt-5 max-h-36 space-y-2 overflow-y-auto border-t border-white/10 pt-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-mute">
              Góp ý đã ghi ({items.length})
            </p>
            {items.map((item) => (
              <div key={item.id} className="rounded-[4px] bg-ink-950/70 p-2.5 text-xs text-paper/80">
                <span className="font-mono text-[10px] text-brass-light">
                  {item.author} · {'★'.repeat(item.rating)}
                </span>
                <p className="mt-1">{item.comment}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
