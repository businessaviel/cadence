import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { User } from 'firebase/auth';
import {
  AlertCircle,
  AlertTriangle,
  Archive,
  Bell,
  Clock,
  Download,
  ExternalLink,
  FileSpreadsheet,
  Globe,
  Info,
  LogOut,
  RefreshCw,
  RotateCcw,
  Smartphone,
  Trash2,
  Upload,
  User as UserIcon,
} from 'lucide-react';
import { LANG_OPTIONS, type LangCode, type Translations } from '../i18n';
import type { AppExtraCopy } from '../i18nApp';
import type { MarketingCopy } from '../i18nMarketing';
import type { ReminderPermissionState } from '../hooks/useReminder';
import type { Habit, ReminderPref } from '../types';
import { useSpotlight } from '../hooks/useSpotlight';
import { AnimatedAccordion } from './AnimatedAccordion';
import { renderLinkedText } from './LegalPage';
import { PWAInstallButton } from './PWAInstallButton';
import { ShakeWrapper } from './ShakeWrapper';
import { TextScramble } from './TextScramble';
import { HabitIcon } from './HabitIcon';

interface SettingsPageProps {
  user: User;
  lang: LangCode;
  t: Translations;
  extra: AppExtraCopy;
  marketing: MarketingCopy;
  reminder: ReminderPref;
  reminderPermission: ReminderPermissionState;
  nextReminderLabel: string | null;
  isNotificationSupported: boolean;
  isStandalone: boolean;
  iosUnsupported: boolean;
  needsIosInstall: boolean;
  importShakeError: boolean;
  isDeletingAll: boolean;
  reminderTimeError?: string;
  archivedHabits: Habit[];
  onChangeLang: (lang: LangCode) => void;
  onToggleReminder: () => void;
  onRetryReminderPermission: () => void;
  onChangeReminderTime: (time: string) => void;
  onRestoreHabit: (habit: Habit) => void;
  onExport: () => void;
  onExportCsv: () => void;
  onTriggerImport: () => void;
  onDeleteAll: () => Promise<void>;
  onLogout: () => void;
}

/**
 * Page /settings : compte, préférences, rappels, données (export/import/tout supprimer),
 * règles et confidentialité (AnimatedAccordion), FAQ et à propos.
 */
