import { useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import {
  Award,
  Bell,
  ChevronDown,
  Database,
  FileText,
  HelpCircle,
  Info,
  Scale,
  Shield,
  Sparkles,
} from 'lucide-react';

export type AccordionIconName =
  | 'file-text'
  | 'shield'
  | 'scale'
  | 'help-circle'
  | 'sparkles'
  | 'trophy'
  | 'info'
  | 'bell'
  | 'database';

export interface AccordionItem {
  id: string;
  title: string;
  icon?: AccordionIconName;
  content: ReactNode;
  badge?: ReactNode;
}

interface AnimatedAccordionProps {
  /** Liste des éléments affichés dans l'accordéon. */
  items: AccordionItem[];
  /** En mode exclusif, un seul item peut être ouvert à la fois. */
  exclusive?: boolean;
  /** ID initial ouvert (string, tableau d'IDs, ou null pour tous fermés). */
  defaultOpen?: string | string[] | null;
  /** Classes CSS additionnelles sur le conteneur. */
  className?: string;
}

function renderAccordionIcon(icon?: AccordionIconName) {
  const cls = 'w-4 h-4 text-[#5eb3f6] shrink-0';
  switch (icon) {
    case 'file-text':
      return <FileText className={cls} strokeWidth={1.5} aria-hidden="true" />;
    case 'shield':
      return <Shield className={cls} strokeWidth={1.5} aria-hidden="true" />;
    case 'scale':
      return <Scale className={cls} strokeWidth={1.5} aria-hidden="true" />;
    case 'help-circle':
      return (
        <HelpCircle className={cls} strokeWidth={1.5} aria-hidden="true" />
      );
    case 'sparkles':
      return <Sparkles className={cls} strokeWidth={1.5} aria-hidden="true" />;
    case 'trophy':
      return <Award className={cls} strokeWidth={1.5} aria-hidden="true" />;
    case 'info':
      return <Info className={cls} strokeWidth={1.5} aria-hidden="true" />;
    case 'bell':
      return <Bell className={cls} strokeWidth={1.5} aria-hidden="true" />;
    case 'database':
      return <Database className={cls} strokeWidth={1.5} aria-hidden="true" />;
    default:
      return null;
  }
}

function computeInitialOpen(
  defaultOpen: string | string[] | null | undefined,
): string[] {
  if (!defaultOpen) return [];
  if (Array.isArray(defaultOpen)) return defaultOpen;
  return [defaultOpen];
}

/**
 * Composant accordéon réutilisable utilisant l'astuce CSS grid-template-rows
 * (0fr -> 1fr) pour une animation de hauteur fluide, avec support clavier
 * complet (Entrée, Espace, Flèches haut/bas) et attributs ARIA.
 */
export function AnimatedAccordion({
  items,
  exclusive = true,
  defaultOpen = null,
  className = '',
}: AnimatedAccordionProps) {
  const [openIds, setOpenIds] = useState<string[]>(() =>
    computeInitialOpen(defaultOpen),
  );
  const triggerRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const toggleItem = (id: string) => {
    setOpenIds((prev) => {
      const isOpen = prev.includes(id);
      if (isOpen) {
        return prev.filter((item) => item !== id);
      }
      return exclusive ? [id] : [...prev, id];
    });
  };

  const handleKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      const next = (index + 1) % items.length;
      triggerRefs.current[next]?.focus();
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      const prev = (index - 1 + items.length) % items.length;
      triggerRefs.current[prev]?.focus();
    } else if (event.key === 'Home') {
      event.preventDefault();
      triggerRefs.current[0]?.focus();
    } else if (event.key === 'End') {
      event.preventDefault();
      triggerRefs.current[items.length - 1]?.focus();
    }
  };

  return (
    <div
      className={`rounded-[14px] border border-white/[0.06] bg-[#0d1a2b] divide-y divide-white/[0.06] overflow-hidden ${className}`}
    >
      {items.map((item, idx) => {
        const isOpen = openIds.includes(item.id);
        const panelId = `accordion-panel-${item.id}`;
        const triggerId = `accordion-trigger-${item.id}`;

        return (
          <div key={item.id}>
            <button
              ref={(el) => {
                triggerRefs.current[idx] = el;
              }}
              id={triggerId}
              type="button"
              role="button"
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => toggleItem(item.id)}
              onKeyDown={(e) => handleKeyDown(e, idx)}
              className="accordion-trigger w-full flex items-center justify-between gap-3 px-4 py-3.5 text-start"
            >
              <span className="flex items-center gap-2.5 min-w-0">
                {renderAccordionIcon(item.icon)}
                <span className="text-[13px] font-semibold text-[#f8fafc] truncate">
                  {item.title}
                </span>
              </span>
              <span className="flex items-center gap-2 shrink-0">
                {item.badge}
                <ChevronDown
                  className={`accordion-chevron w-4 h-4 text-white/45 ${
                    isOpen ? 'open text-[#5eb3f6]' : ''
                  }`}
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </span>
            </button>

            <div
              id={panelId}
              role="region"
              aria-labelledby={triggerId}
              className={`accordion-content ${isOpen ? 'open' : ''}`}
            >
              <div className="accordion-inner">
                <div className="px-4 pb-4 pt-1 text-[13px] text-white/65 leading-relaxed">
                  {item.content}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
