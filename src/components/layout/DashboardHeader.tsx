interface DashboardHeaderProps {
  onReset: () => void;
}

function DashboardHeader({ onReset }: DashboardHeaderProps) {
  return (
    <header className="border-b border-slate-200 bg-white px-5 py-4 sm:px-8">
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
            Moore Light
          </p>

          <h1 className="mt-1 text-xl font-bold text-slate-900">
            Simulation Dashboard
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Adaptive Streetlight Control Simulator
          </p>
        </div>

        <button
          type="button"
          onClick={onReset}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
        >
          Reset Simulation
        </button>
      </div>
    </header>
  );
}

export default DashboardHeader;