import type { MouseEvent } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { BarChart3, CheckCircle2, Settings } from 'lucide-react';
import type { AppExtraCopy } from '../i18nApp';
import type { AppSwipeRoute } from '../hooks/useSwipeNavigation';

interface NavBarProps {
  extra: AppExtraCopy;
  onNavigate?: (to: AppSwipeRoute) => void;
}

function getNavItems(extra: AppExtraCopy): Array<{
  to: AppSwipeRoute;
  label: string;
  icon: typeof CheckCircle2;
}> {
  return [
    {
      to: '/app',
      label: extra.navToday,
      icon: CheckCircle2,
    },
    {
      to: '/stats',
      label: extra.navStats,
      icon: BarChart3,
    },
    {
      to: '/settings',
      label: extra.navSettings,
      icon: Settings,
    },
  ];
}

function handleNavClick(
  event: MouseEvent<HTMLAnchorElement>,
  to: AppSwipeRoute,
  onNavigate?: (to: AppSwipeRoute) => void,
) {
  if (!onNavigate) return;
  if (
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  ) {
    return;
  }
  event.preventDefault();
  onNavigate(to);
}

/**
 * Navigation desktop (>= 780px) : barre horizontale sticky sous le header.
 */
export function DesktopNavBar({ extra, onNavigate }: NavBarProps) {
  const { pathname } = useLocation();
  const items = getNavItems(extra);

  return (
    <nav
      aria-label={extra.navAria}
      className="hidden min-[780px]:block sticky top-[calc(4rem+env(safe-area-inset-top,0px))] z-30 border-b border-white/[0.06] bg-[#060d16]/90 backdrop-blur-md shrink-0"
    >
      <div className="max-w-[960px] mx-auto px-5 h-12 flex items-center gap-1.5">
        {items.map((item) => {
          const Icon = item.icon;
          const isHabitDetailUnderApp =
            item.to === '/app' && pathname.startsWith('/habit/');
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/app'}
              onClick={(e) => handleNavClick(e, item.to, onNavigate)}
              className={({ isActive }) => {
                const active = isActive || isHabitDetailUnderApp;
                return `btn-press h-9 px-4 rounded-full inline-flex items-center gap-2 text-[13px] font-medium whitespace-nowrap transition-colors ${
                  active
                    ? 'text-[#5eb3f6] bg-[rgba(94,179,246,0.12)] border border-[#5eb3f6]/25'
                    : 'text-white/60 border border-transparent hover:text-white/90 hover:bg-white/[0.05]'
                }`;
              }}
            >
              <Icon className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}

/**
 * Navigation mobile (< 780px) : Liquid Glass flex-shrink-0 en bas du shell 100dvh.
 * Intègre les micro-interactions spring sur l'icône active et l'indicateur Instagram-style.
 * Miroir RTL automatique (grid sous <html dir="rtl">).
 */
export function MobileNavBar({ extra, onNavigate }: NavBarProps) {
  const { pathname } = useLocation();
  const items = getNavItems(extra);

  return (
    <nav
      aria-label={extra.navAria}
      className="liquid-glass-nav min-[780px]:hidden shrink-0 w-full z-30 pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-3 h-16 px-2 max-w-[480px] mx-auto items-center">
        {items.map((item) => {
          const Icon = item.icon;
          const isHabitDetailUnderApp =
            item.to === '/app' && pathname.startsWith('/habit/');
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/app'}
              onClick={(e) => handleNavClick(e, item.to, onNavigate)}
              className={({ isActive }) => {
                const active = isActive || isHabitDetailUnderApp;
                return `btn-press mx-1 h-12 rounded-full flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
                  active
                    ? 'text-[#5eb3f6] bg-[rgba(94,179,246,0.10)]'
                    : 'text-white/55 hover:text-white/85'
                }`;
              }}
            >
              {({ isActive }) => {
                const active = isActive || isHabitDetailUnderApp;
                return (
                  <>
                    <span
                      className={`nav-tab-icon inline-flex items-center justify-center ${
                        active ? 'is-active' : ''
                      }`}
                    >
                      <Icon
                        className="w-[18px] h-[18px]"
                        strokeWidth={active ? 2 : 1.75}
                        aria-hidden="true"
                      />
                    </span>
                    <span className="h-[2px] flex items-center justify-center" aria-hidden="true">
                      {active && <span className="nav-active-indicator" />}
                    </span>
                    <span className="truncate max-w-full px-1 leading-tight">
                      {item.label}
                    </span>
                  </>
                );
              }}
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}

/**
 * Barre de progression discrète (2px) sur mobile indiquant la position
 * dans le cycle des pages (/app → /stats → /settings).
 */
export function MobilePageProgress({
  progress,
  step,
  total = 3,
  ariaLabel,
}: {
  progress: number;
  step: number;
  total?: number;
  ariaLabel: string;
}) {
  const clampedPct = Math.max(0, Math.min(100, Math.round(progress * 100)));

  return (
    <div
      role="progressbar"
      aria-valuenow={step}
      aria-valuemin={1}
      aria-valuemax={total}
      aria-label={ariaLabel}
      className="min-[780px]:hidden flex h-[2px] w-full bg-white/[0.04] overflow-hidden"
    >
      <div
        className="h-full shrink-0 bg-[#5eb3f6]/80 motion-safe:transition-[width] motion-safe:duration-300 motion-safe:ease-out"
        style={{ width: `${clampedPct}%` }}
      />
    </div>
  );
}
