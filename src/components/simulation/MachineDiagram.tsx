
import type { MachineGraph } from '../../backend/types';

interface MachineDiagramProps<
  S extends string,
  I extends string,
  O extends string,
> {
  graph: MachineGraph<S, I, O>;
}

function MachineDiagram<
  S extends string,
  I extends string,
  O extends string,
>({ graph }: MachineDiagramProps<S, I, O>) {
  return (
    <div className="space-y-5">
      {/* MACHINE STATUS */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm text-slate-500">Current State</p>
          <p className="mt-1 text-lg font-bold text-slate-900">
            {graph.activeState}
          </p>
        </div>

        <div className="rounded-lg bg-emerald-50 px-4 py-2">
          <p className="text-xs text-emerald-600">Current Output</p>
          <p className="mt-1 text-sm font-bold text-emerald-700">
            {graph.activeOutput}
          </p>
        </div>
      </div>

      {/* STATE NODES */}
      <div>
        <p className="mb-3 text-sm font-semibold text-slate-700">
          States
        </p>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {graph.nodes.map((node) => (
            <div
              key={node.id}
              className={`relative rounded-xl border-2 p-4 transition ${
                node.isActive
                  ? 'border-amber-400 bg-amber-50 shadow-sm'
                  : 'border-slate-200 bg-slate-50'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-semibold text-slate-800">
                  {node.label}
                </p>

                <div className="flex gap-1">
                  {node.isInitial && (
                    <span className="rounded-full bg-blue-100 px-2 py-1 text-[10px] font-bold text-blue-700">
                      INITIAL
                    </span>
                  )}

                  {node.isActive && (
                    <span className="rounded-full bg-amber-200 px-2 py-1 text-[10px] font-bold text-amber-800">
                      ACTIVE
                    </span>
                  )}
                </div>
              </div>

              <div className="mt-3 border-t border-slate-200 pt-2">
                <p className="text-xs text-slate-500">Output λ(q)</p>
                <p className="mt-1 text-sm font-bold text-slate-700">
                  {node.output}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* TRANSITIONS */}
      <div>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-semibold text-slate-700">
            Transition Function δ
          </p>

          <span className="text-xs text-slate-400">
            {graph.edges.length} transition paths
          </span>
        </div>

        <div className="overflow-x-auto rounded-lg border border-slate-200">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3 font-semibold">From State</th>
                <th className="px-4 py-3 font-semibold">Input</th>
                <th className="px-4 py-3 font-semibold">To State</th>
              </tr>
            </thead>

            <tbody>
              {graph.edges.map((edge) => (
                <tr
                  key={edge.id}
                  className={`border-t border-slate-100 ${
                    edge.isActive ? 'bg-amber-50' : 'bg-white'
                  }`}
                >
                  <td className="whitespace-nowrap px-4 py-3 font-medium text-slate-700">
                    {edge.from}
                  </td>

                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {edge.inputs.map((input) => (
                        <span
                          key={input}
                          className={`rounded-md px-2 py-1 text-xs font-medium ${
                            edge.isActive && input === graph.lastTransition?.input
                              ? 'bg-amber-200 text-amber-900'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {input}
                        </span>
                      ))}
                    </div>
                  </td>

                  <td className="whitespace-nowrap px-4 py-3 font-medium text-slate-700">
                    <span className="mr-2 text-slate-400">→</span>
                    {edge.to}
                    {edge.isSelfLoop && (
                      <span className="ml-2 text-xs text-slate-400">
                        (self-loop)
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {graph.lastTransition && (
          <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50 p-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-amber-700">
              Most Recent Transition
            </p>
            <p className="mt-1 text-sm text-amber-900">
              {graph.lastTransition.from}
              {' — '}
              <span className="font-semibold">
                {graph.lastTransition.input}
              </span>
              {' → '}
              {graph.lastTransition.to}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default MachineDiagram;