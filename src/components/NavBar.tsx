import { NavLink } from 'react-router-dom';
import { BarChart3, CheckCircle2, Settings } from 'lucide-react';
import type { AppExtraCopy } from '../i18nApp';

interface NavBarProps {
  extra: AppExtraCopy;
}

function getNavItems(extra: AppExtraCopy) {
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

/**
 * Navigation desktop (>= 780px) : barre horizontale sticky sous le header.
 */
export function DesktopNavBar({ extra }: NavBarProps) {
  const items = getNavItems(extra);

  return (
    <nav
      aria-label={extra.navAria}
      className="hidden min-[780px]:block sticky top-16 z-30 border-b border-white/[0.06] bg-[#060d16]/90 backdrop-blur-md shrink-0"
    >
      <div className="max-w-[960px] mx-auto px-5 h-12 flex items-center gap-1.5">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/app'}
              className={({ isActive }) =>
                `btn-press h-8 px-3.5 rounded-[9px] inline-flex items-center gap-2 text-[13px] font-medium whitespace-nowrap transition-colors ${
                  isActive
                    ? 'text-[#5eb3f6] bg-[rgba(94,179,246,0.1)] border border-[#5eb3f6]/20'
                    : 'text-white/55 border border-transparent hover:text-white/85 hover:bg-white/[0.04]'
                }`
              }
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
 * Navigation mobile (< 780px) : élément flex-shrink-0 en bas du shell 100dvh.
 * Aucun position: fixed ni transform ni createPortal requis — toujours visible
 * dès la première frame après connexion, y compris sur iOS Safari et en iframe.
 * Miroir RTL automatique (grid sous <html dir="rtl">).
 */
export function MobileNavBar({ extra }: NavBarProps) {
  const items = getNavItems(extra);

  return (
    <nav
      aria-label={extra.navAria}
      className="min-[780px]:hidden shrink-0 w-full z-30 border-t border-white/[0.08] bg-[#060d16] pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-3 h-16 px-2 max-w-[480px] mx-auto items-center">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/app'}
              className={({ isActive }) =>
                `mx-1 h-11 rounded-[10px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
                  isActive
                    ? 'text-[#5eb3f6] bg-[rgba(94,179,246,0.1)]'
                    : 'text-white/55 hover:text-white/85'
                }`
              }
            >
              <Icon className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
              <span className="truncate max-w-full px-1">{item.label}</span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
