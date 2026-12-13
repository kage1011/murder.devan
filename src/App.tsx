import { useState } from 'react';
import { CaseBriefing } from './components/CaseBriefing';
import { CaseHub } from './components/CaseHub';
import { HeroSection } from './components/HeroSection';
import { InvestigationDesk } from './components/InvestigationDesk';
import { Navbar, type AppRoute } from './components/Navbar';
import { ALL_CASES, CASE_01 } from './data/case01';
import { loadProfile, saveProfile } from './lib/storage';
import type { CaseFile, PlayerProfile } from './types/case';

const HOW_TO_PLAY_STEPS = [
  {
    number: '01',
    title: 'Mở hộp hồ sơ',
    desc: 'Nhận tập tài liệu gồm biên bản hiện trường, lời khai, hóa đơn, ghi chú và tin nhắn. Mỗi loại được trình bày riêng như giấy tờ thật.',
  },
  {
    number: '02',
    title: 'Soi chi tiết & nối dây đỏ',
    desc: 'Đọc kỹ từng dòng để phát hiện điểm vênh giữa lời khai và chứng cứ thực tế. Ghim manh mối và nối dây để dựng lại dòng thời gian.',
  },
  {
    number: '03',
    title: 'Trả lời & chốt án',
    desc: 'Trả lời từng câu hỏi suy luận và chỉ ra thủ phạm. Xin gợi ý sẽ chỉ chỗ cần đọc lại nhưng tốn điểm uy tín.',
  },
];

export function App() {
  const [route, setRoute] = useState<AppRoute>('home');
  const [selectedCase, setSelectedCase] = useState<CaseFile>(CASE_01);
  const [profile, setProfile] = useState<PlayerProfile>(() => loadProfile());

  const handleUpdateProfile = (patch: Partial<PlayerProfile>) => {
    setProfile((prev) => {
      const next = { ...prev, ...patch };
      saveProfile(next);
      return next;
    });
  };

  const handleSelectCase = (caseFile: CaseFile) => {
    setSelectedCase(caseFile);
    setRoute('briefing');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCaseSolved = (caseId: string, score: number, allCorrect: boolean) => {
    setProfile((prev) => {
      const alreadySolved = prev.solvedCaseIds.includes(caseId);
      const nextSolved =
        allCorrect && !alreadySolved ? [...prev.solvedCaseIds, caseId] : prev.solvedCaseIds;
      const nextReputation = allCorrect && !alreadySolved ? prev.reputation + score : prev.reputation;
      const nextAchievements =
        allCorrect && !alreadySolved ? prev.achievements + 1 : prev.achievements;
      const next: PlayerProfile = {
        ...prev,
        reputation: nextReputation,
        solvedCaseIds: nextSolved,
        achievements: nextAchievements,
      };
      saveProfile(next);
      return next;
    });
  };

  const handleNavigate = (nextRoute: AppRoute) => {
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-dvh bg-ink-950 text-paper">
      <Navbar
        route={route}
        onNavigate={handleNavigate}
        detectiveName={profile.name.trim()}
      />

      <main>
        {route === 'home' && (
          <HeroSection
            profile={profile}
            onUpdateProfile={handleUpdateProfile}
            onOpenCases={() => handleNavigate('cases')}
            onOpenBriefing={() => handleSelectCase(CASE_01)}
          />
        )}

        {route === 'cases' && (
          <CaseHub cases={ALL_CASES} onSelectCase={handleSelectCase} />
        )}

        {route === 'briefing' && (
          <CaseBriefing
            caseFile={selectedCase}
            onBack={() => handleNavigate('cases')}
            onStartInvestigation={() => handleNavigate('desk')}
          />
        )}

        {route === 'desk' && (
          <InvestigationDesk
            caseFile={selectedCase}
            onBack={() => handleNavigate('briefing')}
            onBackHome={() => handleNavigate('home')}
            onCaseSolved={handleCaseSolved}
          />
        )}

        {route === 'guide' && (
          <section className="desk-surface min-h-[calc(100dvh-3.5rem)] py-14">
            <div className="mx-auto max-w-5xl px-5">
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-brass-light">
                Quy trình điều tra
              </p>
              <h1 className="mt-2 font-display text-4xl font-bold text-paper sm:text-5xl">
                Từ lúc nhận hồ sơ đến khi khép vụ án
              </h1>

              <div className="mt-10 grid gap-5 md:grid-cols-3">
                {HOW_TO_PLAY_STEPS.map((step) => (
                  <div key={step.number} className="dossier-panel rounded-[6px] p-6">
                    <span className="font-mono text-2xl font-semibold text-brass-light">
                      {step.number}
                    </span>
                    <h2 className="mt-3 font-display text-2xl font-bold text-paper">
                      {step.title}
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-paper/75">{step.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>

      <footer className="border-t border-white/10 bg-ink-950">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-6 font-mono text-[11px] text-mute">
          <p>HỒ SƠ ĐÊM · Mọi nhân vật và sự kiện đều là hư cấu.</p>
          <p>Vite · React · TypeScript · Tailwind CSS</p>
        </div>
      </footer>
    </div>
  );
}

export default App;
