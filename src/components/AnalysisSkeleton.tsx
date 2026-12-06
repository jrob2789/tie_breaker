export function AnalysisSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Generating decision frameworks">
      <div className="bg-white border border-slate-200 rounded-xl p-6 md:p-7">
        <div className="flex flex-col lg:flex-row gap-6 justify-between">
          <div className="flex-1 space-y-3">
            <div className="h-3.5 w-36 bg-slate-200 rounded animate-pulse" />
            <div className="h-7 w-3/4 bg-slate-200 rounded animate-pulse" />
            <div className="h-4 w-full bg-slate-100 rounded animate-pulse" />
            <div className="h-4 w-5/6 bg-slate-100 rounded animate-pulse" />
          </div>
          <div className="lg:w-80 space-y-3 pt-2 lg:border-l lg:border-slate-200 lg:pl-6">
            <div className="h-3.5 w-32 bg-slate-200 rounded animate-pulse" />
            <div className="h-5 w-full bg-slate-100 rounded animate-pulse" />
            <div className="h-5 w-full bg-slate-100 rounded animate-pulse" />
            <div className="h-5 w-full bg-slate-100 rounded animate-pulse" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {[0, 1].map((idx) => (
          <div key={idx} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="h-6 w-48 bg-slate-200 rounded animate-pulse" />
            <div className="h-4 w-full bg-slate-100 rounded animate-pulse" />
            <div className="pt-4 border-t border-slate-100 space-y-3">
              <div className="h-4 w-5/6 bg-slate-100 rounded animate-pulse" />
              <div className="h-4 w-4/5 bg-slate-100 rounded animate-pulse" />
              <div className="h-4 w-3/4 bg-slate-100 rounded animate-pulse" />
            </div>
            <div className="pt-4 border-t border-slate-100 space-y-3">
              <div className="h-4 w-5/6 bg-slate-100 rounded animate-pulse" />
              <div className="h-4 w-2/3 bg-slate-100 rounded animate-pulse" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
