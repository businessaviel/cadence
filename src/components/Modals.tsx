import { useEffect, useRef } from 'react';
import { AlertTriangle, Copy, Download, Share2, X } from 'lucide-react';
import type { Habit } from '../types';
import type { LangCode, Translations } from '../i18n';
import { drawShareCard } from '../utils/habits';

interface DeleteModalProps {
  habit: Habit;
  isDeleting: boolean;
  t: Translations;
  onCancel: () => void;
  onConfirm: () => void;
}

export function DeleteModal({
  habit,
  isDeleting,
  t,
  onCancel,
  onConfirm,
}: DeleteModalProps) {
  return (
    <div
      className="modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isDeleting) onCancel();
      }}
    >
      <div className="modal-panel animate-modal-in w-full max-w-[420px] p-6">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-9 h-9 rounded-full bg-[#fb7185]/12 border border-[#fb7185]/30 text-[var(--accent-coral)] flex items-center justify-center shrink-0">
            <AlertTriangle className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
          </div>
          <h2
            id="delete-modal-title"
            className="text-[16px] font-semibold tracking-[-0.02em] text-[#f8fafc]"
          >
            {t.deleteTitle}
          </h2>
        </div>
        <p className="text-[14px] text-white/60 mb-5">
          {t.confirmDelete(habit.name)}
        </p>
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            disabled={isDeleting}
            onClick={onCancel}
            className="btn-secondary btn-compact text-[13px] disabled:opacity-60"
          >
            {t.cancel}
          </button>
          <button
            type="button"
            disabled={isDeleting}
            onClick={onConfirm}
            className="btn-danger btn-compact text-[13px] disabled:opacity-60"
          >
            {isDeleting ? t.deleting : t.deleteBtn}
          </button>
        </div>
      </div>
    </div>
  );
}

interface ShareModalProps {
  habit: Habit;
  streak: number;
  lang: LangCode;
  t: Translations;
  onClose: () => void;
  onToast: (msg: string) => void;
}

export function ShareModal({
  habit,
  streak,
  lang,
  t,
  onClose,
  onToast,
}: ShareModalProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const canNativeShare =
    typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  useEffect(() => {
    if (canvasRef.current) {
      drawShareCard(
        canvasRef.current,
        habit,
        streak,
        habit.bestStreak,
        lang,
        t,
      );
    }
  }, [habit, streak, lang, t]);

  function handleDownload() {
    if (!canvasRef.current) return;
    const url = canvasRef.current.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `cadence-${habit.id}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  async function handleCopyLink() {
    const shareUrl = `${window.location.origin}${window.location.pathname}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      onToast(t.shareLinkCopied);
    } catch {
      onToast(shareUrl);
    }
  }

  async function handleNativeShare() {
    if (!canvasRef.current || !navigator.share) return;
    canvasRef.current.toBlob(async (blob) => {
      try {
        if (blob) {
          const file = new File([blob], `cadence-${habit.id}.png`, {
            type: 'image/png',
          });
          if (navigator.canShare?.({ files: [file] })) {
            await navigator.share({
              title: 'Cadence',
              text: `${habit.name} — ${streak} ${t.daysUnit}`,
              files: [file],
            });
            return;
          }
        }
        await navigator.share({
          title: 'Cadence',
          text: `${habit.name} — ${streak} ${t.daysUnit}`,
          url: window.location.origin + window.location.pathname,
        });
      } catch {
        // user canceled share
      }
    }, 'image/png');
  }

  return (
    <div
      className="modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel animate-modal-in w-full max-w-[420px] p-6">
        <div className="flex items-center justify-between mb-4">
          <h2
            id="share-modal-title"
            className="text-[16px] font-semibold tracking-[-0.02em] text-[#f8fafc]"
          >
            {t.shareModalTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.cancel}
            className="btn-icon"
          >
            <X className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>

        <canvas
          ref={canvasRef}
          className="w-full rounded-[12px] border border-white/[0.06] mb-4 block"
        />

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={handleDownload}
            className="btn-primary btn-compact text-[13px] inline-flex items-center justify-center gap-2 whitespace-nowrap"
          >
            <Download className="w-4 h-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
            <span>{t.shareDownloadBtn}</span>
          </button>
          <button
            type="button"
            onClick={handleCopyLink}
            className="btn-secondary btn-compact text-[13px] inline-flex items-center justify-center gap-2 whitespace-nowrap"
          >
            <Copy className="w-4 h-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
            <span>{t.shareCopyLinkBtn}</span>
          </button>
        </div>

        {canNativeShare && (
          <button
            type="button"
            onClick={handleNativeShare}
            className="btn-secondary w-full mt-2.5 text-[13px] inline-flex items-center justify-center gap-2"
          >
            <Share2 className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
            <span>{t.shareNativeBtn}</span>
          </button>
        )}
      </div>
    </div>
  );
}

interface ImportModalProps {
  count: number;
  isBusy: boolean;
  t: Translations;
  onCancel: () => void;
  onMerge: () => void;
  onReplace: () => void;
}

export function ImportModal({
  count,
  isBusy,
  t,
  onCancel,
  onMerge,
  onReplace,
}: ImportModalProps) {
  return (
    <div
      className="modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="import-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isBusy) onCancel();
      }}
    >
      <div className="modal-panel animate-modal-in w-full max-w-[420px] p-6">
        <h2
          id="import-modal-title"
          className="text-[16px] font-semibold tracking-[-0.02em] text-[#f8fafc] mb-2"
        >
          {t.importTitle}
        </h2>
        <p className="text-[14px] text-white/60 mb-5">{t.importDesc(count)}</p>
        <div className="space-y-2.5">
          <button
            type="button"
            disabled={isBusy}
            onClick={onMerge}
            className="btn-primary w-full text-[13px] disabled:opacity-60"
          >
            {t.importMerge}
          </button>
          <button
            type="button"
            disabled={isBusy}
            onClick={onReplace}
            className="btn-danger w-full text-[13px] disabled:opacity-60"
          >
            {t.importReplace}
          </button>
          <button
            type="button"
            disabled={isBusy}
            onClick={onCancel}
            className="btn-secondary w-full text-[13px] disabled:opacity-60"
          >
            {t.cancel}
          </button>
        </div>
      </div>
    </div>
  );
}
