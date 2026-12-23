import { useEffect, useState } from 'react';
import {
  Activity,
  ArrowRight,
  Award,
  BarChart3,
  Bell,
  BookOpen,
  Brain,
  Check,
  ChevronDown,
  Droplets,
  Flame,
  Gift,
  Globe,
  Plus,
  ShieldCheck,
  Smartphone,
  Snowflake,
  WifiOff,
} from 'lucide-react';
import { LANG_OPTIONS, type LangCode } from '../i18n';
import {
  getMarketingCopy,
  type FeatureItem,
  type StepItem,
  type WhyItem,
} from '../i18nMarketing';
import { BrandLogo } from './BrandLogo';

interface LandingPageProps {
  lang: LangCode;
  langMenuOpen: boolean;
  onToggleLangMenu: () => void;
  onSelectLang: (next: LangCode) => void;
  onGoApp: () => void;
}

const PREVIEW_HEATMAP = [
  0, 1, 2, 3, 2, 4, 3, 1, 2, 3, 4, 4, 2, 3,
  1, 2, 3, 4, 4, 3, 2, 0, 1, 3, 4, 3, 4, 4,
];

const STEP_HEATMAP = [1, 2, 3, 2, 4, 3, 4, 2, 3, 4, 4, 3, 4, 4];

function previewCellColor(level: number): string {
  if (level === 0) return 'rgba(255,255,255,0.05)';
  if (level === 1) return '#0e2a47';
  if (level === 2) return '#174673';
  if (level === 3) return '#266aa8';
  return '#5eb3f6';
}

function FeatureIcon({ id }: { id: FeatureItem['id'] }) {
  const cls = 'w-4 h-4';
  switch (id) {
    case 'streaks':
      return <Flame className={cls} strokeWidth={1.5} aria-hidden="true" />;
    case 'freeze':
      return <Snowflake className={cls} strokeWidth={1.5} aria-hidden="true" />;
    case 'analytics':
      return <BarChart3 className={cls} strokeWidth={1.5} aria-hidden="true" />;
    case 'badges':
      return <Award className={cls} strokeWidth={1.5} aria-hidden="true" />;
    case 'reminders':
      return <Bell className={cls} strokeWidth={1.5} aria-hidden="true" />;
    case 'sync':
      return <ShieldCheck className={cls} strokeWidth={1.5} aria-hidden="true" />;
  }
}

function WhyIcon({ id }: { id: WhyItem['id'] }) {
  const cls = 'w-4 h-4';
  switch (id) {
    case 'free':
      return <Gift className={cls} strokeWidth={1.6} aria-hidden="true" />;
    case 'offline':
      return <WifiOff className={cls} strokeWidth={1.6} aria-hidden="true" />;
    case 'install':
      return <Smartphone className={cls} strokeWidth={1.6} aria-hidden="true" />;
  }
}

