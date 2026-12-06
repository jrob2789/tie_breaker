import { useState } from 'react';
import { BookOpen, FolderOpen, Search, Trash2, X } from 'lucide-react';
import type { DecisionAnalysis, DecisionTemplate } from '../types/decision';
import { DECISION_TEMPLATES } from '../data/templates';

interface DecisionSidebarProps {
  savedDecisions: DecisionAnalysis[];
  activeDecisionId: string | null;
  onSelectDecision: (decision: DecisionAnalysis) => void;
  onDeleteDecision: (id: string) => void;
  onSelectTemplate: (template: DecisionTemplate) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

function formatShortDate(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  } catch {
    return 'Recent';
  }
}

export function DecisionSidebar({
  savedDecisions,
  activeDecisionId,
  onSelectDecision,
  onDeleteDecision,
  onSelectTemplate,
  mobileOpen,
  onCloseMobile,
}: DecisionSidebarProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredDecisions = savedDecisions.filter((d) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      d.title.toLowerCase().includes(q) ||
      d.prompt.toLowerCase().includes(q) ||
      d.options.some((o) => o.name.toLowerCase().includes(q))
    );
  });

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200">
      <div className="p-4 border-b border-slate-200 flex items-center justify-between lg:hidden">
        <span className="font-display text-sm font-semibold text-slate-900">
          Saved &amp; Templates
        </span>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close sidebar"
          className="p-2 text-slate-500 hover:text-slate-900 rounded-md cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="p-4 border-b border-slate-200">
        <label htmlFor="decision-search" className="sr-only">
          Search saved decisions
        </label>
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            id="decision-search"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter saved decisions..."
            className="w-full pl-8 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {/* Saved Decisions */}
        <section>
          <div className="flex items-center justify-between mb-2.5">
            <h2 className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
              <FolderOpen className="w-3.5 h-3.5 text-slate-500" />
              <span>Saved Decisions</span>
            </h2>
            <span className="text-xs font-mono tabular-nums text-slate-400">
              {savedDecisions.length}
            </span>
          </div>

          {filteredDecisions.length === 0 ? (
            <p className="text-xs text-slate-500 leading-relaxed py-2">
              {savedDecisions.length === 0
                ? 'Analyzed decisions are automatically stored here in your browser.'
                : 'No saved decisions match your search.'}
            </p>
          ) : (
            <ul className="space-y-1">
              {filteredDecisions.map((decision) => {
                const isActive = decision.id === activeDecisionId;
                return (
                  <li key={decision.id} className="group relative">
                    <button
                      type="button"
                      onClick={() => {
                        onSelectDecision(decision);
                        onCloseMobile();
                      }}
                      className={`w-full text-left px-3 py-2.5 pr-8 rounded-lg transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-blue-50/80 text-slate-900'
                          : 'text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <div
                        className={`text-xs leading-snug line-clamp-2 ${
                          isActive ? 'font-semibold text-blue-900' : 'font-medium text-slate-800'
                        }`}
                      >
                        {decision.title}
                      </div>
                      <div className="mt-1 flex items-center gap-1.5 text-[11px] text-slate-500 font-mono tabular-nums">
                        <span>{decision.options.length} options</span>
                        <span aria-hidden="true">·</span>
                        <span>{formatShortDate(decision.updatedAt)}</span>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteDecision(decision.id);
                      }}
                      title="Remove saved decision"
                      aria-label={`Delete ${decision.title}`}
                      className="absolute right-1.5 top-2.5 p-1.5 rounded-md text-slate-400 opacity-0 group-hover:opacity-100 focus:opacity-100 hover:text-rose-600 hover:bg-rose-50 transition-opacity cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Starter Templates */}
        <section className="pt-4 border-t border-slate-200">
          <h2 className="text-xs font-semibold text-slate-700 flex items-center gap-1.5 mb-2.5">
            <BookOpen className="w-3.5 h-3.5 text-slate-500" />
            <span>Decision Starters</span>
          </h2>

          <ul className="space-y-1.5">
            {DECISION_TEMPLATES.map((tpl) => (
              <li key={tpl.id}>
                <button
                  type="button"
                  onClick={() => {
                    onSelectTemplate(tpl);
                    onCloseMobile();
                  }}
                  className="w-full text-left px-3 py-2.5 rounded-lg border border-slate-200/80 bg-slate-50/50 hover:bg-white hover:border-slate-300 transition-colors cursor-pointer"
                >
                  <div className="text-[11px] font-medium text-slate-500 mb-0.5">
                    {tpl.category}
                  </div>
                  <div className="text-xs font-medium text-slate-800 leading-snug">
                    {tpl.title}
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="hidden lg:block w-[264px] shrink-0 h-[calc(100vh-57px)] sticky top-[57px]">
        {sidebarContent}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/35"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative w-72 max-w-[85vw] h-full z-10 shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