export function SettingsPage({
  user,
  lang,
  t,
  extra,
  marketing,
  reminder,
  reminderPermission,
  nextReminderLabel,
  isNotificationSupported,
  isStandalone,
  iosUnsupported,
  needsIosInstall,
  importShakeError,
  isDeletingAll,
  reminderTimeError,
  archivedHabits,
  onChangeLang,
  onToggleReminder,
  onRetryReminderPermission,
  onChangeReminderTime,
  onRestoreHabit,
  onExport,
  onExportCsv,
  onTriggerImport,
  onDeleteAll,
  onLogout,
}: SettingsPageProps) {
  const [confirmDeleteAll, setConfirmDeleteAll] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);

  const accountSpot = useSpotlight<HTMLElement>();
  const prefSpot = useSpotlight<HTMLElement>();
  const reminderSpot = useSpotlight<HTMLElement>();
  const archiveSpot = useSpotlight<HTMLElement>();
  const dataSpot = useSpotlight<HTMLElement>();
  const aboutSpot = useSpotlight<HTMLElement>();

  const displayName = user.displayName || user.email?.split('@')[0] || 'User';
  const initial = displayName.charAt(0).toUpperCase();
  const isGoogle = user.providerData.some((p) => p.providerId === 'google.com');

  const legalItems = [
    {
      id: 'cgu',
      title: extra.termsLabel,
      icon: 'file-text' as const,
      content: <p>{renderLinkedText(extra.termsContent)}</p>,
    },
    {
      id: 'privacy',
      title: extra.privacyLabel,
      icon: 'shield' as const,
      content: <p>{renderLinkedText(extra.privacyContent)}</p>,
    },
    {
      id: 'legal-notice',
      title: extra.legalNoticeLabel,
      icon: 'scale' as const,
      content: <p>{renderLinkedText(extra.legalNoticeContent)}</p>,
    },
  ];

  const faqItems = marketing.faqs.map((item, idx) => ({
    id: `faq-${idx}`,
    title: item.q,
    icon: 'help-circle' as const,
    content: <p>{item.a}</p>,
  }));

  return (
    <div className="space-y-4">
      <div className="mb-2">
        <h1 className="text-[22px] font-bold tracking-[-0.02em] text-[#f8fafc]">
          <TextScramble text={extra.settingsPageTitle} duration={700} />
        </h1>
      </div>

      {/* Section Compte */}
      <section
        onMouseMove={accountSpot.onMouseMove}
        className="surface-card spotlight-card p-5 space-y-4"
      >
        <h2 className="section-label flex items-center gap-2">
          <UserIcon className="w-3.5 h-3.5 text-[#5eb3f6]" strokeWidth={1.75} aria-hidden="true" />
          <TextScramble text={extra.accountSection} duration={700} triggerOnScroll />
        </h2>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            {user.photoURL && !avatarFailed ? (
              <img
                src={user.photoURL}
                alt={displayName}
                width={48}
                height={48}
                referrerPolicy="no-referrer"
                onError={() => setAvatarFailed(true)}
                className="w-12 h-12 rounded-full object-cover border border-white/[0.12] shrink-0"
              />
            ) : (
              <div
                className="w-12 h-12 rounded-full text-white flex items-center justify-center font-semibold text-[16px] shrink-0"
                style={{
                  background: 'linear-gradient(135deg, #6bb8f8, #3b82f6)',
                }}
              >
                {initial}
              </div>
            )}
            <div className="min-w-0 space-y-0.5">
              <div className="text-[15px] font-semibold text-[#f8fafc] truncate">
                {displayName}
              </div>
              <div className="text-[13px] text-white/55 truncate">
                {user.email}
              </div>
              <div className="text-[11px] text-[#7cc4ff] font-medium">
                {extra.accountProviderLabel} :{' '}
                {isGoogle ? extra.providerGoogle : extra.providerEmail}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="btn-secondary btn-compact text-[13px] inline-flex items-center gap-2 shrink-0 whitespace-nowrap"
          >
            <LogOut className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
            <span>{t.logout}</span>
          </button>
        </div>
      </section>

      {/* Section Préférences */}
      <section
        onMouseMove={prefSpot.onMouseMove}
        className="surface-card spotlight-card p-5 space-y-3"
      >
        <h2 className="section-label flex items-center gap-2">
          <Globe className="w-3.5 h-3.5 text-[#5eb3f6]" strokeWidth={1.75} aria-hidden="true" />
          <TextScramble text={extra.preferencesSection} duration={700} triggerOnScroll />
        </h2>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label
            htmlFor="settings-lang-select"
            className="text-[13px] text-white/80"
          >
            {extra.languageLabel}
          </label>
          <select
            id="settings-lang-select"
            value={lang}
            onChange={(e) => onChangeLang(e.target.value as LangCode)}
            className="input-field h-10 px-3 text-[13px] min-w-[180px]"
          >
            {LANG_OPTIONS.map((opt) => (
              <option key={opt.code} value={opt.code} className="bg-[#0d1a2b]">
                {opt.native} ({opt.label})
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* Section Rappels */}
      <section
        onMouseMove={reminderSpot.onMouseMove}
        className="surface-card spotlight-card p-5 space-y-3.5"
      >
        <h2 className="section-label flex items-center gap-2">
          <Bell className="w-3.5 h-3.5 text-[#5eb3f6]" strokeWidth={1.75} aria-hidden="true" />
          <TextScramble text={extra.remindersSection} duration={400} triggerOnScroll />
        </h2>

        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="text-[14px] font-medium text-[#f8fafc]">
              {t.reminderLabel}
            </div>
            <p className="text-[12px] text-white/55 mt-0.5">
              {extra.remindersDesc}
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={reminder.enabled && reminderPermission === 'granted'}
            aria-label={t.reminderAria}
            disabled={iosUnsupported || needsIosInstall || !isNotificationSupported}
            onClick={onToggleReminder}
            className={`relative w-11 h-6 rounded-full transition-colors shrink-0 ${
              iosUnsupported || needsIosInstall || !isNotificationSupported
                ? 'bg-white/10 opacity-50 cursor-not-allowed'
                : reminder.enabled && reminderPermission === 'granted'
                  ? 'bg-[#5eb3f6]'
                  : 'bg-white/15'
            }`}
          >
            <span
              className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform ${
                reminder.enabled && reminderPermission === 'granted'
                  ? 'translate-x-5'
                  : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {/* Cas iOS < 16.4 */}
        {iosUnsupported && (
          <div
            role="note"
            className="flex items-start gap-2.5 rounded-[10px] border border-[#f5c542]/25 bg-[#f5c542]/[0.08] px-3.5 py-2.5 text-[12px] text-[#fde68a]"
          >
            <AlertCircle
              className="w-4 h-4 shrink-0 mt-0.5 text-[#f5c542]"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <span>{extra.reminderIosUnsupported}</span>
          </div>
        )}

        {/* Cas iOS >= 16.4 non installé en PWA */}
        {!iosUnsupported && needsIosInstall && (
          <div
            role="note"
            className="flex items-start gap-2.5 rounded-[10px] border border-[#5eb3f6]/25 bg-[#5eb3f6]/[0.08] px-3.5 py-2.5 text-[12px] text-[#7cc4ff]"
          >
            <Smartphone
              className="w-4 h-4 shrink-0 mt-0.5 text-[#5eb3f6]"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <span>{extra.reminderIosInstallGuide}</span>
          </div>
        )}

        {/* Navigateur sans support Notification API */}
        {!iosUnsupported && !needsIosInstall && !isNotificationSupported && (
          <div
            role="note"
            className="flex items-start gap-2.5 rounded-[10px] border border-white/[0.1] bg-white/[0.03] px-3.5 py-2.5 text-[12px] text-white/65"
          >
            <Info
              className="w-4 h-4 shrink-0 mt-0.5 text-white/50"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <span>{extra.reminderUnsupportedGeneric}</span>
          </div>
        )}

        {/* Bannière rouge si la permission est refusée */}
        {!iosUnsupported &&
          !needsIosInstall &&
          isNotificationSupported &&
          reminderPermission === 'denied' && (
            <div
              role="alert"
              className="rounded-[10px] border border-[#ef5350]/30 bg-[#ef5350]/10 p-3.5 space-y-2.5"
            >
              <div className="flex items-start gap-2.5 text-[12.5px] text-[#fca5a5]">
                <AlertCircle
                  className="w-4 h-4 shrink-0 mt-0.5 text-[#ef5350]"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <div className="space-y-1">
                  <p className="font-medium text-[#fecaca]">
                    {extra.reminderBlockedMsg}
                  </p>
                  <p className="text-[11.5px] text-[#fca5a5]/85 leading-relaxed">
                    {extra.reminderBlockedHint}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onRetryReminderPermission}
                className="btn-secondary btn-compact border-[#fb7185]/35 bg-[#fb7185]/12 hover:bg-[#fb7185]/22 text-[12px] font-medium text-[#fecdd3] inline-flex items-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
                <span>{extra.reminderRetryBtn}</span>
              </button>
            </div>
          )}

        {/* Sélecteur d'heure + prochain rappel planifié */}
        {!iosUnsupported &&
          !needsIosInstall &&
          isNotificationSupported &&
          reminder.enabled &&
          reminderPermission === 'granted' && (
            <div className="pt-1 space-y-2">
              <div className="flex flex-wrap items-center gap-3">
                <input
                  type="time"
                  value={reminder.time}
                  pattern="([01][0-9]|2[0-3]):[0-5][0-9]"
                  onChange={(e) => onChangeReminderTime(e.target.value)}
                  aria-label={t.reminderLabel}
                  aria-invalid={Boolean(reminderTimeError)}
                  className={`input-field h-10 px-3 text-[13px] tabular-nums ${
                    reminderTimeError ? 'border-[#ef5350]/60' : ''
                  }`}
                />
                {nextReminderLabel && (
                  <span className="inline-flex items-center gap-1.5 text-[12px] text-[var(--accent-mint)] tabular-nums">
                    <Clock className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                    <span>{nextReminderLabel}</span>
                  </span>
                )}
              </div>
              {reminderTimeError && (
                <p role="alert" className="text-[12px] text-[#fca5a5]">
                  {reminderTimeError}
                </p>
              )}
            </div>
          )}

        {/* Conseil d'installation PWA (hors iOS déjà géré au-dessus) */}
        {!iosUnsupported &&
          !needsIosInstall &&
          isNotificationSupported &&
          !isStandalone && (
            <div
              role="note"
              className="flex items-start gap-2.5 rounded-[10px] border border-[#5eb3f6]/20 bg-[#5eb3f6]/[0.07] px-3.5 py-2.5 text-[12px] text-[#7cc4ff]"
            >
              <Info
                className="w-4 h-4 shrink-0 mt-0.5 text-[#5eb3f6]"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span>{extra.reminderInstallInfo}</span>
            </div>
          )}
      </section>

      {/* Section Habitudes archivées */}
      <section
        onMouseMove={archiveSpot.onMouseMove}
        className="surface-card spotlight-card p-5 space-y-3"
      >
        <h2 className="section-label flex items-center gap-2">
          <Archive className="w-3.5 h-3.5 text-[#5eb3f6]" strokeWidth={1.75} aria-hidden="true" />
          <TextScramble text={extra.archivedSectionTitle} duration={400} triggerOnScroll />
        </h2>
        {archivedHabits.length === 0 ? (
          <p className="text-[12.5px] text-white/50">{extra.archivedEmpty}</p>
        ) : (
          <ul className="divide-y divide-white/[0.06]">
            {archivedHabits.map((habit) => (
              <li
                key={habit.id}
                className="flex items-center justify-between gap-3 py-2.5 first:pt-1 last:pb-1"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="w-8 h-8 rounded-full bg-white/[0.05] border border-white/[0.06] flex items-center justify-center shrink-0"
                    aria-hidden="true"
                  >
                    <HabitIcon
                      emoji={habit.emoji}
                      className="w-4 h-4 text-[#5eb3f6]"
                    />
                  </span>
                  <div className="min-w-0">
                    <div className="text-[13.5px] font-medium text-[#f8fafc] truncate">
                      {habit.name}
                    </div>
                    <div className="text-[11px] text-white/45 tabular-nums">
                      {t.recordLabel(habit.bestStreak)}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onRestoreHabit(habit)}
                  className="btn-secondary btn-compact text-[12px] inline-flex items-center gap-1.5 shrink-0 whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
                  <span>{extra.restoreBtn}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Section Données */}
      <section
        onMouseMove={dataSpot.onMouseMove}
        className="surface-card spotlight-card p-5 space-y-3.5"
      >
        <h2 className="section-label">{extra.dataSection}</h2>
        <p className="text-[12px] text-white/55">{extra.dataDesc}</p>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onExport}
            className="btn-secondary text-[13px] inline-flex items-center gap-2 whitespace-nowrap"
          >
            <Download className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
            <span>{t.exportBtn}</span>
          </button>
          <button
            type="button"
            onClick={onExportCsv}
            className="btn-secondary text-[13px] inline-flex items-center gap-2 whitespace-nowrap"
          >
            <FileSpreadsheet className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
            <span>{extra.exportCsvBtn}</span>
          </button>
          <ShakeWrapper trigger={importShakeError} className="rounded-full">
            <button
              type="button"
              onClick={onTriggerImport}
              className="btn-secondary text-[13px] inline-flex items-center gap-2 whitespace-nowrap"
            >
              <Upload className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
              <span>{t.importBtn}</span>
            </button>
          </ShakeWrapper>
          <button
            type="button"
            onClick={() => setConfirmDeleteAll(true)}
            className="btn-ghost h-[44px] px-5 text-[13px] text-[var(--accent-coral)] hover:bg-[#fb7185]/12 hover:text-[#fecdd3] inline-flex items-center gap-2 whitespace-nowrap"
          >
            <Trash2 className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
            <span>{extra.deleteAllBtn}</span>
          </button>
        </div>
      </section>

      {/* Section Règles et confidentialité (AnimatedAccordion + liens directs) */}
      <section className="space-y-2.5">
        <h2 className="section-label px-1">
          <TextScramble text={extra.legalSection} duration={400} triggerOnScroll />
        </h2>
        <AnimatedAccordion items={legalItems} exclusive defaultOpen={null} />
        <div className="flex flex-wrap items-center gap-4 px-1 pt-1 text-[12px] text-white/60">
          <Link to="/terms" className="hover:text-[#7cc4ff] transition-colors">
            {extra.termsLabel}
          </Link>
          <Link to="/privacy" className="hover:text-[#7cc4ff] transition-colors">
            {extra.privacyLabel}
          </Link>
          <Link to="/legal" className="hover:text-[#7cc4ff] transition-colors">
            {extra.legalNoticeLabel}
          </Link>
        </div>
      </section>

      {/* Section FAQ (AnimatedAccordion) */}
      <section className="space-y-2.5">
        <h2 className="section-label px-1">
          <TextScramble text={extra.faqSection} duration={400} triggerOnScroll />
        </h2>
        <AnimatedAccordion items={faqItems} exclusive defaultOpen={null} />
      </section>

      {/* Section À propos */}
      <section
        onMouseMove={aboutSpot.onMouseMove}
        className="surface-card spotlight-card p-5 space-y-3"
      >
        <h2 className="section-label flex items-center gap-2">
          <Info className="w-3.5 h-3.5 text-[#5eb3f6]" strokeWidth={1.75} aria-hidden="true" />
          <TextScramble text={extra.aboutSection} duration={400} triggerOnScroll />
        </h2>
        <p className="text-[13px] text-white/65">{extra.aboutDesc}</p>
        <PWAInstallButton extra={extra} />
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[12px] text-white/60">
          <span className="tabular-nums">{extra.aboutVersionLabel} 2.4.0</span>
          <div className="flex items-center gap-4">
            <Link
              to="/about"
              className="hover:text-[#7cc4ff] transition-colors"
            >
              {extra.aboutSection}
            </Link>
            <Link
              to="/"
              className="text-[#5eb3f6] hover:text-[#7cc4ff] inline-flex items-center gap-1 transition-colors"
            >
              <span>{extra.aboutHomeLink}</span>
              <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* Modale de confirmation "Tout supprimer" */}
      {confirmDeleteAll && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-all-title"
          className="modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <div className="modal-panel animate-modal-in w-full max-w-[380px] p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-[#fb7185]/12 border border-[#fb7185]/30 text-[var(--accent-coral)] flex items-center justify-center shrink-0">
                <AlertTriangle className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
              </div>
              <h3
                id="delete-all-title"
                className="text-[16px] font-semibold text-[#f8fafc]"
              >
                {extra.deleteAllTitle}
              </h3>
            </div>
            <p className="text-[13px] text-white/65 leading-relaxed">
              {extra.deleteAllDesc}
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={isDeletingAll}
                onClick={() => setConfirmDeleteAll(false)}
                className="btn-secondary btn-compact text-[13px]"
              >
                {t.cancel}
              </button>
              <button
                type="button"
                disabled={isDeletingAll}
                onClick={async () => {
                  await onDeleteAll();
                  setConfirmDeleteAll(false);
                }}
                className="btn-danger btn-compact text-[13px] disabled:opacity-60"
              >
                {isDeletingAll ? t.deleting : extra.deleteAllConfirm}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default SettingsPage;
