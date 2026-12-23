import { Fragment, type ReactNode } from 'react';
import { ArrowLeft, Calendar, FileText, Info, Scale, Shield } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { getLegalDocument } from '../data/legalDocuments';
import type { LangCode } from '../i18n';
import type { AppExtraCopy } from '../i18nApp';
import { BrandLogo } from './BrandLogo';

export type LegalKind = 'terms' | 'privacy' | 'legal' | 'about';

interface LegalPageProps {
  kind: LegalKind;
  extra: AppExtraCopy;
  lang?: LangCode;
}

const TOKEN_REGEX =
  /(business\.aviel7@gmail\.com|ppa@justice\.gov\.il|https:\/\/www\.gov\.il\/en\/departments\/the_privacy_protection_authority|https:\/\/firebase\.google\.com|\/privacy\b)/g;

/**
 * Transforme les adresses e-mail et liens connus en liens React sûrs (sans HTML brut).
 */
export function renderLinkedText(text: string): ReactNode {
  const parts = text.split(TOKEN_REGEX);
  return parts.map((part, idx) => {
    if (part === 'business.aviel7@gmail.com' || part === 'ppa@justice.gov.il') {
      return (
        <a
          key={idx}
          href={`mailto:${part}`}
          className="text-[#7cc4ff] underline underline-offset-2 hover:text-[#a8d8ff] transition-colors"
        >
          {part}
        </a>
      );
    }
    if (
      part ===
        'https://www.gov.il/en/departments/the_privacy_protection_authority' ||
      part === 'https://firebase.google.com'
    ) {
      return (
        <a
          key={idx}
          href={part}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#7cc4ff] underline underline-offset-2 hover:text-[#a8d8ff] transition-colors break-all"
        >
          {part.replace('https://', '')}
        </a>
      );
    }
    if (part === '/privacy') {
      return (
        <Link
          key={idx}
          to="/privacy"
          className="text-[#7cc4ff] underline underline-offset-2 hover:text-[#a8d8ff] transition-colors"
        >
          /privacy
        </Link>
      );
    }
    return <Fragment key={idx}>{part}</Fragment>;
  });
}

/**
 * Pages publiques /terms (CGU), /privacy (Confidentialité),
 * /legal (Mentions légales) et /about (À propos), accessibles sans connexion.
 */
export function LegalPage({ kind, extra, lang = 'fr' }: LegalPageProps) {
  const navigate = useNavigate();

  const iconMap = {
    terms: FileText,
    privacy: Shield,
    legal: Scale,
    about: Info,
  };
  const Icon = iconMap[kind];

  const doc = kind === 'about' ? null : getLegalDocument(kind, lang);
  const pageTitle = doc ? doc.title : extra.aboutSection;

  return (
    <div className="min-h-screen bg-[#060d16] flex flex-col">
      <header className="pwa-header border-b border-white/[0.06] bg-[#060d16]/95 backdrop-blur-md sticky top-0 z-40">
        <div className="pwa-header-inner px-4 min-[780px]:px-8 flex items-center justify-between gap-3">
          <Link
            to="/"
            aria-label="Cadence"
            className="relative z-10 inline-flex items-center shrink-0"
          >
            <BrandLogo />
          </Link>
        <button
          type="button"
          onClick={() => navigate(-1)}
          aria-label={extra.legalBackBtn}
          className="btn-ghost h-9 px-4 text-[13px] inline-flex items-center gap-1.5"
        >
          <ArrowLeft
            className="w-4 h-4 rtl:rotate-180"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <span>{extra.legalBackBtn}</span>
        </button>
        </div>
      </header>

      <main
        id="main-content"
        className="page-transition flex-1 max-w-[740px] w-full mx-auto px-5 py-10 min-[640px]:py-12"
      >
        <article className="surface-card p-6 min-[640px]:p-8 space-y-6">
          <div className="space-y-3 border-b border-white/[0.06] pb-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#5eb3f6]/10 border border-[#5eb3f6]/20 flex items-center justify-center text-[#5eb3f6] shrink-0">
                <Icon className="w-5 h-5" strokeWidth={1.5} aria-hidden="true" />
              </div>
              <h1 className="text-[22px] font-bold tracking-[-0.02em] text-[#f8fafc]">
                {pageTitle}
              </h1>
            </div>

            {doc && (
              <p className="inline-flex items-center gap-1.5 text-[12px] text-white/55">
                <Calendar className="w-3.5 h-3.5 text-[#5eb3f6]" strokeWidth={1.75} aria-hidden="true" />
                <span>{doc.updatedLabel}</span>
              </p>
            )}
          </div>

          {doc ? (
            <div className="space-y-6 text-[14px] text-white/75 leading-relaxed">
              <p>{renderLinkedText(doc.intro)}</p>

              {doc.sections.map((section) => (
                <section key={section.heading} className="space-y-2.5">
                  <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-[#f8fafc]">
                    {section.heading}
                  </h2>
                  {section.paragraphs?.map((p, idx) => (
                    <p key={idx}>{renderLinkedText(p)}</p>
                  ))}
                  {section.bullets && (
                    <ul className="space-y-1.5 ps-5 list-disc marker:text-[#5eb3f6]/80">
                      {section.bullets.map((item, idx) => (
                        <li key={idx}>{renderLinkedText(item)}</li>
                      ))}
                    </ul>
                  )}
                </section>
              ))}
            </div>
          ) : (
            <p className="text-[14px] text-white/75 leading-relaxed">
              {extra.aboutPageDesc}
            </p>
          )}

          {kind === 'about' ? (
            <div className="pt-4 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-2 text-[13px] text-white/60">
              <span className="tabular-nums">
                {extra.aboutVersionLabel} 2.4.0
              </span>
              <Link
                to="/app"
                className="text-[#5eb3f6] hover:text-[#7cc4ff] transition-colors"
              >
                {extra.navToday}
              </Link>
            </div>
          ) : (
            <nav
              aria-label={extra.legalSection}
              className="pt-4 border-t border-white/[0.06] flex flex-wrap items-center gap-4 text-[12px] text-white/55"
            >
              <Link
                to="/terms"
                className={
                  kind === 'terms'
                    ? 'text-[#7cc4ff] font-medium'
                    : 'hover:text-white/85 transition-colors'
                }
              >
                {extra.termsLabel}
              </Link>
              <Link
                to="/privacy"
                className={
                  kind === 'privacy'
                    ? 'text-[#7cc4ff] font-medium'
                    : 'hover:text-white/85 transition-colors'
                }
              >
                {extra.privacyLabel}
              </Link>
              <Link
                to="/legal"
                className={
                  kind === 'legal'
                    ? 'text-[#7cc4ff] font-medium'
                    : 'hover:text-white/85 transition-colors'
                }
              >
                {extra.legalNoticeLabel}
              </Link>
              <Link
                to="/about"
                className="hover:text-white/85 transition-colors"
              >
                {extra.aboutSection}
              </Link>
            </nav>
          )}
        </article>
      </main>
    </div>
  );
}
