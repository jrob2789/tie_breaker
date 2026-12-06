import { ArrowRight, Plus, Scale, Trash2 } from 'lucide-react';
import type { FrameworkView } from '../types/decision';

interface DecisionComposerProps {
  prompt: string;
  context: string;
  options: string[];
  preferredView: FrameworkView;
  isSubmitting: boolean;
  hasExistingAnalysis: boolean;
  onPromptChange: (val: string) => void;
  onContextChange: (val: string) => void;
  onOptionsChange: (vals: string[]) => void;
  onPreferredViewChange: (view: FrameworkView) => void;
  onSubmit: (e: React.FormEvent) => void;
  onCancelEdit?: () => void;
}

export function DecisionComposer({
  prompt,
  context,
  options,
  preferredView,
  isSubmitting,
  hasExistingAnalysis,
  onPromptChange,
  onContextChange,
  onOptionsChange,
  onPreferredViewChange,
  onSubmit,
  onCancelEdit,
}: DecisionComposerProps) {
  const handleOptionEdit = (idx: number, value: string) => {
    const next = [...options];
    next[idx] = value;
    onOptionsChange(next);
  };

  const handleAddOption = () => {
    if (options.length >= 5) return;
    onOptionsChange([...options, '']);
  };

  const handleRemoveOption = (idx: number) => {
    if (options.length <= 2) return;
    onOptionsChange(options.filter((_, i) => i !== idx));
  };

  return (
    <section
      aria-label="Decision Input"
      className="bg-white border border-slate-200 rounded-xl p-6 md:p-8"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500 mb-1.5">
            <Scale className="w-3.5 h-3.5 text-blue-600" />
            <span>Structured Decision Analysis</span>
          </div>
          <h1 className="font-display text-2xl md:text-3xl font-semibold text-slate-900 tracking-tight text-balance">
            Break down any tough decision
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 max-w-2xl leading-relaxed">
            Describe what you are weighing. The Tiebreaker generates a complete Pros &amp; Cons
            list, a weighted Comparison Table, and a SWOT Matrix so you can compare trade-offs side
            by side.
          </p>
        </div>

        {hasExistingAnalysis && onCancelEdit && (
          <button
            type="button"
            onClick={onCancelEdit}
            className="text-xs font-medium text-slate-600 hover:text-slate-900 px-3 py-2 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer whitespace-nowrap"
          >
            Back to Results
          </button>
        )}
      </div>

      <form onSubmit={onSubmit} className="mt-6 space-y-6">
        <div>
          <label htmlFor="decision-prompt" className="block text-sm font-semibold text-slate-900 mb-2">
            What decision do you need to make?
          </label>
          <textarea
            id="decision-prompt"
            rows={3}
            value={prompt}
            onChange={(e) => onPromptChange(e.target.value)}
            placeholder="e.g., Should I accept the senior product role in Austin with 20% higher pay, or stay remote in Chicago close to family?"
            className="w-full px-4 py-3 text-sm bg-slate-50/70 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-colors"
            required
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-3">
            <div className="flex items-center justify-between">
              <label className="block text-sm font-semibold text-slate-900">
                Options to compare{' '}
                <span className="font-normal text-slate-500 text-xs">(optional — leave blank to auto-detect)</span>
              </label>
              {options.length < 5 && (
                <button
                  type="button"
                  onClick={handleAddOption}
                  className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700 cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add option</span>
                </button>
              )}
            </div>

            <div className="space-y-2.5">
              {options.map((opt, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <span className="w-6 text-xs font-mono tabular-nums text-slate-400 shrink-0">
                    0{idx + 1}
                  </span>
                  <input
                    type="text"
                    value={opt}
                    onChange={(e) => handleOptionEdit(idx, e.target.value)}
                    placeholder={
                      idx === 0
                        ? 'Option A (e.g., Accept the new offer)'
                        : idx === 1
                        ? 'Option B (e.g., Stay in current role)'
                        : `Option ${idx + 1}`
                    }
                    className="flex-1 px-3.5 py-2 text-sm bg-slate-50/70 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                  />
                  {options.length > 2 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveOption(idx)}
                      aria-label={`Remove option ${idx + 1}`}
                      className="p-2 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-3">
            <label
              htmlFor="decision-context"
              className="block text-sm font-semibold text-slate-900"
            >
              Priorities &amp; constraints{' '}
              <span className="font-normal text-slate-500 text-xs">(optional)</span>
            </label>
            <textarea
              id="decision-context"
              rows={4}
              value={context}
              onChange={(e) => onContextChange(e.target.value)}
              placeholder="What matters most? Mention budget limits, timeline, risk tolerance, or non-negotiables..."
              className="w-full px-3.5 py-2.5 text-sm bg-slate-50/70 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            />
          </div>
        </div>

        <div className="pt-5 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-medium text-slate-600">Open first in:</span>
            <div
              role="group"
              aria-label="Initial framework view"
              className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg"
            >
              {(
                [
                  { id: 'pros-cons', label: 'Pros & Cons' },
                  { id: 'comparison', label: 'Comparison Table' },
                  { id: 'swot', label: 'SWOT Matrix' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onPreferredViewChange(tab.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    preferredView === tab.id
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting || prompt.trim().length < 5}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>{isSubmitting ? 'Analyzing Decision...' : 'Analyze Decision'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </form>
    </section>
  );
}
