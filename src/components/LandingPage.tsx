import { useEffect, useState } from 'react';
import {
  Activity,
  ArrowRight,
  Award,
  BarChart3,
  Bell,
  BookOpen,
  Check,
  ChevronDown,
  Droplets,
  Flame,
  Globe,
  ShieldCheck,
  Snowflake,
} from 'lucide-react';
import { LANG_OPTIONS, type LangCode } from '../i18n';
import { getMarketingCopy, type FeatureItem } from '../i18nMarketing';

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

/**
 * Page d'accueil publique accessible sans connexion (/).
 * Cadence est 100 % gratuit avec toutes les fonctionnalités incluses.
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
      <header className="h-16 border-b border-white/[0.06] bg-[var(--bg-base)]/90 backdrop-blur-md sticky top-0 z-30">
        <div className="h-full max-w-[1120px] mx-auto px-4 min-[780px]:px-6 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="text-[18px] font-bold tracking-[-0.02em] text-[#f8fafc] whitespace-nowrap shrink-0"
          >
            Caden<span className="text-[var(--accent)]">ce</span>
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
                className="btn-ghost w-8 h-8 flex items-center justify-center"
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
                      className={`w-full flex items-center justify-between px-2.5 py-2 rounded-[8px] text-[13px] transition-colors ${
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
              className="btn-primary h-9 px-4 text-[13px] whitespace-nowrap shrink-0"
            >
              {copy.navSignIn}
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Hero Split avec maquette téléphone animée */}
        <section className="max-w-[1120px] mx-auto px-4 min-[780px]:px-6 pt-14 pb-20 min-[780px]:pt-20 min-[780px]:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            <div className="text-center lg:text-start">
              <h1
                className="text-[36px] min-[780px]:text-[52px] font-bold tracking-[-0.04em] leading-[1.06] text-[#f8fafc]"
                style={{ textWrap: 'balance' }}
              >
                {copy.heroTitle}
              </h1>
              <p className="text-[16px] text-white/60 mt-5 max-w-[470px] mx-auto lg:mx-0 leading-relaxed">
                {copy.heroSubtitle}
              </p>

              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 mt-8">
                <button
                  type="button"
                  onClick={onGoApp}
                  className="btn-primary h-[44px] px-6 text-[14px] inline-flex items-center gap-2 whitespace-nowrap"
                >
                  <span>{copy.heroCtaPrimary}</span>
                  <ArrowRight
                    className="w-4 h-4 rtl:rotate-180"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </button>
              </div>
            </div>

            {/* Maquette téléphone animée */}
            <div className="flex justify-center lg:justify-end" aria-hidden="true">
              <div className="w-[300px] sm:w-[320px] rounded-[36px] bg-[#0a1422] p-3 border border-white/[0.08] phone-frame-shadow">
                <div className="rounded-[26px] bg-[var(--bg-base)] border border-white/[0.05] p-5 overflow-hidden">
                  <div className="w-20 h-4 mx-auto mb-5 rounded-full bg-white/[0.05]" />

                  <div className="flex items-end justify-between mb-5 pb-4 border-b border-white/[0.06]">
                    <div>
                      <div className="text-[11px] font-medium text-white/45">
                        {copy.phoneScoreLabel}
                      </div>
                      <div className="text-[32px] font-bold tracking-[-0.03em] text-[#f8fafc] leading-none mt-1 tabular-nums transition-all duration-300">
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

                  <div className="space-y-2.5 mb-5">
                    {previewRows.map((row) => {
                      const Icon = row.icon;
                      return (
                        <div
                          key={row.label}
                          className="flex items-center gap-2.5 px-3 py-2.5 rounded-[10px] bg-[var(--bg-surface)] border border-white/[0.06] transition-colors duration-300"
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
            </div>
          </div>
        </section>

        {/* Section Comment ça marche (3 étapes) */}
        <section
          id="how"
          className="border-y border-white/[0.06] bg-[#08111d] py-16 min-[780px]:py-20"
        >
          <div className="max-w-[1120px] mx-auto px-4 min-[780px]:px-6">
            <div className="max-w-[540px] mb-10">
              <div className="section-label text-[var(--accent)] mb-2">
                {copy.howKicker}
              </div>
              <h2 className="text-[28px] min-[780px]:text-[34px] font-bold tracking-[-0.03em] leading-tight">
                {copy.howTitle}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {copy.steps.map((step) => (
                <div
                  key={step.number}
                  className="pt-5 border-t border-white/[0.08]"
                >
                  <div className="text-[13px] font-semibold text-[var(--accent)] tabular-nums mb-3">
                    {step.number}.
                  </div>
                  <h3 className="text-[16px] font-semibold text-[#f8fafc] mb-2">
                    {step.title}
                  </h3>
                  <p className="text-[14px] text-white/55 leading-relaxed">
                    {step.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Section Fonctionnalités (grille 6 cartes avec icônes Lucide) */}
        <section
          id="features"
          className="max-w-[1120px] mx-auto px-4 min-[780px]:px-6 py-16 min-[780px]:py-20"
        >
          <div className="max-w-[540px] mb-10">
            <div className="section-label text-[var(--accent)] mb-2">
              {copy.featuresKicker}
            </div>
            <h2 className="text-[28px] min-[780px]:text-[34px] font-bold tracking-[-0.03em] leading-tight">
              {copy.featuresTitle}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {copy.features.map((feat) => (
              <div key={feat.id} className="surface-card p-6">
                <div className="w-9 h-9 rounded-[10px] bg-[#5eb3f6]/10 border border-[#5eb3f6]/20 text-[var(--accent)] flex items-center justify-center mb-4">
                  <FeatureIcon id={feat.id} />
                </div>
                <h3 className="text-[15px] font-semibold text-[#f8fafc] mb-1.5">
                  {feat.title}
                </h3>
                <p className="text-[13px] text-white/55 leading-relaxed">
                  {feat.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Section Témoignages (3 avis) */}
        <section className="border-y border-white/[0.06] bg-[#08111d] py-16 min-[780px]:py-20">
          <div className="max-w-[1120px] mx-auto px-4 min-[780px]:px-6">
            <div className="max-w-[540px] mb-10">
              <div className="section-label text-[var(--accent)] mb-2">
                {copy.testimonialsKicker}
              </div>
              <h2 className="text-[28px] min-[780px]:text-[34px] font-bold tracking-[-0.03em] leading-tight">
                {copy.testimonialsTitle}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {copy.testimonials.map((item) => (
                <figure key={item.name} className="surface-card p-6 flex flex-col">
                  <blockquote className="text-[14px] text-white/80 leading-relaxed flex-1">
                    “{item.quote}”
                  </blockquote>
                  <figcaption className="mt-5 pt-4 border-t border-white/[0.06]">
                    <div className="text-[13px] font-semibold text-[#f8fafc]">
                      {item.name}
                    </div>
                    <div className="text-[12px] text-white/45 mt-0.5">
                      {item.role} ·{' '}
                      <span className="text-[var(--accent)] tabular-nums">
                        {item.result}
                      </span>
                    </div>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        {/* Bloc CTA final */}
        <section className="max-w-[1120px] mx-auto px-4 min-[780px]:px-6 py-16 min-[780px]:py-20">
          <div className="surface-card p-8 min-[780px]:p-12 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
            <div className="max-w-[560px]">
              <h2 className="text-[26px] min-[780px]:text-[32px] font-bold tracking-[-0.03em] leading-tight">
                {copy.ctaTitle}
              </h2>
              <p className="text-[14px] text-white/55 mt-3 leading-relaxed">
                {copy.ctaDesc}
              </p>
            </div>

            <button
              type="button"
              onClick={onGoApp}
              className="btn-primary h-[44px] px-6 text-[14px] inline-flex items-center gap-2 whitespace-nowrap shrink-0"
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

        {/* FAQ Accordéon */}
        <section
          id="faq"
          className="max-w-[780px] mx-auto px-4 min-[780px]:px-6 pb-20"
        >
          <h2 className="text-[26px] font-bold tracking-[-0.02em] text-center mb-6">
            {copy.faqTitle}
          </h2>
          <div className="surface-card divide-y divide-white/[0.06]">
            {copy.faqs.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full px-6 py-4 flex items-center justify-between gap-4 text-start hover:bg-white/[0.02] transition-colors"
                  >
                    <span className="text-[14px] font-medium text-[#f8fafc]">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-white/45 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 text-[13px] text-white/60 leading-relaxed">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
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