function StepMiniPreview({ step }: { step: StepItem }) {
  if (step.id === 'create') {
    return (
      <div
        aria-hidden="true"
        className="mt-4 rounded-[12px] bg-[#060d16]/90 border border-white/[0.08] p-3 flex items-center gap-2.5"
      >
        <div className="w-7 h-7 rounded-full bg-[#a78bfa]/15 border border-[#a78bfa]/30 text-[#c4b5fd] flex items-center justify-center shrink-0">
          <Brain className="w-3.5 h-3.5" strokeWidth={1.75} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-[12px] font-medium text-[#f8fafc] truncate">
            {step.previewTitle}
          </div>
          <div className="text-[10px] text-[#c4b5fd]">{step.previewMeta}</div>
        </div>
        <span className="w-6 h-6 rounded-full bg-[#5eb3f6] text-[#050d16] flex items-center justify-center shrink-0">
          <Plus className="w-3.5 h-3.5" strokeWidth={2.2} />
        </span>
      </div>
    );
  }

  if (step.id === 'check') {
    return (
      <div
        aria-hidden="true"
        className="mt-4 rounded-[12px] bg-[#060d16]/90 border border-white/[0.08] p-3 space-y-2"
      >
        <div className="flex items-center justify-between text-[11px]">
          <span className="text-white/60 font-medium">{step.previewTitle}</span>
          <span className="text-[var(--accent-mint)] font-semibold tabular-nums">
            {step.previewMeta}
          </span>
        </div>
        <div className="grid grid-cols-7 gap-1">
          {[true, true, true, true, false, true, true].map((done, i) => (
            <span
              key={i}
              className={`h-6 rounded-[6px] flex items-center justify-center border ${
                done
                  ? 'bg-[#4ade80]/18 border-[#4ade80]/50 text-[var(--accent-mint)]'
                  : 'bg-white/[0.02] border-[#5eb3f6]/35 text-white/30'
              }`}
            >
              {done && <Check className="w-3 h-3 stroke-[2.5]" />}
            </span>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="mt-4 rounded-[12px] bg-[#060d16]/90 border border-white/[0.08] p-3 space-y-2"
    >
      <div className="flex items-center justify-between text-[11px]">
        <span className="text-white/60 font-medium">{step.previewTitle}</span>
        <span className="inline-flex items-center gap-1 text-[var(--accent-amber)] font-semibold tabular-nums">
          <Flame className="w-3 h-3" strokeWidth={2} />
          {step.previewMeta}
        </span>
      </div>
      <div className="grid grid-cols-14 gap-1">
        {STEP_HEATMAP.map((lvl, idx) => (
          <span
            key={idx}
            className="aspect-square rounded-[2px]"
            style={{ backgroundColor: previewCellColor(lvl) }}
          />
        ))}
      </div>
    </div>
  );
}

/**
 * Page d'accueil publique accessible sans connexion (/).
 * Optimisée mobile (< 780px) pour afficher un maximum d'informations claires dès l'ouverture.
 */
export function LandingPage({
  lang,
  langMenuOpen,
  onToggleLangMenu,
  onSelectLang,
  onGoApp,
}: LandingPageProps) {
  const copy = getMarketingCopy(lang);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [legalModal, setLegalModal] = useState<
    'terms' | 'privacy' | 'contact' | null
  >(null);

  // Animation douce sur la maquette téléphone (cycle auto des cases cochées)
  const [activeTick, setActiveTick] = useState(2);
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;
    const timer = window.setInterval(() => {
      setActiveTick((prev) => (prev >= 3 ? 1 : prev + 1));
    }, 2200);
    return () => window.clearInterval(timer);
  }, []);

  const previewRows = [
    { icon: Droplets, label: copy.phoneHabit1, streak: 24, done: activeTick >= 1 },
    { icon: Activity, label: copy.phoneHabit2, streak: 12, done: activeTick >= 2 },
    { icon: BookOpen, label: copy.phoneHabit3, streak: 7, done: activeTick >= 3 },
  ];
  const simulatedScore = 62 + activeTick * 10;

  return (
    <div className="min-h-screen bg-[var(--bg-base)] text-[#f8fafc] flex flex-col">
      {/* Header 3 zones : logo | liens | sélecteur langue + CTA */}
      <header className="pwa-header border-b border-white/[0.06] bg-[var(--bg-base)]/95 backdrop-blur-md sticky top-0 z-40">
        <div className="pwa-header-inner max-w-[1120px] mx-auto px-4 min-[780px]:px-6 flex items-center justify-between gap-4 min-[780px]:gap-8">
          <a
            href="#top"
            aria-label="Cadence"
            className="relative z-10 inline-flex items-center shrink-0"
          >
            <BrandLogo />
          </a>

          <nav className="hidden md:flex items-center gap-6 text-[13px] font-medium text-white/60">
            <a
              href="#how"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              {copy.navHowItWorks}
            </a>
            <a
              href="#features"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              {copy.navFeatures}
            </a>
            <a
              href="#why"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              {copy.navWhy}
            </a>
            <a
              href="#faq"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              {copy.navFaq}
            </a>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <div className="relative">
              <button
                type="button"
                onClick={onToggleLangMenu}
                aria-label="Language"
                aria-expanded={langMenuOpen}
                className="btn-icon"
              >
                <Globe className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
              </button>
              {langMenuOpen && (
                <div
                  role="menu"
                  className="modal-panel animate-modal-in absolute end-0 top-10 z-40 w-[160px] p-1.5"
                >
                  {LANG_OPTIONS.map((opt) => (
                    <button
                      key={opt.code}
                      type="button"
                      role="menuitem"
                      onClick={() => onSelectLang(opt.code)}
                      className={`w-full flex items-center justify-between px-2.5 py-2 rounded-[10px] text-[13px] transition-colors ${
                        opt.code === lang
                          ? 'bg-white/[0.08] text-[#f8fafc] font-medium'
                          : 'text-white/65 hover:bg-white/[0.05] hover:text-white'
                      }`}
                    >
                      <span>{opt.native}</span>
                      <span className="text-[11px] font-medium uppercase tracking-[0.05em] text-white/40">
                        {opt.label}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={onGoApp}
              className="btn-primary btn-compact text-[13px] whitespace-nowrap shrink-0"
            >
              {copy.navSignIn}
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Hero mobile-first : tout le contenu clé visible sans scroller (< 600px) */}
        <section className="max-w-[1120px] mx-auto px-4 min-[780px]:px-6 pt-4 pb-8 min-[780px]:pt-16 min-[780px]:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 min-[780px]:gap-12 lg:gap-16 items-center">
            <div className="flex flex-col items-center lg:items-start text-center lg:text-start gap-3 min-[780px]:gap-5">
              <h1
                className="text-[33px] sm:text-[36px] min-[780px]:text-[50px] font-bold tracking-[-0.04em] leading-[1.08] text-[#f8fafc] max-w-[340px] sm:max-w-[480px] min-[780px]:max-w-none"
                style={{ textWrap: 'balance' }}
              >
                {copy.heroTitle}
              </h1>

              <p className="text-[15px] min-[780px]:text-[16px] text-white/70 max-w-[460px] leading-[1.45]">
                {copy.heroSubtitle}
              </p>

              <div className="w-full min-[780px]:w-auto flex flex-col min-[780px]:flex-row items-center gap-2.5 min-[780px]:gap-4">
                <button
                  type="button"
                  onClick={onGoApp}
                  className="btn-primary w-full min-[780px]:w-auto !h-12 min-[780px]:!h-[44px] text-[15px] min-[780px]:text-[14px] inline-flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  <span>{copy.heroCtaPrimary}</span>
                  <ArrowRight
                    className="w-4 h-4 rtl:rotate-180"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </button>

                <a
                  href="#how"
                  className="text-[13px] text-white/60 hover:text-white underline underline-offset-4 transition-colors whitespace-nowrap py-0.5"
                >
                  {copy.heroSecondaryCta}
                </a>
              </div>

              {/* 3 badges de confiance en ligne sous le CTA */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-1.5 min-[780px]:gap-2">
                {copy.heroBadges.map((label) => (
                  <span
                    key={label}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/[0.06] text-[11px] font-medium text-white/70 whitespace-nowrap"
                  >
                    <Check
                      className="w-3 h-3 text-[var(--accent-mint)] shrink-0"
                      strokeWidth={2.5}
                      aria-hidden="true"
                    />
                    <span>{label}</span>
                  </span>
                ))}
              </div>
            </div>

            {/* Preuve visuelle : haut de la maquette téléphone visible sans scroller sur mobile (224px) */}
            <div className="flex justify-center lg:justify-end" aria-hidden="true">
              <div className="relative w-[276px] sm:w-[316px] h-[224px] min-[780px]:h-auto overflow-hidden rounded-t-[32px] min-[780px]:rounded-[36px]">
                <div className="w-full rounded-[32px] sm:rounded-[36px] bg-[#0a1422] p-2.5 sm:p-3 border border-white/[0.08] phone-frame-shadow">
                  <div className="rounded-[24px] sm:rounded-[26px] bg-[var(--bg-base)] border border-white/[0.05] p-3.5 sm:p-5 overflow-hidden">
                    <div className="w-14 sm:w-20 h-3 sm:h-4 mx-auto mb-3 sm:mb-5 rounded-full bg-white/[0.05]" />

                    <div className="flex items-end justify-between mb-3 sm:mb-5 pb-2.5 sm:pb-4 border-b border-white/[0.06]">
                      <div>
                        <div className="text-[11px] font-medium text-white/45">
                          {copy.phoneScoreLabel}
                        </div>
                        <div className="text-[26px] sm:text-[32px] font-bold tracking-[-0.03em] text-[#f8fafc] leading-none mt-1 tabular-nums transition-all duration-300">
                          {simulatedScore}
                          <span className="text-[12px] font-medium text-white/40 ms-1">
                            / 100
                          </span>
                        </div>
                      </div>
                      <div className="text-end">
                        <span className="text-[11px] font-medium text-white/45">
                          {copy.phoneHeaderLabel}
                        </span>
                        <div className="text-[13px] font-semibold text-[var(--accent)] tabular-nums mt-0.5">
                          {activeTick} / 3
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2 sm:space-y-2.5 mb-3.5 sm:mb-5">
                      {previewRows.map((row) => {
                        const Icon = row.icon;
                        return (
                          <div
                            key={row.label}
                            className="flex items-center gap-2.5 px-2.5 sm:px-3 py-1.5 sm:py-2.5 rounded-[10px] bg-[var(--bg-surface)] border border-white/[0.06] transition-colors duration-300"
                          >
                            <span
                              className={`w-5 h-5 rounded-[6px] flex items-center justify-center shrink-0 transition-colors duration-300 ${
                                row.done
                                  ? 'bg-[var(--accent)] text-[#050d16]'
                                  : 'border border-white/15'
                              }`}
                            >
                              {row.done && (
                                <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                              )}
                            </span>
                            <Icon
                              className={`w-3.5 h-3.5 shrink-0 transition-colors duration-300 ${
                                row.done ? 'text-[var(--accent)]' : 'text-white/40'
                              }`}
                              strokeWidth={1.5}
                            />
                            <span
                              className={`text-[12px] truncate transition-colors duration-300 ${
                                row.done ? 'text-[#f8fafc]' : 'text-white/55'
                              }`}
                            >
                              {row.label}
                            </span>
                            <span className="ms-auto text-[11px] font-medium text-[var(--accent)] tabular-nums">
                              {copy.phoneStreakLabel(row.streak + (row.done ? 1 : 0))}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    <div className="grid grid-cols-14 gap-1">
                      {PREVIEW_HEATMAP.map((lvl, idx) => (
                        <span
                          key={idx}
                          className="aspect-square rounded-[2px]"
                          style={{ backgroundColor: previewCellColor(lvl) }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
                <div className="min-[780px]:hidden pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[var(--bg-base)] via-[var(--bg-base)]/80 to-transparent" />
              </div>
            </div>
          </div>
        </section>

        {/* Section Comment ça marche (3 étapes avec description détaillée + mini-aperçu visuel) */}
        <section
          id="how"
          className="border-y border-white/[0.06] bg-[#08111d] py-12 min-[780px]:py-20"
        >
          <div className="max-w-[1120px] mx-auto px-4 min-[780px]:px-6">
            <div className="max-w-[540px] mb-7 min-[780px]:mb-10">
              <div className="section-label text-[var(--accent)] mb-2">
                {copy.howKicker}
              </div>
              <h2 className="text-[25px] min-[780px]:text-[34px] font-bold tracking-[-0.03em] leading-tight">
                {copy.howTitle}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 min-[780px]:gap-7">
              {copy.steps.map((step) => (
                <div
                  key={step.number}
                  className="surface-card p-5 min-[780px]:p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="text-[13px] font-semibold text-[var(--accent)] tabular-nums mb-2">
                      {step.number}.
                    </div>
                    <h3 className="text-[16px] font-semibold text-[#f8fafc] mb-2">
                      {step.title}
                    </h3>
                    <p className="text-[13.5px] text-white/60 leading-relaxed">
                      {step.desc}
                    </p>
                  </div>
                  <StepMiniPreview step={step} />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Section Fonctionnalités enrichie (6 cartes + exemple concret) */}
        <section
          id="features"
          className="max-w-[1120px] mx-auto px-4 min-[780px]:px-6 py-12 min-[780px]:py-20"
        >
          <div className="max-w-[540px] mb-7 min-[780px]:mb-10">
            <div className="section-label text-[var(--accent)] mb-2">
              {copy.featuresKicker}
            </div>
            <h2 className="text-[25px] min-[780px]:text-[34px] font-bold tracking-[-0.03em] leading-tight">
              {copy.featuresTitle}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 min-[780px]:gap-5">
            {copy.features.map((feat) => (
              <div key={feat.id} className="surface-card p-5 min-[780px]:p-6 flex flex-col">
                <div className="w-9 h-9 rounded-[10px] bg-[#5eb3f6]/10 border border-[#5eb3f6]/20 text-[var(--accent)] flex items-center justify-center mb-3.5">
                  <FeatureIcon id={feat.id} />
                </div>
                <h3 className="text-[15px] font-semibold text-[#f8fafc] mb-1.5">
                  {feat.title}
                </h3>
                <p className="text-[13px] text-white/60 leading-relaxed flex-1">
                  {feat.desc}
                </p>
                <p className="text-[12px] text-[#7cc4ff]/90 pt-3 mt-3 border-t border-white/[0.06] leading-snug">
                  {feat.example}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Nouvelle section : Pourquoi Cadence (3 arguments clés) */}
        <section
          id="why"
          className="border-y border-white/[0.06] bg-[#08111d] py-12 min-[780px]:py-20"
        >
          <div className="max-w-[1120px] mx-auto px-4 min-[780px]:px-6">
            <div className="max-w-[540px] mb-7 min-[780px]:mb-10">
              <div className="section-label text-[var(--accent-mint)] mb-2">
                {copy.whyKicker}
              </div>
              <h2 className="text-[25px] min-[780px]:text-[34px] font-bold tracking-[-0.03em] leading-tight">
                {copy.whyTitle}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 min-[780px]:gap-5">
              {copy.whyItems.map((item) => (
                <div key={item.id} className="surface-card p-5 min-[780px]:p-6">
                  <div className="w-9 h-9 rounded-full bg-[#4ade80]/12 border border-[#4ade80]/25 text-[var(--accent-mint)] flex items-center justify-center mb-3.5">
                    <WhyIcon id={item.id} />
                  </div>
                  <h3 className="text-[15.5px] font-semibold text-[#f8fafc] mb-1.5">
                    {item.title}
                  </h3>
                  <p className="text-[13px] text-white/60 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ Accordéon (8 questions) */}
        <section
          id="faq"
          className="max-w-[780px] mx-auto px-4 min-[780px]:px-6 py-12 min-[780px]:py-20"
        >
          <div className="text-center mb-6 min-[780px]:mb-8">
            <div className="section-label text-[var(--accent)] mb-2">
              {copy.faqKicker}
            </div>
            <h2 className="text-[24px] min-[780px]:text-[30px] font-bold tracking-[-0.02em]">
              {copy.faqTitle}
            </h2>
          </div>

          <div className="surface-card divide-y divide-white/[0.06]">
            {copy.faqs.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="accordion-trigger w-full px-5 min-[780px]:px-6 py-4 flex items-center justify-between gap-4 text-start"
                  >
                    <span className="text-[14px] font-medium text-[#f8fafc]">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`accordion-chevron w-4 h-4 text-white/45 shrink-0 ${
                        isOpen ? 'open' : ''
                      }`}
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                  </button>
                  <div className={`accordion-content ${isOpen ? 'open' : ''}`}>
                    <div className="accordion-inner">
                      <div className="px-5 min-[780px]:px-6 pb-5 text-[13px] text-white/65 leading-relaxed">
                        {item.a}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* CTA Final juste avant le footer */}
        <section className="max-w-[1120px] mx-auto px-4 min-[780px]:px-6 pb-16 min-[780px]:pb-20">
          <div className="surface-card p-6 min-[780px]:p-12 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 min-[780px]:gap-8">
            <div className="max-w-[560px]">
              <h2 className="text-[24px] min-[780px]:text-[32px] font-bold tracking-[-0.03em] leading-tight">
                {copy.ctaTitle}
              </h2>
              <p className="text-[13.5px] min-[780px]:text-[14px] text-white/60 mt-2.5 leading-relaxed">
                {copy.ctaDesc}
              </p>
              <p className="text-[12px] font-medium text-[#7cc4ff] mt-3">
                {copy.ctaNote}
              </p>
            </div>

            <button
              type="button"
              onClick={onGoApp}
              className="btn-primary text-[14px] inline-flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <span>{copy.ctaButton}</span>
              <ArrowRight
                className="w-4 h-4 rtl:rotate-180"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </button>
          </div>
        </section>
      </main>

      {/* Footer avec liens légaux */}
      <footer className="border-t border-white/[0.06] py-8">
        <div className="max-w-[1120px] mx-auto px-4 min-[780px]:px-6 flex flex-wrap items-center justify-between gap-4 text-[12px] text-white/45">
          <div>
            <span className="font-semibold text-white/85">
              Caden<span className="text-[var(--accent)]">ce</span>
            </span>
            <span className="ms-3">{copy.footerTagline}</span>
          </div>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setLegalModal('terms')}
              className="hover:text-white transition-colors"
            >
              {copy.footerLegalTerms}
            </button>
            <button
              type="button"
              onClick={() => setLegalModal('privacy')}
              className="hover:text-white transition-colors"
            >
              {copy.footerLegalPrivacy}
            </button>
            <button
              type="button"
              onClick={() => setLegalModal('contact')}
              className="hover:text-white transition-colors"
            >
              {copy.footerLegalContact}
            </button>
          </div>
        </div>
      </footer>

      {legalModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-4"
          onClick={() => setLegalModal(null)}
        >
          <div
            className="modal-panel animate-modal-in w-full max-w-[440px] p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-[16px] font-semibold text-[#f8fafc] mb-2">
              {legalModal === 'terms'
                ? copy.footerLegalTerms
                : legalModal === 'privacy'
                  ? copy.footerLegalPrivacy
                  : copy.footerLegalContact}
            </h3>
            <p className="text-[13px] text-white/65 leading-relaxed mb-5">
              {legalModal === 'terms'
                ? copy.legalTermsBody
                : legalModal === 'privacy'
                  ? copy.legalPrivacyBody
                  : copy.legalContactBody}
            </p>
            <button
              type="button"
              onClick={() => setLegalModal(null)}
              className="btn-secondary w-full text-[13px]"
            >
              {copy.legalClose}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
