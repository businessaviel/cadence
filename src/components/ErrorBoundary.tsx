import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCw } from 'lucide-react';
import { detectLanguage, I18N, type LangCode } from '../i18n';
import { getAppExtraCopy } from '../i18nApp';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

function getSafeLang(): LangCode {
  try {
    const saved = localStorage.getItem('cadenceLang') as LangCode | null;
    if (saved && I18N[saved]) return saved;
  } catch {
    // ignore storage errors
  }
  return detectLanguage();
}

/**
 * ErrorBoundary React global : évite tout écran blanc en cas d'erreur
 * d'exécution non interceptée et propose un rechargement propre dans
 * la langue active de l'utilisateur.
 */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      const lang = getSafeLang();
      const extra = getAppExtraCopy(lang);
      const isRtl = lang === 'ar';

      return (
        <div
          dir={isRtl ? 'rtl' : 'ltr'}
          className="min-h-screen bg-[#060d16] text-[#f8fafc] flex items-center justify-center p-5"
        >
          <div className="w-full max-w-[400px] rounded-[16px] bg-[#0d1a2b] border border-white/[0.08] p-7 text-center shadow-2xl">
            <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-[#ef5350]/10 border border-[#ef5350]/25 text-[#fca5a5] flex items-center justify-center">
              <AlertTriangle className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
            </div>
            <h1 className="text-[18px] font-bold tracking-[-0.02em] mb-2">
              {extra.errorBoundaryTitle}
            </h1>
            <p className="text-[13px] text-white/65 leading-relaxed mb-6">
              {extra.errorBoundaryDesc}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="btn-primary w-full h-[42px] inline-flex items-center justify-center gap-2 text-[13px]"
            >
              <RotateCw className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
              <span>{extra.errorBoundaryReload}</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
