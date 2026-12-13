import { useRef, useState, type PointerEvent } from 'react';
import { CheckCircle2, Link2, Pin, Trash2, Unlink } from 'lucide-react';
import type { BoardLink, CardPosition, CaseFile, DocumentItem } from '../types/case';

interface EvidenceBoardProps {
  caseFile: CaseFile;
  pinnedDocIds: string[];
  links: BoardLink[];
  discoveredContradictionIds: string[];
  cardPositions: Record<string, CardPosition>;
  onPinAll: () => void;
  onUnpinDoc: (docId: string) => void;
  onMoveCard: (docId: string, pos: CardPosition) => void;
  onCreateLink: (fromDocId: string, toDocId: string) => {
    matched: boolean;
    alreadyExists: boolean;
    explanation?: string;
  };
  onRemoveLink: (linkId: string) => void;
  onOpenDoc: (docId: string) => void;
}

const CARD_WIDTH = 220;
const CARD_HEIGHT = 128;
const BOARD_HEIGHT = 540;

function getDefaultPosition(index: number): CardPosition {
  const col = index % 4;
  const row = Math.floor(index / 4);
  return {
    x: 28 + col * 248,
    y: 34 + row * 196,
  };
}

export function EvidenceBoard({
  caseFile,
  pinnedDocIds,
  links,
  discoveredContradictionIds,
  cardPositions,
  onPinAll,
  onUnpinDoc,
  onMoveCard,
  onCreateLink,
  onRemoveLink,
  onOpenDoc,
}: EvidenceBoardProps) {
  const boardRef = useRef<HTMLDivElement>(null);
  const [linkSourceId, setLinkSourceId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ tone: 'match' | 'miss' | 'info'; text: string } | null>(
    null,
  );
  const [dragging, setDragging] = useState<{
    docId: string;
    offsetX: number;
    offsetY: number;
  } | null>(null);

  const pinnedDocs: DocumentItem[] = caseFile.documents.filter((d) =>
    pinnedDocIds.includes(d.id),
  );
  const unpinnedCount = caseFile.documents.length - pinnedDocs.length;

  const getPos = (docId: string, index: number): CardPosition =>
    cardPositions[docId] ?? getDefaultPosition(index);

  const getCenter = (docId: string) => {
    const idx = pinnedDocs.findIndex((d) => d.id === docId);
    const pos = getPos(docId, idx >= 0 ? idx : 0);
    return {
      x: pos.x + CARD_WIDTH / 2,
      y: pos.y + 18,
    };
  };

  const handleCardPointerDown = (
    event: PointerEvent<HTMLDivElement>,
    docId: string,
    index: number,
  ) => {
    // Don't start drag when clicking buttons inside the card
    if ((event.target as HTMLElement).closest('button')) return;
    const boardRect = boardRef.current?.getBoundingClientRect();
    if (!boardRect) return;
    const pos = getPos(docId, index);
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging({
      docId,
      offsetX: event.clientX - boardRect.left - pos.x,
      offsetY: event.clientY - boardRect.top - pos.y,
    });
  };

  const handleCardPointerMove = (event: PointerEvent<HTMLDivElement>, docId: string) => {
    if (!dragging || dragging.docId !== docId) return;
    const boardRect = boardRef.current?.getBoundingClientRect();
    if (!boardRect) return;
    const maxX = Math.max(20, boardRect.width - CARD_WIDTH - 12);
    const maxY = Math.max(20, BOARD_HEIGHT - CARD_HEIGHT - 12);
    const nextX = Math.min(maxX, Math.max(12, event.clientX - boardRect.left - dragging.offsetX));
    const nextY = Math.min(maxY, Math.max(12, event.clientY - boardRect.top - dragging.offsetY));
    onMoveCard(docId, { x: Math.round(nextX), y: Math.round(nextY) });
  };

  const handleCardPointerUp = () => {
    setDragging(null);
  };

  const handleLinkClick = (docId: string) => {
    if (!linkSourceId) {
      setLinkSourceId(docId);
      const source = caseFile.documents.find((d) => d.id === docId);
      setFeedback({
        tone: 'info',
        text: `Đang chọn ${source?.code ?? docId}. Bấm “Nối vào đây” ở một tài liệu khác để căng dây đỏ.`,
      });
      return;
    }

    if (linkSourceId === docId) {
      setLinkSourceId(null);
      setFeedback(null);
      return;
    }

    const result = onCreateLink(linkSourceId, docId);
    setLinkSourceId(null);

    if (result.alreadyExists) {
      setFeedback({
        tone: 'info',
        text: 'Hai tài liệu này đã được nối dây với nhau rồi.',
      });
    } else if (result.matched) {
      setFeedback({
        tone: 'match',
        text: `Phát hiện mâu thuẫn! ${result.explanation ?? ''}`,
      });
    } else {
      setFeedback({
        tone: 'miss',
        text: 'Đã nối dây suy đoán — nhưng hai tờ này chưa tạo thành mâu thuẫn trực tiếp. Bạn có thể bấm vào sợi dây xám để gỡ.',
      });
    }
  };

  return (
    <div className="space-y-4">
      {/* Header status bar */}
      <div className="dossier-panel flex flex-wrap items-center justify-between gap-3 rounded-[6px] p-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="size-2.5 rounded-full bg-crimson-bright shadow-[0_0_8px_rgb(223_78_62/0.8)]" />
            <span className="font-mono text-xs uppercase tracking-[0.14em] text-paper">
              Mâu thuẫn đã phát hiện:{' '}
              <strong className="text-brass-light">
                {discoveredContradictionIds.length}/{caseFile.contradictions.length}
              </strong>
            </span>
          </div>
          <span className="hidden text-xs text-mute md:inline">
            Kéo thẻ để sắp xếp · Bấm “Nối dây” giữa 2 thẻ để kiểm tra mâu thuẫn
          </span>
        </div>

        <div className="flex items-center gap-2">
          {unpinnedCount > 0 && (
            <button
              type="button"
              onClick={onPinAll}
              className="btn-brass inline-flex cursor-pointer items-center gap-1.5 rounded-[3px] px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.1em]"
            >
              <Pin className="size-3.5" />
              Ghim cả {unpinnedCount} tờ còn lại
            </button>
          )}
          {linkSourceId && (
            <button
              type="button"
              onClick={() => {
                setLinkSourceId(null);
                setFeedback(null);
              }}
              className="inline-flex cursor-pointer items-center gap-1 rounded-[3px] border border-white/20 px-3 py-1.5 font-mono text-[11px] text-paper/75 hover:border-white/40"
            >
              <Unlink className="size-3.5" />
              Hủy nối
            </button>
          )}
        </div>
      </div>

      {/* Feedback banner */}
      {feedback && (
        <div
          className={`flex items-start gap-2.5 rounded-[5px] border px-4 py-3 text-sm ${
            feedback.tone === 'match'
              ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-100'
              : feedback.tone === 'miss'
                ? 'border-amber-400/40 bg-amber-500/10 text-amber-100'
                : 'border-brass/40 bg-brass/10 text-paper/90'
          }`}
        >
          {feedback.tone === 'match' && (
            <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-300" />
          )}
          <p>{feedback.text}</p>
        </div>
      )}

      {/* Pinboard Canvas */}
      <div
        ref={boardRef}
        className="relative overflow-x-auto overflow-y-hidden rounded-[8px] border border-brass/25 shadow-[0_24px_56px_rgb(0_0_0/0.6)]"
        style={{
          height: `${BOARD_HEIGHT}px`,
          backgroundColor: '#171412',
          backgroundImage:
            'radial-gradient(circle at 50% 0%, rgb(201 151 62 / 0.12), transparent 60%), radial-gradient(rgb(255 235 200 / 0.05) 1px, transparent 1px)',
          backgroundSize: '100% 100%, 26px 26px',
        }}
      >
        {pinnedDocs.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center p-8 text-center">
            <Pin className="size-10 text-brass/60" />
            <h3 className="mt-3 font-display text-2xl font-bold text-paper">
              Bảng dây đỏ còn trống
            </h3>
            <p className="mt-2 max-w-md text-sm text-paper/65">
              Bạn có thể đọc từng tài liệu ở tab <strong>Tài liệu</strong> rồi bấm “Ghim lên bảng
              dây đỏ”, hoặc bấm nút dưới để trải nhanh toàn bộ {caseFile.documents.length} tờ lên
              bảng.
            </p>
            <button
              type="button"
              onClick={onPinAll}
              className="btn-brass mt-5 inline-flex cursor-pointer items-center gap-2 rounded-[3px] px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.14em]"
            >
              <Pin className="size-4" />
              Ghim toàn bộ tài liệu lên bảng
            </button>
          </div>
        ) : (
          <div className="relative h-full min-w-[980px]">
            {/* SVG red-string layer */}
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 size-full"
            >
              {links.map((link) => {
                const fromExists = pinnedDocIds.includes(link.fromDocId);
                const toExists = pinnedDocIds.includes(link.toDocId);
                if (!fromExists || !toExists) return null;

                const a = getCenter(link.fromDocId);
                const b = getCenter(link.toDocId);
                const midX = (a.x + b.x) / 2;
                const sag = Math.min(54, Math.hypot(b.x - a.x, b.y - a.y) * 0.16);
                const midY = (a.y + b.y) / 2 + sag;
                const isContradiction = Boolean(link.contradictionId);

                return (
                  <g key={link.id} className="pointer-events-auto cursor-pointer">
                    {/* Wider invisible hit line for easy removal */}
                    <path
                      d={`M ${a.x} ${a.y} Q ${midX} ${midY} ${b.x} ${b.y}`}
                      fill="none"
                      stroke="transparent"
                      strokeWidth="16"
                      onClick={() => onRemoveLink(link.id)}
                    />
                    <path
                      d={`M ${a.x} ${a.y} Q ${midX} ${midY} ${b.x} ${b.y}`}
                      fill="none"
                      stroke={isContradiction ? '#e04838' : '#7b7467'}
                      strokeWidth={isContradiction ? 2.8 : 1.8}
                      strokeDasharray={isContradiction ? undefined : '6 5'}
                      style={{
                        filter: isContradiction
                          ? 'drop-shadow(0 0 6px rgba(224, 72, 56, 0.55))'
                          : undefined,
                      }}
                      onClick={() => onRemoveLink(link.id)}
                    />
                    <title>
                      {isContradiction
                        ? 'Mâu thuẫn đã xác nhận (bấm để gỡ)'
                        : 'Dây suy đoán (bấm để gỡ)'}
                    </title>
                  </g>
                );
              })}
            </svg>

            {/* Draggable document cards */}
            {pinnedDocs.map((doc, index) => {
              const pos = getPos(doc.id, index);
              const isSelected = linkSourceId === doc.id;
              const isDraggingThis = dragging?.docId === doc.id;
              const isLinkedContradiction = links.some(
                (l) =>
                  Boolean(l.contradictionId) &&
                  (l.fromDocId === doc.id || l.toDocId === doc.id),
              );

              return (
                <div
                  key={doc.id}
                  onPointerDown={(e) => handleCardPointerDown(e, doc.id, index)}
                  onPointerMove={(e) => handleCardPointerMove(e, doc.id)}
                  onPointerUp={handleCardPointerUp}
                  onPointerCancel={handleCardPointerUp}
                  style={{
                    left: `${pos.x}px`,
                    top: `${pos.y}px`,
                    width: `${CARD_WIDTH}px`,
                    zIndex: isDraggingThis ? 30 : isSelected ? 25 : 10,
                  }}
                  className={`absolute flex select-none flex-col justify-between rounded-[5px] border bg-[#efe7d4] p-3 text-[#1e1a14] shadow-[0_14px_28px_rgb(0_0_0/0.6)] transition-shadow ${
                    isDraggingThis ? 'cursor-grabbing shadow-[0_22px_40px_rgb(0_0_0/0.75)]' : 'cursor-grab'
                  } ${
                    isSelected
                      ? 'border-crimson-bright ring-2 ring-crimson-bright/60'
                      : isLinkedContradiction
                        ? 'border-crimson/80'
                        : 'border-[#bba987]'
                  }`}
                >
                  {/* Pushpin dot */}
                  <span
                    aria-hidden="true"
                    className={`absolute left-1/2 top-1.5 size-3.5 -translate-x-1/2 rounded-full border border-black/40 shadow-[0_2px_4px_rgb(0_0_0/0.55)] ${
                      isSelected
                        ? 'bg-amber-400'
                        : isLinkedContradiction
                          ? 'bg-crimson-bright'
                          : 'bg-[#9b2f24]'
                    }`}
                  />

                  <div className="mt-3">
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#7a5a26]">
                        {doc.code}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUnpinDoc(doc.id)}
                        title="Gỡ khỏi bảng"
                        className="cursor-pointer rounded p-0.5 text-[#7a6f5d] hover:bg-black/10 hover:text-[#9b2f24]"
                      >
                        <Trash2 className="size-3" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenDoc(doc.id)}
                      className="mt-1 block cursor-pointer text-left font-display text-[17px] font-bold leading-snug text-[#1c1813] hover:text-[#8c6522] hover:underline"
                    >
                      {doc.title}
                    </button>
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-black/10 pt-2">
                    <button
                      type="button"
                      onClick={() => handleLinkClick(doc.id)}
                      className={`inline-flex cursor-pointer items-center gap-1 rounded-[3px] px-2 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] transition ${
                        isSelected
                          ? 'bg-amber-600 text-white'
                          : linkSourceId
                            ? 'bg-crimson text-white hover:bg-crimson-bright'
                            : 'bg-[#231f18]/10 text-[#231f18] hover:bg-crimson hover:text-white'
                      }`}
                    >
                      <Link2 className="size-3" />
                      {isSelected ? 'Đang chọn' : linkSourceId ? 'Nối vào đây' : 'Nối dây'}
                    </button>
                    <span className="font-mono text-[9px] text-[#6d6250]">{doc.timestamp.split(' ')[0]}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Discovered contradictions summary */}
      {discoveredContradictionIds.length > 0 && (
        <div className="dossier-panel rounded-[6px] p-5">
          <h3 className="font-mono text-[11px] uppercase tracking-[0.16em] text-emerald-300">
            Các mâu thuẫn đã chứng minh ({discoveredContradictionIds.length}/
            {caseFile.contradictions.length})
          </h3>
          <ul className="mt-3 space-y-2.5">
            {caseFile.contradictions
              .filter((c) => discoveredContradictionIds.includes(c.id))
              .map((c) => {
                const fromDoc = caseFile.documents.find((d) => d.id === c.fromDocId);
                const toDoc = caseFile.documents.find((d) => d.id === c.toDocId);
                return (
                  <li
                    key={c.id}
                    className="rounded-[4px] border border-emerald-400/25 bg-emerald-500/10 p-3 text-sm text-paper/85"
                  >
                    <span className="mr-2 font-mono text-[11px] font-semibold text-emerald-300">
                      {fromDoc?.code} ⇄ {toDoc?.code}
                    </span>
                    {c.explanation}
                  </li>
                );
              })}
          </ul>
        </div>
      )}
    </div>
  );
}
