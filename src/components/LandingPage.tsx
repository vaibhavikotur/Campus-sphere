import {
  ArrowRight,
  BookOpen,
  Box,
  Briefcase,
  GraduationCap,
  MessageSquareText,
  Users,
} from 'lucide-react';

interface LandingPageProps {
  resourceCount: number;
  mentorCount: number;
  alumniCount: number;
  wikiCount: number;
  onOpenStudentLogin: () => void;
  onOpenAlumniLogin: () => void;
  onExploreGuest: () => void;
  modalOpen?: boolean;
}

export function LandingPage({
  resourceCount,
  mentorCount,
  alumniCount,
  wikiCount,
  onOpenStudentLogin,
  onOpenAlumniLogin,
  onExploreGuest,
  modalOpen = false,
}: LandingPageProps) {
  const highlights = [
    {
      icon: BookOpen,
      label: `${resourceCount}+ Resources`,
      sub: 'Borrow · Rent · Sell · Donate',
    },
    {
      icon: Users,
      label: `${mentorCount} Verified Mentors`,
      sub: '1-on-1 & group workshops',
    },
    {
      icon: Briefcase,
      label: `${alumniCount} Alumni Connected`,
      sub: 'Chat, jobs & referrals',
    },
    {
      icon: MessageSquareText,
      label: `${wikiCount}+ Wiki Guides`,
      sub: 'Campus Q&A & AICTE news',
    },
  ];

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-ink text-white">
      {/* Crisp HD BMSIT&M Campus Gate Background with continuous smooth Ken Burns drift */}
      <img
        src="/bmsit-campus.jpg"
        alt="BMS Institute of Technology and Management main entrance gate"
        className="animate-ken-burns pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
        style={{
          filter: 'contrast(1.05) saturate(1.08)',
        }}
      />

      {/* Light, crystal-clear edge gradient — keeps the gate photo razor-sharp in the center */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(22, 35, 59, 0.56) 0%, rgba(22, 35, 59, 0.22) 45%, rgba(22, 35, 59, 0.70) 100%)',
        }}
      />

      {/* Ambient floating light-navy orbs & subtle diagonal light sweep */}
      <div
        className="animate-orb-a pointer-events-none absolute -left-24 top-1/4 h-72 w-72 rounded-full blur-3xl"
        style={{ background: 'rgba(147, 197, 253, 0.22)' }}
      />
      <div
        className="animate-orb-b pointer-events-none absolute -right-24 bottom-1/4 h-80 w-80 rounded-full blur-3xl"
        style={{ background: 'rgba(191, 219, 254, 0.18)' }}
      />

      {/* Minimal Top Navigation Bar */}
      <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-5 py-5 sm:px-8">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-ink shadow-md">
            <Box className="h-5 w-5" strokeWidth={2.3} />
          </div>
          <div className="leading-tight">
            <div className="font-display text-lg font-extrabold tracking-tight text-white drop-shadow">
              CampuSphere
            </div>
            <div className="text-[10px] font-semibold uppercase tracking-wider text-[#DCE8F8]">
              BMSIT&amp;M · Bengaluru
            </div>
          </div>
        </div>

        <nav className="flex items-center gap-2 sm:gap-2.5">
          <button
            type="button"
            onClick={onOpenAlumniLogin}
            className="hidden rounded-full border border-white/35 bg-ink/35 px-4 py-2 text-xs font-semibold text-white backdrop-blur-md transition hover:bg-white/20 sm:inline-flex"
          >
            Alumni Login
          </button>
          <button
            type="button"
            onClick={onOpenStudentLogin}
            className="rounded-full bg-white px-4 py-2 text-xs font-bold text-ink shadow-md transition hover:bg-peach-soft"
          >
            Sign In
          </button>
        </nav>
      </header>

      {/* Center Hero Layer (fades out cleanly while Login modal is open) */}
      <main
        className={`relative z-10 mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center px-5 py-12 text-center transition-opacity duration-200 sm:px-8 ${
          modalOpen ? 'pointer-events-none opacity-0' : 'animate-fade-up opacity-100'
        }`}
      >
        <span className="mb-5 inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-ink/45 px-4 py-1.5 text-xs font-semibold text-[#DCE8F8] backdrop-blur-md">
          <GraduationCap className="h-3.5 w-3.5" />
          Peer Learning, Resources &amp; Alumni Network
        </span>

        <h1 className="font-display text-4xl font-extrabold leading-[1.1] tracking-tight text-white drop-shadow-[0_4px_20px_rgba(0,0,0,0.5)] sm:text-5xl md:text-6xl">
          Welcome to <span className="text-[#DCE8F8]">CampuSphere</span>
        </h1>

        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/95 drop-shadow-[0_2px_10px_rgba(0,0,0,0.55)] sm:text-base">
          One neat hub for BMSIT&amp;M students and graduates — borrow books and lab kits,
          book 1-on-1 senior mentorship, chat with alumni for referrals, and stay updated
          on tech events &amp; AICTE activities.
        </p>

        {/* Primary Action Buttons */}
        <div className="mt-8 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row">
          <button
            type="button"
            onClick={onOpenStudentLogin}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-ink px-7 py-3.5 text-sm font-bold text-white shadow-xl ring-1 ring-white/25 transition hover:bg-ink-hover sm:w-auto"
          >
            <span>Student Sign In</span>
            <ArrowRight className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onOpenAlumniLogin}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-bold text-ink shadow-xl transition hover:bg-peach-soft sm:w-auto"
          >
            <Briefcase className="h-4 w-4" />
            <span>Alumni Login</span>
          </button>

          <button
            type="button"
            onClick={onExploreGuest}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-white/45 bg-ink/35 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/20 sm:w-auto"
          >
            <span>Explore Campus</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-4 text-[11px] font-medium text-white/85 drop-shadow">
          Exclusively verified with <strong className="text-[#DCE8F8]">@bmsit.in</strong>{' '}
          institutional email IDs
        </p>
      </main>

      {/* Bottom Floating Glass Feature Strip */}
      <footer className="animate-fade-up-delay relative z-10 mx-auto w-full max-w-6xl px-5 pb-7 sm:px-8">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {highlights.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="flex items-center gap-3 rounded-2xl border border-white/25 bg-ink/45 px-4 py-3 shadow-lg backdrop-blur-md transition duration-200 hover:-translate-y-0.5 hover:bg-ink/55"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/95 text-ink">
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0 text-left">
                  <div className="truncate font-display text-xs font-bold text-white sm:text-[13px]">
                    {item.label}
                  </div>
                  <div className="truncate text-[10.5px] text-white/80">
                    {item.sub}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </footer>
    </div>
  );
}
