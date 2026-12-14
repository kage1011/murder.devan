import { useState, type MouseEvent } from 'react';
import { ArrowRight, FolderOpen, RotateCw, Volume2 } from 'lucide-react';
import { getRankForReputation } from '../data/ranks';
import { playCardFlip } from '../lib/audio';
import type { PlayerProfile, VoicePreference } from '../types/case';

interface HeroSectionProps {
  profile: PlayerProfile;
  onUpdateProfile: (patch: Partial<PlayerProfile>) => void;
  onOpenCases: () => void;
  onOpenBriefing: () => void;
}

const VOICE_OPTIONS: { id: VoicePreference; label: string }[] = [
  { id: 'male', label: 'Nam' },
  { id: 'female', label: 'Nữ' },
  { id: 'off', label: 'Không đọc' },
];

export function HeroSection({
  profile,
  onUpdateProfile,
  onOpenCases,
  onOpenBriefing,
}: HeroSectionProps) {
  const [flipped, setFlipped] = useState(false);
  const [torch, setTorch] = useState({ x: 66, y: 42 });

  const rank = getRankForReputation(profile.reputation);

  const handleMouseMove = (event: MouseEvent<HTMLElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    setTorch({ x, y });
  };

  return (
    <section
      onMouseMove={handleMouseMove}
      style={
        {
          '--mx': `${torch.x}%`,
          '--my': `${torch.y}%`,
        } as React.CSSProperties
      }
      className="relative isolate flex min-h-[calc(100dvh-3.5rem)] flex-col justify-center overflow-hidden bg-ink-950"
    >
      {/* Background atmospheric layers */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-20 bg-cover bg-center opacity-45"
        style={{ backgroundImage: 'url(/assets/hero-desk.jpg)' }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-r from-ink-950/92 via-ink-950/65 to-ink-950/82"
      />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 noir-grain" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 torch-overlay transition-opacity duration-300"
      />

      <div className="mx-auto grid w-full max-w-6xl items-center gap-12 px-5 py-14 lg:grid-cols-[1.12fr_1fr] lg:py-20">
        {/* Left copy column */}
        <div>
          <p className="neon-amber font-display text-5xl font-bold leading-none tracking-tight sm:text-7xl">
            HỒ SƠ ĐÊM
          </p>
          <p className="mt-3 font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-brass-light/90">
            Thám tử tư · Phố Bến Đá · Mở cửa suốt đêm
          </p>

          <p className="mt-6 font-mono text-2xl font-medium tracking-wider text-amber-300/95">
            22:01
          </p>

          <h1 className="mt-6 max-w-xl text-balance font-display text-4xl font-bold leading-[1.12] text-paper sm:text-5xl">
            Có một tập hồ sơ mới{' '}
            <em className="font-display italic text-brass-light">vừa đặt lên bàn</em> của bạn.
          </h1>

          <p className="mt-5 max-w-lg text-base leading-relaxed text-paper/75 sm:text-lg">
            Mở từng trang giấy, đối chiếu lời khai, tìm ra điểm mâu thuẫn trong đêm mất điện ở
            phòng trà Lam Sơn. Không có nút bấm bừa — chỉ có sự thật nằm giữa các dòng chữ.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={onOpenBriefing}
              className="btn-brass inline-flex cursor-pointer items-center gap-2 rounded-[3px] px-7 py-3.5 font-mono text-xs font-semibold uppercase tracking-[0.14em]"
            >
              Mở hồ sơ 01
              <ArrowRight className="size-4" />
            </button>
            <button
              type="button"
              onClick={onOpenCases}
              className="inline-flex cursor-pointer items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-paper/75 underline decoration-brass/60 underline-offset-8 transition hover:text-brass-light"
            >
              <FolderOpen className="size-4" />
              Xem kho hồ sơ
            </button>
          </div>
        </div>

        {/* Right interactive 3D detective card column */}
        <div className="mx-auto w-full max-w-[430px]">
          <div className="card-scene relative aspect-[1.72] w-full">
            <button
              type="button"
              onClick={() => {
                playCardFlip();
                setFlipped((prev) => !prev);
              }}
              aria-label="Lật xem mặt sau danh thiếp thám tử"
              className="card-inner relative block size-full cursor-pointer text-left"
              style={{ transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)' }}
            >
              {/* Front face */}
              <div className="card-face absolute inset-0 flex flex-col justify-between rounded-[10px] p-6 sm:p-7">
                <div className="flex items-start justify-between font-mono text-[10px] uppercase tracking-[0.18em] text-paper/60">
                  <span className="foil-text text-base tracking-normal">◈</span>
                  <span>Thám tử tư</span>
                </div>

                <div>
                  <span className="foil-text block font-display text-[2rem] font-bold italic leading-[1.1] sm:text-[2.45rem]">
                    {profile.name.trim() || 'Tên của bạn'}
                  </span>
                  <span className="mt-2 block font-mono text-[11px] uppercase tracking-[0.12em] text-paper/70">
                    {rank.name}
                  </span>
                </div>

                <div className="flex items-end justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-paper/55">
                  <span>Bến Đá · Mở cửa suốt đêm</span>
                  <span>
                    Uy tín <b className="text-sm text-brass-light">{profile.reputation}</b>
                  </span>
                </div>
              </div>

              {/* Back face */}
              <div className="card-face card-back absolute inset-0 flex flex-col justify-between rounded-[10px] p-6 sm:p-7">
                <p className="font-display text-xl italic leading-snug text-paper/90">
                  “Hồ sơ nằm trên bàn. Sự thật nằm giữa các dòng chữ.”
                </p>

                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-[4px] bg-white/[0.05] py-2">
                    <b className="foil-text block font-display text-2xl">{profile.reputation}</b>
                    <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-paper/60">
                      Uy tín
                    </span>
                  </div>
                  <div className="rounded-[4px] bg-white/[0.05] py-2">
                    <b className="foil-text block font-display text-2xl">
                      {profile.solvedCaseIds.length}
                    </b>
                    <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-paper/60">
                      Vụ đã phá
                    </span>
                  </div>
                  <div className="rounded-[4px] bg-white/[0.05] py-2">
                    <b className="foil-text block font-display text-2xl">{profile.achievements}</b>
                    <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-paper/60">
                      Thành tích
                    </span>
                  </div>
                </div>
              </div>
            </button>
          </div>

          <div className="mt-5 rounded-[6px] border border-white/10 bg-ink-900/80 px-4 py-3.5 shadow-[0_12px_32px_rgb(0_0_0/0.5)] backdrop-blur-sm">
            <div className="flex items-center gap-3">
              <label
                htmlFor="detective-name"
                className="shrink-0 font-mono text-[10px] uppercase tracking-[0.14em] text-brass-light"
              >
                Tên danh thiếp
              </label>
              <input
                id="detective-name"
                maxLength={22}
                value={profile.name}
                onChange={(e) => onUpdateProfile({ name: e.target.value })}
                placeholder="Gõ tên thám tử của bạn"
                autoComplete="off"
                spellCheck={false}
                className="min-w-0 flex-1 border-b border-paper/30 bg-transparent px-1 py-1 font-hand text-xl text-paper placeholder:text-paper/35 focus:border-brass-light focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={() => {
                playCardFlip();
                setFlipped((prev) => !prev);
              }}
              className="mt-2 inline-flex cursor-pointer items-center gap-1.5 text-xs text-paper/55 transition hover:text-brass-light"
            >
              <RotateCw className="size-3" />
              Bấm vào danh thiếp để lật xem mặt sau
            </button>

            <div className="mt-3 border-t border-white/10 pt-3">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.14em] text-brass-light">
                  <Volume2 className="size-3.5" />
                  Giọng đọc
                </span>
                <div role="radiogroup" aria-label="Chọn giọng đọc" className="flex gap-1.5">
                  {VOICE_OPTIONS.map((option) => {
                    const active = profile.voice === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => onUpdateProfile({ voice: option.id })}
                        className={`cursor-pointer rounded-[3px] border px-2.5 py-1 font-mono text-[11px] font-medium transition ${
                          active
                            ? 'border-brass-light bg-brass/20 text-paper'
                            : 'border-white/15 text-paper/60 hover:border-white/35 hover:text-paper'
                        }`}
                      >
                        {option.label}
                      </button>
                    );
                  })}
                </div>
              </div>
              <p className="mt-1.5 text-[11px] text-paper/50">
                Thiết lập sẵn cho giai đoạn tích hợp giọng đọc AI (TTS).
              </p>
            </div>
          </div>
        </div>
      </div>

      <p className="pointer-events-none hidden pb-5 text-center font-mono text-[10px] uppercase tracking-[0.18em] text-paper/35 lg:block">
        Rê chuột để soi đèn bàn
      </p>
    </section>
  );
}
