import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BookmarkCheck,
  Check,
  FileText,
  Network,
  Pin,
  Stamp,
} from 'lucide-react';
import {
  playClue,
  playPaperFlip,
  playPin,
  playStamp,
  playStringMatch,
  playStringMiss,
} from '../lib/audio';
import {
  createEmptyProgress,
  loadCaseProgress,
  saveCaseProgress,
} from '../lib/storage';
import type { CardPosition, CaseFile, CaseProgress, VoicePreference } from '../types/case';
import { DocumentPaper } from './DocumentPaper';
import { EvidenceBoard } from './EvidenceBoard';
import { VerdictPanel } from './VerdictPanel';

type DeskTab = 'documents' | 'board' | 'verdict';

interface InvestigationDeskProps {
  caseFile: CaseFile;
  voicePreference: VoicePreference;
  onBack: () => void;
  onBackHome: () => void;
  onCaseSolved: (caseId: string, score: number, allCorrect: boolean) => void;
}

export function InvestigationDesk({
  caseFile,
  voicePreference,
  onBack,
  onBackHome,
  onCaseSolved,
}: InvestigationDeskProps) {
  const [tab, setTab] = useState<DeskTab>('documents');
  const [progress, setProgress] = useState<CaseProgress>(() => {
    const loaded = loadCaseProgress(caseFile.id);
    const firstDocId = caseFile.documents[0]?.id;
    if (firstDocId && !loaded.readDocIds.includes(firstDocId)) {
      return { ...loaded, readDocIds: [...loaded.readDocIds, firstDocId] };
    }
    return loaded;
  });
  const [activeDocId, setActiveDocId] = useState<string>(caseFile.documents[0]?.id ?? '');
  const [suspectFilter, setSuspectFilter] = useState<string>('all');

  useEffect(() => {
    saveCaseProgress(caseFile.id, progress);
  }, [caseFile.id, progress]);

  const activeDoc =
    caseFile.documents.find((d) => d.id === activeDocId) ?? caseFile.documents[0];

  const filteredDocs =
    suspectFilter === 'all'
      ? caseFile.documents
      : caseFile.documents.filter((d) => d.suspectIds.includes(suspectFilter));

  const openDocument = (docId: string) => {
    playPaperFlip();
    setActiveDocId(docId);
    setTab('documents');
    setProgress((prev) =>
      prev.readDocIds.includes(docId)
        ? prev
        : { ...prev, readDocIds: [...prev.readDocIds, docId] },
    );
  };

  const togglePin = (docId: string) => {
    playPin();
    setProgress((prev) => {
      const pinned = prev.pinnedDocIds.includes(docId);
      return {
        ...prev,
        pinnedDocIds: pinned
          ? prev.pinnedDocIds.filter((id) => id !== docId)
          : [...prev.pinnedDocIds, docId],
      };
    });
  };

  const pinAllDocuments = () => {
    playPin();
    setProgress((prev) => ({
      ...prev,
      pinnedDocIds: caseFile.documents.map((d) => d.id),
    }));
  };

  const toggleClue = (clue: string) => {
    playClue();
    setProgress((prev) => {
      const exists = prev.collectedClues.includes(clue);
      return {
        ...prev,
        collectedClues: exists
          ? prev.collectedClues.filter((c) => c !== clue)
          : [...prev.collectedClues, clue],
      };
    });
  };

  const moveCard = (docId: string, pos: CardPosition) => {
    setProgress((prev) => ({
      ...prev,
      cardPositions: {
        ...prev.cardPositions,
        [docId]: pos,
      },
    }));
  };

  const createLink = (fromDocId: string, toDocId: string) => {
    const alreadyExists = progress.links.some(
      (l) =>
        (l.fromDocId === fromDocId && l.toDocId === toDocId) ||
        (l.fromDocId === toDocId && l.toDocId === fromDocId),
    );
    if (alreadyExists) {
      return { matched: false, alreadyExists: true };
    }

    const contradiction = caseFile.contradictions.find(
      (c) =>
        (c.fromDocId === fromDocId && c.toDocId === toDocId) ||
        (c.fromDocId === toDocId && c.toDocId === fromDocId),
    );

    const newLink = {
      id: `${fromDocId}__${toDocId}`,
      fromDocId,
      toDocId,
      contradictionId: contradiction?.id,
    };

    setProgress((prev) => ({
      ...prev,
      links: [...prev.links, newLink],
      discoveredContradictionIds:
        contradiction && !prev.discoveredContradictionIds.includes(contradiction.id)
          ? [...prev.discoveredContradictionIds, contradiction.id]
          : prev.discoveredContradictionIds,
    }));

    if (contradiction) {
      playStringMatch();
    } else {
      playStringMiss();
    }

    return {
      matched: Boolean(contradiction),
      alreadyExists: false,
      explanation: contradiction?.explanation,
    };
  };

  const removeLink = (linkId: string) => {
    setProgress((prev) => {
      const removed = prev.links.find((l) => l.id === linkId);
      const nextLinks = prev.links.filter((l) => l.id !== linkId);
      const nextContradictions = removed?.contradictionId
        ? prev.discoveredContradictionIds.filter((id) => id !== removed.contradictionId)
        : prev.discoveredContradictionIds;
      return {
        ...prev,
        links: nextLinks,
        discoveredContradictionIds: nextContradictions,
      };
    });
  };

  const selectAnswer = (questionId: string, optionId: string) => {
    setProgress((prev) => ({
      ...prev,
      answers: {
        ...prev.answers,
        [questionId]: optionId,
      },
    }));
  };

  const revealHint = (questionId: string) => {
    setProgress((prev) => ({
      ...prev,
      hintsRevealed: {
        ...prev.hintsRevealed,
        [questionId]: (prev.hintsRevealed[questionId] ?? 0) + 1,
      },
    }));
  };

  const submitVerdict = () => {
    const correctCount = caseFile.questions.filter(
      (q) => progress.answers[q.id] === q.correctOptionId,
    ).length;
    const wrongCount = caseFile.questions.length - correctCount;
    const hintsUsed = Object.values(progress.hintsRevealed).reduce((sum, n) => sum + n, 0);
    const contradictionBonus = progress.discoveredContradictionIds.length * 15;
    const rawScore = 100 + contradictionBonus - hintsUsed * 15 - wrongCount * 10;
    const finalScore = correctCount === 0 ? 0 : Math.max(10, rawScore);
    const allCorrect = correctCount === caseFile.questions.length;
    playStamp(allCorrect);

    setProgress((prev) => ({
      ...prev,
      submitted: true,
      lastScore: finalScore,
    }));
    onCaseSolved(caseFile.id, finalScore, allCorrect);
  };

  const resetCase = () => {
    const fresh = createEmptyProgress();
    const firstDocId = caseFile.documents[0]?.id;
    if (firstDocId) fresh.readDocIds = [firstDocId];
    setProgress(fresh);
    setActiveDocId(firstDocId ?? '');
    setTab('documents');
  };

  return (
    <section className="desk-surface min-h-[calc(100dvh-3.5rem)] py-8">
      <div className="mx-auto max-w-6xl px-5">
        {/* Desk top bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
          <div>
            <button
              type="button"
              onClick={onBack}
              className="inline-flex cursor-pointer items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-paper/60 transition hover:text-brass-light"
            >
              <ArrowLeft className="size-3.5" />
              Hồ sơ tóm tắt
            </button>
            <h1 className="mt-1 font-display text-3xl font-bold text-paper sm:text-4xl">
              {caseFile.title}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-paper/75">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-ink-900 px-3 py-1">
              <FileText className="size-3.5 text-brass-light" />
              Đã đọc {progress.readDocIds.length}/{caseFile.documents.length}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-ink-900 px-3 py-1">
              <BookmarkCheck className="size-3.5 text-emerald-300" />
              {progress.collectedClues.length} manh mối
            </span>
          </div>
        </div>

        {/* Mode Tabs */}
        <div
          role="tablist"
          aria-label="Khu vực bàn điều tra"
          className="mt-5 flex flex-wrap gap-2"
        >
          {(
            [
              {
                id: 'documents',
                label: 'Tài liệu',
                badge: `${progress.readDocIds.length}/${caseFile.documents.length}`,
                icon: FileText,
              },
              {
                id: 'board',
                label: 'Bảng dây đỏ',
                badge: `${progress.discoveredContradictionIds.length}/${caseFile.contradictions.length}`,
                icon: Network,
              },
              {
                id: 'verdict',
                label: 'Chốt án',
                badge: progress.submitted ? 'Đã chốt' : undefined,
                icon: Stamp,
              },
            ] as const
          ).map(({ id, label, badge, icon: Icon }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(id)}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-[4px] border px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.12em] transition ${
                  active
                    ? 'border-brass-light bg-brass/20 text-paper shadow-[0_0_20px_rgb(201_151_62/0.2)]'
                    : 'border-white/15 bg-ink-900/75 text-paper/65 hover:border-white/35 hover:text-paper'
                }`}
              >
                <Icon className="size-4" />
                {label}
                {badge && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] ${
                      active ? 'bg-brass/30 text-brass-light' : 'bg-white/10 text-paper/60'
                    }`}
                  >
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Active Desk View */}
        <div className="mt-6">
          {tab === 'documents' && activeDoc && (
            <div className="grid gap-6 lg:grid-cols-[310px_1fr]">
              {/* Document list sidebar */}
              <aside className="space-y-4">
                <div className="dossier-panel rounded-[6px] p-4">
                  <label
                    htmlFor="suspect-filter"
                    className="block font-mono text-[10px] uppercase tracking-[0.14em] text-brass-light"
                  >
                    Lọc theo nghi phạm
                  </label>
                  <select
                    id="suspect-filter"
                    value={suspectFilter}
                    onChange={(e) => setSuspectFilter(e.target.value)}
                    className="mt-2 w-full rounded-[4px] border border-white/15 bg-ink-950 px-3 py-2 text-xs text-paper focus:border-brass-light focus:outline-none"
                  >
                    <option value="all">Tất cả tài liệu ({caseFile.documents.length})</option>
                    {caseFile.suspects.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.role})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  {filteredDocs.map((doc) => {
                    const isActive = doc.id === activeDoc.id;
                    const isRead = progress.readDocIds.includes(doc.id);
                    const isPinned = progress.pinnedDocIds.includes(doc.id);

                    return (
                      <button
                        key={doc.id}
                        type="button"
                        onClick={() => openDocument(doc.id)}
                        className={`w-full cursor-pointer rounded-[5px] border p-3.5 text-left transition ${
                          isActive
                            ? 'border-brass-light bg-brass/15 text-paper'
                            : 'border-white/10 bg-ink-900/70 text-paper/80 hover:border-white/30'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-brass-light/90">
                            {doc.code}
                          </span>
                          <div className="flex items-center gap-1.5">
                            {isPinned && (
                              <Pin
                                className="size-3 text-crimson-bright"
                                aria-label="Đã ghim lên bảng"
                              />
                            )}
                            {isRead && (
                              <Check
                                className="size-3.5 text-emerald-400"
                                aria-label="Đã đọc"
                              />
                            )}
                          </div>
                        </div>
                        <p className="mt-1 font-display text-[17px] font-bold leading-snug">
                          {doc.title}
                        </p>
                        <p className="mt-1 line-clamp-2 text-[11px] text-paper/55">
                          {doc.summary}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </aside>

              {/* Document Reader */}
              <DocumentPaper
                doc={activeDoc}
                suspects={caseFile.suspects}
                isPinned={progress.pinnedDocIds.includes(activeDoc.id)}
                collectedClues={progress.collectedClues}
                voicePreference={voicePreference}
                onTogglePin={() => togglePin(activeDoc.id)}
                onToggleClue={toggleClue}
              />
            </div>
          )}

          {tab === 'board' && (
            <EvidenceBoard
              caseFile={caseFile}
              pinnedDocIds={progress.pinnedDocIds}
              links={progress.links}
              discoveredContradictionIds={progress.discoveredContradictionIds}
              cardPositions={progress.cardPositions}
              onPinAll={pinAllDocuments}
              onUnpinDoc={togglePin}
              onMoveCard={moveCard}
              onCreateLink={createLink}
              onRemoveLink={removeLink}
              onOpenDoc={openDocument}
            />
          )}

          {tab === 'verdict' && (
            <VerdictPanel
              caseFile={caseFile}
              progress={progress}
              onSelectAnswer={selectAnswer}
              onRevealHint={revealHint}
              onSubmitVerdict={submitVerdict}
              onResetCase={resetCase}
              onBackHome={onBackHome}
            />
          )}
        </div>
      </div>
    </section>
  );
}
