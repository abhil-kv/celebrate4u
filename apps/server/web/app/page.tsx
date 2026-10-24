import type { Metadata } from 'next';
import Link from 'next/link';
import { ThemeToggle } from '@/components/ThemeToggle';

export const metadata: Metadata = {
  title: "Let's Celebrate — Online Invitation Platform",
};

export default function HomePage() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-pink-50 transition-colors dark:from-gray-950 dark:via-gray-900 dark:to-gray-950">
      {/* ── Nav ── */}
      <header className="sticky top-0 z-50 border-b border-gray-100 bg-white/80 backdrop-blur-sm transition-colors dark:border-gray-800 dark:bg-gray-900/80">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <span className="text-xl font-bold tracking-tight text-purple-700 transition-colors dark:text-purple-400">
            🎉 Let&apos;s Celebrate
          </span>
          <nav className="flex items-center gap-3 text-sm font-medium text-gray-600 dark:text-gray-300">
            <Link
              href="/create"
              className="hover:text-purple-600 transition-colors dark:hover:text-purple-400"
            >
              Create
            </Link>
            <Link
              href="/login"
              className="rounded-full border border-gray-300 px-4 py-1.5 hover:border-purple-500 hover:text-purple-600 transition-colors dark:border-gray-700 dark:text-gray-200 dark:hover:border-purple-400 dark:hover:text-purple-300"
            >
              Log in
            </Link>
            <Link
              href="/register"
              className="rounded-full bg-purple-600 px-4 py-1.5 text-white hover:bg-purple-700 transition-colors shadow-sm"
            >
              Sign up free
            </Link>
            <ThemeToggle />
          </nav>
        </div>
      </header>

      {/* ── Hero ── */}
      <section className="mx-auto max-w-4xl px-6 py-24 text-center">
        <p className="mb-4 inline-block rounded-full bg-purple-100 px-4 py-1 text-sm font-medium text-purple-700 dark:border dark:border-purple-800/60 dark:bg-purple-950/70 dark:text-purple-300">
          15 event types · 30 hand-crafted templates
        </p>
        <h1 className="mb-6 text-5xl font-extrabold leading-tight tracking-tight text-gray-900 sm:text-6xl dark:text-white">
          Beautiful invitations,
          <br />
          <span className="text-purple-600 dark:text-purple-400">shared in seconds.</span>
        </h1>
        <p className="mx-auto mb-10 max-w-2xl text-lg text-gray-500 dark:text-gray-400">
          Pick a celebration, choose a template, customise it your way — then share the
          link. No apps. No downloads. Just a beautiful URL that opens instantly on any
          phone.
        </p>
        <Link
          href="/create"
          className="inline-block rounded-full bg-purple-600 px-8 py-3.5 text-base font-semibold text-white shadow-md hover:bg-purple-700 transition-colors"
        >
          Start creating — it&apos;s free
        </Link>
      </section>

      {/* ── Event type grid ── */}
      <section className="mx-auto max-w-5xl px-6 pb-24">
        <h2 className="mb-8 text-center text-2xl font-bold text-gray-800 dark:text-gray-100">
          Every occasion, beautifully covered
        </h2>
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
          {EVENT_TYPES.map(({ emoji, label }) => (
            <div
              key={label}
              className="flex flex-col items-center gap-2 rounded-2xl border border-gray-100 bg-white p-4 text-center shadow-sm transition-shadow hover:shadow-md dark:border-gray-800 dark:bg-gray-900/90 dark:shadow-none"
            >
              <span className="text-3xl">{emoji}</span>
              <span className="text-xs font-medium text-gray-600 dark:text-gray-300">
                {label}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* ── How it works ── */}
      <section className="border-t border-gray-100 bg-white py-20 transition-colors dark:border-gray-800 dark:bg-gray-900/50">
        <div className="mx-auto max-w-4xl px-6">
          <h2 className="mb-12 text-center text-2xl font-bold text-gray-800 dark:text-gray-100">
            How it works
          </h2>
          <div className="grid gap-8 sm:grid-cols-3">
            {STEPS.map(({ step, title, desc }) => (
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
        © {new Date().getFullYear()} Let&apos;s Celebrate. All rights reserved.
      </footer>
    </main>
  );
}

const EVENT_TYPES = [
  { emoji: '💍', label: 'Wedding' },
  { emoji: '💎', label: 'Engagement' },
  { emoji: '🎂', label: 'Birthday' },
  { emoji: '❤️', label: 'Anniversary' },
  { emoji: '👰', label: 'Bride-to-Be' },
  { emoji: '🤵', label: 'Groom-to-Be' },
  { emoji: '🍼', label: 'Baby Shower' },
  { emoji: '💙💗', label: 'Gender Reveal' },
  { emoji: '🌸', label: 'Naming Ceremony' },
  { emoji: '🏠', label: 'Housewarming' },
  { emoji: '🙏', label: 'Religious Ceremony' },
  { emoji: '🎓', label: 'Graduation' },
  { emoji: '🌅', label: 'Retirement' },
  { emoji: '💼', label: 'Corporate Event' },
  { emoji: '🎉', label: 'Party' },
];

const STEPS = [
  {
    step: '1',
    title: 'Pick your event',
    desc: 'Choose from 15 celebration types, each with 2 unique templates.',
  },
  {
    step: '2',
    title: 'Customise it',
    desc: 'Edit text, upload photos, drag elements, and set your theme.',
  },
  {
    step: '3',
    title: 'Share the link',
    desc: 'Publish and share your personalised URL — works on any device.',
  },
];
