import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Download,
  Menu,
  PenLine,
  Printer,
  RefreshCw,
  Send,
} from 'lucide-react';
import type {
  DecisionAnalysis,
  DecisionTemplate,
  FrameworkView,
  ImpactLevel,
} from './types/decision';
import { DecisionSidebar } from './components/DecisionSidebar';
import { DecisionComposer } from './components/DecisionComposer';
import { DecisionVerdict } from './components/DecisionVerdict';
import { ProsConsView } from './components/ProsConsView';
import { ComparisonTableView } from './components/ComparisonTableView';
import { SwotMatrixView } from './components/SwotMatrixView';
import { AnalysisSkeleton } from './components/AnalysisSkeleton';
import { buildDecisionMarkdown } from './utils/exportMarkdown';

const STORAGE_KEY = 'tiebreaker_decisions_v1';

function loadSavedDecisions(): DecisionAnalysis[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [savedDecisions, setSavedDecisions] = useState<DecisionAnalysis[]>(loadSavedDecisions);
  const [activeAnalysis, setActiveAnalysis] = useState<DecisionAnalysis | null>(() => {
    const existing = loadSavedDecisions();
    return existing[0] ?? null;
  });

  const [showComposer, setShowComposer] = useState<boolean>(() => {
    const existing = loadSavedDecisions();
    return existing.length === 0;
  });

  const [activeView, setActiveView] = useState<FrameworkView>('pros-cons');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Composer form state
  const [prompt, setPrompt] = useState('');
  const [context, setContext] = useState('');
  const [options, setOptions] = useState<string[]>(['', '']);

  // Loading & error states
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isRefining, setIsRefining] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Refinement input
  const [refinementInput, setRefinementInput] = useState('');

  // Persist saved decisions
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedDecisions));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [savedDecisions]);

  const upsertSavedDecision = (updated: DecisionAnalysis) => {
    setActiveAnalysis(updated);
    setSavedDecisions((prev) => {
      const exists = prev.some((d) => d.id === updated.id);
      if (exists) {
        return prev.map((d) => (d.id === updated.id ? updated : d));
      }
      return [updated, ...prev];
    });
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (prompt.trim().length < 5 || isAnalyzing) return;

    setIsAnalyzing(true);
    setErrorMessage(null);
    setShowComposer(false);

    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: prompt.trim(),
          context: context.trim(),
          options: options.map((o) => o.trim()).filter(Boolean),
        }),
      });

      const data = (await res.json()) as { analysis?: DecisionAnalysis; error?: string };

      if (!res.ok || !data.analysis) {
        throw new Error(data.error || 'Could not complete decision analysis.');
      }

      upsertSavedDecision(data.analysis);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unexpected error analyzing decision.');
      setShowComposer(true);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleRefine = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeAnalysis || refinementInput.trim().length < 3 || isRefining) return;

    setIsRefining(true);
    setErrorMessage(null);

    try {
      const res = await fetch('/api/refine', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          refinement: refinementInput.trim(),
          previousAnalysis: activeAnalysis,
        }),
      });

      const data = (await res.json()) as { analysis?: DecisionAnalysis; error?: string };

      if (!res.ok || !data.analysis) {
        throw new Error(data.error || 'Could not refine decision analysis.');
      }

      upsertSavedDecision(data.analysis);
      setRefinementInput('');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unexpected error refining decision.');
    } finally {
      setIsRefining(false);
    }
  };

  const handleStartNewDecision = () => {
    setPrompt('');
    setContext('');
    setOptions(['', '']);
    setErrorMessage(null);
    setShowComposer(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleEditCurrentPrompt = () => {
    if (activeAnalysis) {
      setPrompt(activeAnalysis.prompt);
      setContext(activeAnalysis.context);
      setOptions(
        activeAnalysis.options.length >= 2
          ? activeAnalysis.options.map((o) => o.name)
          : ['', '']
      );
    }
    setErrorMessage(null);
    setShowComposer(true);
  };

  const handleSelectTemplate = (tpl: DecisionTemplate) => {
    setPrompt(tpl.prompt);
    setContext(tpl.context);
    setOptions(tpl.options.length >= 2 ? [...tpl.options] : ['', '']);
    setActiveView(tpl.recommendedView);
    setErrorMessage(null);
    setShowComposer(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectSaved = (decision: DecisionAnalysis) => {
    setActiveAnalysis(decision);
    setShowComposer(false);
    setErrorMessage(null);
  };

  const handleDeleteSaved = (id: string) => {
    setSavedDecisions((prev) => {
      const next = prev.filter((d) => d.id !== id);
      if (activeAnalysis?.id === id) {
        const replacement = next[0] ?? null;
        setActiveAnalysis(replacement);
        if (!replacement) setShowComposer(true);
      }
      return next;
    });
  };

  // Interactive mutations on active analysis
  const updateActive = (mutator: (prev: DecisionAnalysis) => DecisionAnalysis) => {
    if (!activeAnalysis) return;
    const next = mutator({
      ...activeAnalysis,
      updatedAt: new Date().toISOString(),
    });
    upsertSavedDecision(next);
  };

  const handleToggleStar = (optionId: string, kind: 'pros' | 'cons', itemId: string) => {
    updateActive((prev) => ({
      ...prev,
      prosAndCons: prev.prosAndCons.map((opt) =>
        opt.optionId !== optionId
          ? opt
          : {
              ...opt,
              [kind]: opt[kind].map((it) =>
                it.id === itemId ? { ...it, starred: !it.starred } : it
              ),
            }
      ),
    }));
  };

  const handleToggleDismiss = (optionId: string, kind: 'pros' | 'cons', itemId: string) => {
    updateActive((prev) => ({
      ...prev,
      prosAndCons: prev.prosAndCons.map((opt) =>
        opt.optionId !== optionId
          ? opt
          : {
              ...opt,
              [kind]: opt[kind].map((it) =>
                it.id === itemId ? { ...it, dismissed: !it.dismissed } : it
              ),
            }
      ),
    }));
  };

  const handleAddProCon = (
    optionId: string,
    kind: 'pros' | 'cons',
    text: string,
    detail: string,
    impact: ImpactLevel
  ) => {
    updateActive((prev) => ({
      ...prev,
      prosAndCons: prev.prosAndCons.map((opt) =>
        opt.optionId !== optionId
          ? opt
          : {
              ...opt,
              [kind]: [
                ...opt[kind],
                {
                  id: `custom_${Date.now()}`,
                  text,
                  detail,
                  impact,
                  userAdded: true,
                },
              ],
            }
      ),
    }));
  };

  const handleUpdateWeight = (criterionId: string, weight: number) => {
    updateActive((prev) => ({
      ...prev,
      comparison: {
        ...prev.comparison,
        criteria: prev.comparison.criteria.map((c) =>
          c.id === criterionId ? { ...c, weight } : c
        ),
      },
    }));
  };

  const handleUpdateCellScore = (criterionId: string, optionId: string, score: number) => {
    updateActive((prev) => ({
      ...prev,
      comparison: {
        ...prev.comparison,
        rows: prev.comparison.rows.map((r) =>
          r.criterionId !== criterionId
            ? r
            : {
                ...r,
                cells: r.cells.map((cell) =>
                  cell.optionId === optionId ? { ...cell, score } : cell
                ),
              }
        ),
      },
    }));
  };

  const handleAddCriterion = (name: string, description: string, weight: number) => {
    const newId = `crit_custom_${Date.now()}`;
    updateActive((prev) => ({
      ...prev,
      comparison: {
        criteria: [
          ...prev.comparison.criteria,
          { id: newId, name, description, weight },
        ],
        rows: [
          ...prev.comparison.rows,
          {
            criterionId: newId,
            cells: prev.options.map((o) => ({
              optionId: o.id,
              score: 5,
              summary: 'Custom criterion — adjust score with +/- controls.',
            })),
          },
        ],
      },
    }));
  };

  const handleAddSwotItem = (
    optionId: string,
    quadrant: 'strengths' | 'weaknesses' | 'opportunities' | 'threats',
    text: string
  ) => {
    updateActive((prev) => ({
      ...prev,
      swot: prev.swot.map((m) =>
        m.optionId !== optionId
          ? m
          : {
              ...m,
              [quadrant]: [...m[quadrant], text],
            }
      ),
    }));
  };

  const handleExportMarkdown = () => {
    if (!activeAnalysis) return;
    const md = buildDecisionMarkdown(activeAnalysis);
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const slug = activeAnalysis.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    link.download = `${slug || 'tiebreaker-analysis'}.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleNavClick = (target: 'studio' | FrameworkView) => {
    if (target === 'studio') {
      if (activeAnalysis) {
        handleEditCurrentPrompt();
      } else {
        setShowComposer(true);
      }
      return;
    }
    setActiveView(target);
    if (activeAnalysis) {
      setShowComposer(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Strict 3-zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-4 sm:px-6 h-[57px] flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={() => {
            if (activeAnalysis) {
              setShowComposer(false);
            } else {
              setShowComposer(true);
            }
          }}
          className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
        >
          The Tiebreaker
        </button>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
        >
          <button
            type="button"
            onClick={() => handleNavClick('studio')}
            className={`hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              showComposer ? 'text-slate-900 underline' : ''
            }`}
          >
            Decision Studio
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('pros-cons')}
            disabled={!activeAnalysis}
            className={`hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
              !showComposer && activeAnalysis && activeView === 'pros-cons'
                ? 'text-slate-900 underline'
                : ''
            }`}
          >
            Pros &amp; Cons
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('comparison')}
            disabled={!activeAnalysis}
            className={`hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
              !showComposer && activeAnalysis && activeView === 'comparison'
                ? 'text-slate-900 underline'
                : ''
            }`}
          >
            Comparison
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('swot')}
            disabled={!activeAnalysis}
            className={`hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
              !showComposer && activeAnalysis && activeView === 'swot'
                ? 'text-slate-900 underline'
                : ''
            }`}
          >
            SWOT Matrix
          </button>
        </nav>

        <div className="shrink-0">
          <button
            type="button"
            onClick={handleStartNewDecision}
            className="px-4 py-2 text-xs font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            New Decision
          </button>
        </div>
      </header>

      <div className="flex flex-1 min-w-0">
        <DecisionSidebar
          savedDecisions={savedDecisions}
          activeDecisionId={activeAnalysis?.id ?? null}
          onSelectDecision={handleSelectSaved}
          onDeleteDecision={handleDeleteSaved}
          onSelectTemplate={handleSelectTemplate}
          mobileOpen={mobileSidebarOpen}
          onCloseMobile={() => setMobileSidebarOpen(false)}
        />

        <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-10 py-6 lg:py-8">
          <div className="max-w-5xl mx-auto space-y-6">
            {/* Mobile drawer trigger */}
            <div className="flex items-center justify-between lg:hidden">
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(true)}
                className="inline-flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
              >
                <Menu className="w-4 h-4" />
                <span>Saved &amp; Starters ({savedDecisions.length})</span>
              </button>
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="bg-rose-50 border border-rose-200 rounded-xl p-4 flex items-start justify-between gap-4"
              >
                <div className="flex items-start gap-3">
                  <AlertTriangle className="w-4 h-4 text-rose-700 mt-0.5 shrink-0" />
                  <div>
                    <div className="text-sm font-semibold text-rose-900">
                      Analysis could not be completed
                    </div>
                    <p className="text-xs text-rose-800 mt-0.5 leading-relaxed">{errorMessage}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setErrorMessage(null)}
                  className="text-xs font-medium text-rose-800 hover:underline shrink-0 cursor-pointer"
                >
                  Dismiss
                </button>
              </div>
            )}

            {showComposer && !isAnalyzing && (
              <DecisionComposer
                prompt={prompt}
                context={context}
                options={options}
                preferredView={activeView}
                isSubmitting={isAnalyzing}
                hasExistingAnalysis={Boolean(activeAnalysis)}
                onPromptChange={setPrompt}
                onContextChange={setContext}
                onOptionsChange={setOptions}
                onPreferredViewChange={setActiveView}
                onSubmit={handleAnalyze}
                onCancelEdit={() => setShowComposer(false)}
              />
            )}

            {isAnalyzing && <AnalysisSkeleton />}

            {!showComposer && !isAnalyzing && activeAnalysis && (
              <div className="space-y-6">
                {/* Decision Header */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 font-mono tabular-nums mb-1.5">
                      <span>{activeAnalysis.options.length} options</span>
                      <span aria-hidden="true">·</span>
                      <span>{activeAnalysis.comparison.criteria.length} weighted criteria</span>
                      {activeAnalysis.refinements.length > 0 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>
                            {activeAnalysis.refinements.length}{' '}
                            {activeAnalysis.refinements.length === 1 ? 'refinement' : 'refinements'}
                          </span>
                        </>
                      )}
                    </div>
                    <h1 className="font-display text-2xl md:text-3xl font-semibold text-slate-900 tracking-tight text-balance">
                      {activeAnalysis.title}
                    </h1>
                    <p className="mt-1.5 text-sm text-slate-600 max-w-3xl leading-relaxed">
                      {activeAnalysis.prompt}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 no-print">
                    <button
                      type="button"
                      onClick={handleEditCurrentPrompt}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <PenLine className="w-3.5 h-3.5" />
                      <span>Edit Prompt</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleExportMarkdown}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Export</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>Print</span>
                    </button>
                  </div>
                </div>

                {/* Tiebreaker Verdict + Standings */}
                <DecisionVerdict
                  analysis={activeAnalysis}
                  onJumpToComparison={() => setActiveView('comparison')}
                />

                {/* Framework Segmented Switcher */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1 border-b border-slate-200 pb-4">
                  <div
                    role="tablist"
                    aria-label="Decision analysis frameworks"
                    className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg self-start"
                  >
                    {(
                      [
                        { id: 'pros-cons', label: 'Pros & Cons' },
                        { id: 'comparison', label: 'Comparison Table' },
                        { id: 'swot', label: 'SWOT Analysis' },
                      ] as const
                    ).map((tab) => (
                      <button
                        key={tab.id}
                        role="tab"
                        aria-selected={activeView === tab.id}
                        type="button"
                        onClick={() => setActiveView(tab.id)}
                        className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          activeView === tab.id
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  <div className="text-xs text-slate-500">
                    All edits and weights save automatically
                  </div>
                </div>

                {/* Active Framework Panel */}
                <div>
                  {activeView === 'pros-cons' && (
                    <ProsConsView
                      items={activeAnalysis.prosAndCons}
                      onToggleStar={handleToggleStar}
                      onToggleDismiss={handleToggleDismiss}
                      onAddItem={handleAddProCon}
                    />
                  )}

                  {activeView === 'comparison' && (
                    <ComparisonTableView
                      analysis={activeAnalysis}
                      onUpdateWeight={handleUpdateWeight}
                      onUpdateCellScore={handleUpdateCellScore}
                      onAddCriterion={handleAddCriterion}
                    />
                  )}

                  {activeView === 'swot' && (
                    <SwotMatrixView
                      matrices={activeAnalysis.swot}
                      onAddSwotItem={handleAddSwotItem}
                    />
                  )}
                </div>

                {/* What-If / Constraint Refinement Bar */}
                <section
                  aria-label="Refine decision analysis"
                  className="bg-white border border-slate-200 rounded-xl p-5 no-print"
                >
                  <form onSubmit={handleRefine} className="flex flex-col sm:flex-row gap-3">
                    <div className="flex-1">
                      <label htmlFor="refine-input" className="sr-only">
                        Add a constraint or what-if scenario to refine this analysis
                      </label>
                      <input
                        id="refine-input"
                        type="text"
                        value={refinementInput}
                        onChange={(e) => setRefinementInput(e.target.value)}
                        placeholder="Test a constraint or what-if (e.g., 'What if Option B includes 15% remote flexibility?' or 'Prioritize 12-month cash flow')"
                        className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={isRefining || refinementInput.trim().length < 3}
                      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      {isRefining ? (
                        <>
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          <span>Updating...</span>
                        </>
                      ) : (
                        <>
                          <Send className="w-3.5 h-3.5" />
                          <span>Refine Analysis</span>
                        </>
                      )}
                    </button>
                  </form>
                </section>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
