// NO 'use client' directive — this is a server component
// All SEO-critical hero content is rendered as static HTML on the server

import { homePage } from '@/data/pages/home';
import { yearsOfExperience } from '@/data/profile';

const SKILL_TAGS = [
  'TypeScript',
  'React',
  'NestJS',
  'Azure',
  'Terraform',
  'Claude Code',
  'DDD',
  'Kubernetes',
];

// The card's rows, built per render: the years come from the profile, and this is a server
// component, so the figure is the one the page was rendered with (see data/profile.ts).
function playerStats() {
  return [
    { label: 'PLAYER', value: 'Milos Cvetkovic' },
    { label: 'CLASS', value: 'Full Stack Engineer & Architect' },
    { label: 'SPEC', value: 'AI-Native Development' },
    { label: 'XP', value: `${yearsOfExperience()} years \u00B7 6 domains \u00B7 3 clouds` },
  ];
}

function PlayerCard() {
  return (
    <div className="mb-6 w-full max-w-[420px] overflow-hidden rounded-lg border border-black/[0.08] bg-white/95 font-mono text-xs transition-all duration-300 hover:border-[rgba(139,92,246,0.35)] hover:shadow-[0_0_30px_rgba(139,92,246,0.06)] sm:mb-8 dark:border-[rgba(90,97,144,0.25)] dark:bg-[rgba(22,27,34,0.9)]">
      {/* Header with the three window controls, decoration only */}
      <div
        data-window-controls
        className="flex items-center gap-[7px] border-b border-black/[0.06] bg-[#f5f5f8]/95 px-3 py-1.5 dark:border-[rgba(90,97,144,0.2)] dark:bg-[rgba(30,34,48,0.9)]"
        aria-hidden="true"
      >
        <div data-window-dot className="h-[10px] w-[10px] rounded-full bg-[#ff5f56]" />
        <div data-window-dot className="h-[10px] w-[10px] rounded-full bg-[#ffbd2e]" />
        <div data-window-dot className="h-[10px] w-[10px] rounded-full bg-[#27c93f]" />
      </div>

      {/* Body with stats - semantic definition list */}
      <dl className="px-3 py-[10px]">
        {playerStats().map((stat) => (
          <div
            key={stat.label}
            className="-mx-1.5 flex items-center justify-between rounded px-1.5 py-[3px] transition-colors hover:bg-[rgba(139,92,246,0.05)] max-sm:grid max-sm:grid-cols-[56px_minmax(0,1fr)] max-sm:items-baseline max-sm:gap-x-3"
          >
            <dt
              className="font-mono text-[#6b7280] uppercase dark:text-[#8890a8]"
              style={{
                fontSize: '10px',
                letterSpacing: '0.06em',
              }}
            >
              {stat.label}
            </dt>
            <dd
              className="min-w-0 font-mono max-sm:leading-[1.45]"
              style={{ fontSize: '12px', color: 'var(--accent-text)' }}
            >
              {stat.value}
            </dd>
          </div>
        ))}

        {/* Status row with divider */}
        <div
          className="-mx-1.5 flex items-center justify-between rounded border-t border-black/[0.06] px-1.5 py-[3px] transition-colors hover:bg-[rgba(139,92,246,0.05)] max-sm:grid max-sm:grid-cols-[56px_minmax(0,1fr)] max-sm:items-baseline max-sm:gap-x-3 dark:border-[rgba(90,97,144,0.2)]"
          style={{
            marginTop: '3px',
            paddingTop: '3px',
          }}
        >
          <dt
            className="font-mono text-[#6b7280] uppercase dark:text-[#8890a8]"
            style={{
              fontSize: '10px',
              letterSpacing: '0.06em',
            }}
          >
            STATUS
          </dt>
          <dd
            className="min-w-0 font-mono text-[var(--status-ok)] max-sm:leading-[1.45]"
            style={{ fontSize: '12px' }}
          >
            {/* A class, not an inline shorthand, so HeroSection's out-of-view pause reaches it from
                the stylesheet: this card stays a server component. */}
            <span
              className="animate-hero-status-pulse mr-1.5 inline-block h-[7px] w-[7px] rounded-full bg-[var(--status-ok)]"
              aria-hidden="true"
            />
            Freelancing · shipping with Claude Code agents
          </dd>
        </div>
      </dl>
    </div>
  );
}

function SkillTags() {
  return (
    <ul
      className="mx-0 mt-5 mb-0 flex max-w-[520px] list-none flex-wrap justify-center gap-1.5 p-0 sm:mt-6"
      aria-label="Technical skills"
    >
      {SKILL_TAGS.map((tag) => (
        <li
          key={tag}
          className="rounded-[3px] border border-[var(--accent)]/20 bg-transparent px-[9px] py-[3px] font-mono text-[var(--muted)] transition-colors duration-200 hover:border-[var(--accent)]/40 hover:text-[var(--accent-text)]"
          style={{
            fontSize: '10px',
          }}
        >
          {tag}
        </li>
      ))}
    </ul>
  );
}

export function HeroContent() {
  return (
    <div
      className="relative z-10 flex w-full max-w-[600px] flex-col items-center rounded-2xl border border-black/[0.08] bg-white/80 px-5 py-8 shadow-[0_0_80px_rgba(0,0,0,0.08)] sm:px-12 sm:py-10 dark:border-[rgba(90,97,144,0.12)] dark:bg-[rgba(10,10,14,0.75)] dark:shadow-[0_0_80px_rgba(0,0,0,0.5)]"
      style={{
        backdropFilter: 'blur(28px)',
        WebkitBackdropFilter: 'blur(28px)',
      }}
    >
      {/* Player card */}
      <PlayerCard />

      {/* Headline: the h1 says who the site is about, and the hook under it stays the largest line
          (#58). Who this is, and the specialisation, are visible rather than screen-reader-only:
          text that only crawlers see is what Google's hidden-text policy describes. Both are drawn
          in `--foreground`, which resolves per scheme, rather than a hex with a `dark:` override
          (ADR 0010). */}
      <div className="max-w-[540px] text-center">
        <h1
          className="mb-2 font-semibold text-balance text-[var(--foreground)]"
          style={{ fontSize: 'clamp(15px, 1.6vw, 17px)', lineHeight: 1.35 }}
        >
          {homePage.heading}
        </h1>
        <p
          className="mb-3.5 font-extrabold text-balance text-[var(--foreground)]"
          style={{
            fontSize: 'clamp(30px, 5.5vw, 50px)',
            lineHeight: 1.12,
            letterSpacing: '-0.025em',
          }}
        >
          {/* One line from `sm`; below it the line may wrap, or it runs out of the island at
              320 px. The space before the break keeps the sentences apart in text read from the
              markup. */}
          <span className="sm:whitespace-nowrap">This happened at 3am.</span> <br />
          Nobody woke up.
        </p>
        <p
          className="mb-3 font-medium text-[var(--muted)]"
          style={{ fontSize: '15px', lineHeight: 1.5 }}
        >
          Specializing in AI-native development, TypeScript, React, and cloud architecture.
        </p>

        {/* Subtitle */}
        <p
          className="text-[15px] text-[#6b7280] sm:text-base dark:text-[#b0b4c4]"
          style={{ lineHeight: 1.6 }}
        >
          I build systems that inherit chaos and ship clarity. <br />
          <span className="font-bold text-[var(--accent-text)]">Scroll to see how.</span>
        </p>
      </div>

      {/* Skill tags */}
      <SkillTags />
    </div>
  );
}
