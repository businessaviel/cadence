import { useState } from 'react';
import { Download, Smartphone } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import type { AppExtraCopy } from '../i18nApp';

interface PWAInstallButtonProps {
  extra: AppExtraCopy;
}

/**
 * Bouton d'installation PWA affiché dans les paramètres lorsque l'application
 * n'est pas encore exécutée en mode standalone.
 */
export function PWAInstallButton({ extra }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIosGuide, setShowIosGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className="btn-secondary btn-compact text-[12px] inline-flex items-center gap-2"
      >
        <Download className="w-3.5 h-3.5 text-[#5eb3f6]" strokeWidth={1.75} aria-hidden="true" />
        <span>{extra.installAppBtn}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIosGuide(true)}
          className="btn-secondary btn-compact text-[12px] inline-flex items-center gap-2"
        >
          <Smartphone className="w-3.5 h-3.5 text-[#5eb3f6]" strokeWidth={1.75} aria-hidden="true" />
          <span>{extra.installIosBtn}</span>
        </button>

        {showIosGuide && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
            className="modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <div className="modal-panel animate-modal-in w-full max-w-[340px] p-6 space-y-4">
              <h3
                id="ios-install-title"
                className="text-[15px] font-semibold text-[#f8fafc]"
              >
                {extra.installIosTitle}
              </h3>
              <p className="text-[13px] text-white/70 leading-relaxed">
                {extra.installIosDesc}
              </p>
              <button
                type="button"
                onClick={() => setShowIosGuide(false)}
                className="btn-primary btn-compact w-full text-[13px]"
              >
                {extra.installCloseBtn}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
