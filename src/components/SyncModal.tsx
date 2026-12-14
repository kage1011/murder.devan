import { useState, type ChangeEvent } from 'react';
import { Check, Copy, Download, Upload, X } from 'lucide-react';
import {
  downloadSyncBackup,
  exportSyncCode,
  parseAndApplySyncCode,
} from '../lib/sync';
import type { PlayerProfile } from '../types/case';

interface SyncModalProps {
  onClose: () => void;
  onRestored: (profile: PlayerProfile) => void;
}

export function SyncModal({ onClose, onRestored }: SyncModalProps) {
  const [syncCode] = useState<string>(() => exportSyncCode());
  const [copied, setCopied] = useState(false);
  const [importInput, setImportInput] = useState('');
  const [status, setStatus] = useState<{ tone: 'ok' | 'err'; text: string } | null>(null);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(syncCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setStatus({ tone: 'err', text: 'Không thể sao chép tự động — hãy bôi đen và copy thủ công.' });
    }
  };

  const handleRestore = (raw: string) => {
    const result = parseAndApplySyncCode(raw);
    if (!result.ok || !result.profile) {
      setStatus({ tone: 'err', text: result.error ?? 'Khôi phục thất bại.' });
      return;
    }
    setStatus({ tone: 'ok', text: 'Đã khôi phục hồ sơ và tiến độ vụ án thành công!' });
    onRestored(result.profile);
  };

  const handleFileImport = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        handleRestore(reader.result);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="sync-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="dossier-panel relative w-full max-w-lg rounded-[8px] p-6 sm:p-7"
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
          Lưu · Chuyển máy (Không cần đăng ký)
        </p>
        <h2 id="sync-modal-title" className="mt-1 font-display text-3xl font-bold text-paper">
          Mang hồ sơ sang thiết bị khác
        </h2>
        <p className="mt-2 text-xs leading-relaxed text-paper/70">
          Sao chép mã chuyển máy bên dưới hoặc tải file sao lưu <code>.json</code> để tiếp tục
          điều tra trên điện thoại hoặc máy tính khác.
        </p>

        {/* Export section */}
        <div className="mt-5 space-y-2.5">
          <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-mute">
            Mã hồ sơ hiện tại của bạn
          </label>
          <textarea
            readOnly
            rows={3}
            value={syncCode}
            className="w-full resize-none rounded-[4px] border border-white/15 bg-ink-950 p-2.5 font-mono text-[11px] text-brass-light/90 focus:outline-none"
          />
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="btn-brass inline-flex cursor-pointer items-center gap-1.5 rounded-[3px] px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.1em]"
            >
              {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
              {copied ? 'Đã sao chép' : 'Sao chép mã'}
            </button>
            <button
              type="button"
              onClick={downloadSyncBackup}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-[3px] border border-white/20 px-4 py-2 font-mono text-[11px] text-paper/80 hover:border-brass/50 hover:text-brass-light"
            >
              <Download className="size-3.5" />
              Tải file .json
            </button>
          </div>
        </div>

        {/* Import section */}
        <div className="mt-6 space-y-2.5 border-t border-white/10 pt-5">
          <label
            htmlFor="sync-import-input"
            className="block font-mono text-[10px] uppercase tracking-[0.14em] text-mute"
          >
            Khôi phục từ mã hoặc file sao lưu
          </label>
          <textarea
            id="sync-import-input"
            rows={2}
            value={importInput}
            onChange={(e) => setImportInput(e.target.value)}
            placeholder="Dán mã HSD1... vào đây"
            className="w-full resize-none rounded-[4px] border border-white/15 bg-ink-950 p-2.5 font-mono text-[11px] text-paper placeholder:text-paper/30 focus:border-brass-light focus:outline-none"
          />
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={!importInput.trim()}
              onClick={() => handleRestore(importInput)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-[3px] border border-brass/50 bg-brass/15 px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-brass-light hover:bg-brass/25 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Khôi phục ngay
            </button>

            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-[3px] border border-white/20 px-4 py-2 font-mono text-[11px] text-paper/80 hover:border-white/40">
              <Upload className="size-3.5" />
              Chọn file .json
              <input type="file" accept=".json,application/json" onChange={handleFileImport} className="hidden" />
            </label>
          </div>
        </div>

        {status && (
          <p
            className={`mt-4 rounded-[4px] border px-3 py-2 text-xs ${
              status.tone === 'ok'
                ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200'
                : 'border-crimson-bright/40 bg-crimson/15 text-[#ffb8ae]'
            }`}
          >
            {status.text}
          </p>
        )}
      </div>
    </div>
  );
}
