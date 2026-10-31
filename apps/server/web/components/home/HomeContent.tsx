'use client';

import Link from 'next/link';
import { ThemeToggle } from '@/components/ThemeToggle';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { useTranslation } from '@/lib/i18n';

export function HomeContent({ devMode = false }: { devMode?: boolean }) {
  const { t, format } = useTranslation();

  const steps = [
    {
      step: '1',
      title: t.homeStep1Title,
      desc: t.homeStep1Desc,
    },
    {
      step: '2',
      title: t.homeStep2Title,
      desc: t.homeStep2Desc,
    },
    {
      step: '3',
      title: t.homeStep3Title,
      desc: t.homeStep3Desc,
    },
  ];

  return (
    <main className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-pink-50 transition-colors dark:from-gray-950 dark:via-gray-900 dark:to-gray-950">
      {/* ── Nav ── */}
      <header className="sticky top-0 z-50 border-b border-gray-100 bg-white/80 backdrop-blur-sm transition-colors dark:border-gray-800 dark:bg-gray-900/80">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <span className="text-xl font-bold tracking-tight text-purple-700 transition-colors dark:text-purple-400">
            🎉 {t.brandName}
          </span>
          <nav className="flex items-center gap-2.5 sm:gap-3 text-sm font-medium text-gray-600 dark:text-gray-300">
            <Link
              href="/create"
              className="hover:text-purple-600 transition-colors dark:hover:text-purple-400"
            >
              {t.navCreate}
            </Link>
            <Link
              href="/login"
              className="rounded-full border border-gray-300 px-4 py-1.5 hover:border-purple-500 hover:text-purple-600 transition-colors dark:border-gray-700 dark:text-gray-200 dark:hover:border-purple-400 dark:hover:text-purple-300"
            >
              {t.navLogin}
            </Link>
            {devMode && (
              <Link
                href="/templates"
                data-testid="dev-mode-button"
                className="rounded-full border border-dashed border-amber-500 px-4 py-1.5 text-amber-600 hover:bg-amber-50 transition-colors dark:border-amber-400 dark:text-amber-300 dark:hover:bg-amber-950/40"
              >
                dev-mode
              </Link>
            )}
            <Link
              href="/register"
              className="rounded-full bg-purple-600 px-4 py-1.5 text-white hover:bg-purple-700 transition-colors shadow-sm"
            >
              {t.navSignup}
            </Link>
            <LanguageSwitcher />
            <ThemeToggle />
          </nav>
        </div>
      </header>

      {/* ── Hero ── */}
      <section className="mx-auto max-w-4xl px-6 py-24 text-center">
        <p className="mb-4 inline-block rounded-full bg-purple-100 px-4 py-1 text-sm font-medium text-purple-700 dark:border dark:border-purple-800/60 dark:bg-purple-950/70 dark:text-purple-300">
          {t.homeBadge}
        </p>
        <h1 className="mb-6 text-5xl font-extrabold leading-tight tracking-tight text-gray-900 sm:text-6xl dark:text-white">
          {t.homeHeroTitle1}
          <br />
          <span className="text-purple-600 dark:text-purple-400">{t.homeHeroTitle2}</span>
        </h1>
        <p className="mx-auto mb-10 max-w-2xl text-lg text-gray-500 dark:text-gray-400">
          {t.homeHeroSubtitle}
        </p>
        <Link
          href="/create"
          className="inline-block rounded-full bg-purple-600 px-8 py-3.5 text-base font-semibold text-white shadow-md hover:bg-purple-700 transition-colors"
        >
          {t.homeHeroCta}
        </Link>
      </section>

      {/* ── Event type grid ── */}
      <section className="mx-auto max-w-5xl px-6 pb-24">
        <h2 className="mb-8 text-center text-2xl font-bold text-gray-800 dark:text-gray-100">
          {t.homeOccasionTitle}
        </h2>
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
          {EVENT_TYPES.map(({ id, emoji, fallbackLabel }) => (
            <div
              key={id}
              className="flex flex-col items-center gap-2 rounded-2xl border border-gray-100 bg-white p-4 text-center shadow-sm transition-shadow hover:shadow-md dark:border-gray-800 dark:bg-gray-900/90 dark:shadow-none"
            >
              <span className="text-3xl">{emoji}</span>
              <span className="text-xs font-medium text-gray-600 dark:text-gray-300">
                {t.events[id]?.label || fallbackLabel}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* ── How it works ── */}
      <section className="border-t border-gray-100 bg-white py-20 transition-colors dark:border-gray-800 dark:bg-gray-900/50">
        <div className="mx-auto max-w-4xl px-6">
          <h2 className="mb-12 text-center text-2xl font-bold text-gray-800 dark:text-gray-100">
            {t.homeHowItWorksTitle}
          </h2>
          <div className="grid gap-8 sm:grid-cols-3">
            {steps.map(({ step, title, desc }) => (
              <div key={step} className="text-center">
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-purple-100 text-lg font-bold text-purple-700 dark:bg-purple-950/80 dark:text-purple-300">
                  {step}
                </div>
                <h3 className="mb-2 font-semibold text-gray-800 dark:text-gray-100">
                  {title}
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-gray-100 py-8 text-center text-xs text-gray-400 transition-colors dark:border-gray-800 dark:text-gray-500">
        {format(t.homeFooterRights, { year: new Date().getFullYear() })}
      </footer>
    </main>
  );
}

const EVENT_TYPES = [
  { id: 'wedding', emoji: '💍', fallbackLabel: 'Wedding' },
  { id: 'engagement', emoji: '💎', fallbackLabel: 'Engagement' },
  { id: 'birthday', emoji: '🎂', fallbackLabel: 'Birthday' },
  { id: 'anniversary', emoji: '❤️', fallbackLabel: 'Anniversary' },
  { id: 'bride-to-be', emoji: '👰', fallbackLabel: 'Bride-to-Be' },
  { id: 'groom-to-be', emoji: '🤵', fallbackLabel: 'Groom-to-Be' },
  { id: 'baby-shower', emoji: '🍼', fallbackLabel: 'Baby Shower' },
  { id: 'gender-reveal', emoji: '💙💗', fallbackLabel: 'Gender Reveal' },
  { id: 'naming-ceremony', emoji: '🌸', fallbackLabel: 'Naming Ceremony' },
  { id: 'housewarming', emoji: '🏠', fallbackLabel: 'Housewarming' },
  { id: 'religious-ceremony', emoji: '🙏', fallbackLabel: 'Religious Ceremony' },
  { id: 'graduation', emoji: '🎓', fallbackLabel: 'Graduation' },
  { id: 'retirement', emoji: '🌅', fallbackLabel: 'Retirement' },
  { id: 'corporate-event', emoji: '💼', fallbackLabel: 'Corporate Event' },
  { id: 'party-get-together', emoji: '🎉', fallbackLabel: 'Party' },
];
