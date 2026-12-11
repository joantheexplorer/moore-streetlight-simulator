import { useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { FiArrowRight } from 'react-icons/fi';

import {
  Background,
  BackgroundVariant,
  BaseEdge,
  Controls,
  EdgeLabelRenderer,
  getSmoothStepPath,
  Handle,
  MarkerType,
  Position,
  ReactFlow,
  useReactFlow,
  type Edge,
  type EdgeProps,
  type Node,
  type NodeProps,
} from '@xyflow/react';

import {
  type AnyOutput,
  type MachineGraph,
} from '../../backend/types';

import MachineOutputDisplay from './MachineOutputDisplay';

interface MachineStateData extends Record<string, unknown> {
  label: string;
  output: AnyOutput;
  isInitial: boolean;
  isActive: boolean;
}

interface MachineEdgeData extends Record<string, unknown> {
  label: string;
  active: boolean;
  offsetX: number;
  offsetY: number;
}

type MachineFlowNode = Node<MachineStateData, 'machineState'>;
type MachineFlowEdge = Edge<MachineEdgeData, 'machineTransition'>;

function useIsLightTheme(): boolean {
  const [isLight, setIsLight] = useState<boolean>(() => {
    if (typeof document === 'undefined') return false;
    return document.documentElement.getAttribute('data-theme') === 'light';
  });

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    const syncTheme = () => {
      setIsLight(root.getAttribute('data-theme') === 'light');
    };

    syncTheme();

    const observer = new MutationObserver(syncTheme);
    observer.observe(root, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });

    return () => observer.disconnect();
  }, []);

  return isLight;
}

function MachineStateNode({ data }: NodeProps<MachineFlowNode>) {
  const nodeStyle = data.isActive
    ? {
        backgroundColor: 'var(--color-primary)',
        borderColor: 'var(--color-primary)',
        color: 'var(--color-text-inverse)',
        boxShadow:
          '0 0 12px rgba(248, 208, 72, 0.55), 0 0 35px rgba(248, 208, 72, 0.25)',
      }
    : {
        backgroundColor: 'var(--color-surface-elevated)',
        borderColor: 'var(--color-border)',
        color: 'var(--color-text)',
        boxShadow: '0 4px 16px rgba(0, 0, 0, 0.25)',
      };

  return (
    <div
      className="relative min-w-[144px] rounded-full border-[2.5px] px-4 py-2.5 text-center transition-all duration-300"
      style={nodeStyle}
    >
      {/* CONNECTION HANDLES */}
      <Handle
        id="target-top"
        type="target"
        position={Position.Top}
        className="!h-2 !w-2 !border-0 !opacity-0"
      />

      <Handle
        id="source-top"
        type="source"
        position={Position.Top}
        className="!h-2 !w-2 !border-0 !opacity-0"
      />

      <Handle
        id="target-right"
        type="target"
        position={Position.Right}
        className="!h-2 !w-2 !border-0 !opacity-0"
      />

      <Handle
        id="source-right"
        type="source"
        position={Position.Right}
        className="!h-2 !w-2 !border-0 !opacity-0"
      />

      <Handle
        id="target-bottom"
        type="target"
        position={Position.Bottom}
        className="!h-2 !w-2 !border-0 !opacity-0"
      />

      <Handle
        id="source-bottom"
        type="source"
        position={Position.Bottom}
        className="!h-2 !w-2 !border-0 !opacity-0"
      />

      <Handle
        id="target-left"
        type="target"
        position={Position.Left}
        className="!h-2 !w-2 !border-0 !opacity-0"
      />

      <Handle
        id="source-left"
        type="source"
        position={Position.Left}
        className="!h-2 !w-2 !border-0 !opacity-0"
      />

      {/* INITIAL STATE */}
      {data.isInitial && (
        <span
          className="mb-1 block text-[9px] font-bold tracking-widest"
          style={{
            color: data.isActive
              ? 'var(--color-text-inverse)'
              : 'var(--color-primary)',
          }}
        >
          INITIAL STATE
        </span>
      )}

      {/* STATE NAME */}
      <p
        className="text-sm font-bold"
        style={{
          color: data.isActive
            ? 'var(--color-text-inverse)'
            : 'var(--color-text)',
        }}
      >
        {data.label}
      </p>

      {/* MOORE OUTPUT */}
      <div
        className="mt-2 border-t pt-2"
        style={{
          borderColor: data.isActive
            ? 'rgba(0, 0, 0, 0.2)'
            : 'var(--color-border)',
        }}
      >
        <p
          className="text-[9px] font-semibold uppercase tracking-wider"
          style={{
            color: data.isActive
              ? 'rgba(0, 0, 0, 0.55)'
              : 'var(--color-text-muted)',
          }}
        >
          Moore Output
        </p>

        <p
          className="mt-0.5 text-xs font-bold"
          style={{
            color: data.isActive
              ? 'var(--color-text-inverse)'
              : 'var(--color-primary)',
          }}
        >
          <MachineOutputDisplay
            output={data.output}
            compact
          />
        </p>
      </div>
    </div>
  );
}

function MachineTransitionEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  style,
  markerEnd,
  data,
}: EdgeProps<MachineFlowEdge>) {
  const [edgePath, labelX, labelY] = getSmoothStepPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
    borderRadius: 12,
  });

  const active = Boolean(data?.active);
  const offsetX = data?.offsetX ?? 0;
  const offsetY = data?.offsetY ?? 0;

  return (
    <>
      <BaseEdge
        id={id}
        path={edgePath}
        style={style}
        markerEnd={markerEnd}
      />

      {data?.label && (
        <EdgeLabelRenderer>
          <div
            style={{
              position: 'absolute',
              transform: `translate(-50%, -50%) translate(${labelX + offsetX}px, ${labelY + offsetY}px)`,
              backgroundColor: active
                ? 'var(--color-primary)'
                : 'var(--color-surface-elevated)',
              color: active
                ? 'var(--color-text-inverse)'
                : 'var(--color-text-secondary)',
              borderColor: active
                ? 'var(--color-primary)'
                : 'var(--color-border)',
              fontWeight: active ? 700 : 500,
              zIndex: active ? 20 : 10,
            }}
            className="pointer-events-none max-w-[220px] rounded border px-1.5 py-0.5 text-center text-[10px] leading-tight shadow-xs"
          >
            {data.label}
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  );
}

const nodeTypes = {
  machineState: MachineStateNode,
};

const edgeTypes = {
  machineTransition: MachineTransitionEdge,
};

function DiagramAutoFit({
  graphKey,
  containerRef,
}: {
  graphKey: string;
  containerRef: RefObject<HTMLDivElement | null>;
}) {
  const { fitView } = useReactFlow();

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      void fitView({ padding: 0.16, duration: 180 });
    });
    return () => window.cancelAnimationFrame(raf);
  }, [graphKey, fitView]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const observer = new ResizeObserver(() => {
      void fitView({ padding: 0.16 });
    });
    observer.observe(el);

    return () => observer.disconnect();
  }, [containerRef, fitView]);

  return null;
}

interface MachineDiagramProps<
  S extends string,
  I extends string,
  O extends AnyOutput,
> {
  graph: MachineGraph<S, I, O>;
}

function MachineDiagram<
  S extends string,
  I extends string,
  O extends AnyOutput,
>({ graph }: MachineDiagramProps<S, I, O>) {
  const isLight = useIsLightTheme();
  const dotColor = isLight ? '#D4CBAA' : '#403818';
  const flowContainerRef = useRef<HTMLDivElement | null>(null);

  const { nodes, edges } = useMemo(() => {
    const count = graph.nodes.length;

    const centerX = 320;
    const centerY = 195;

    const radiusX = count === 2 ? 175 : count === 3 ? 195 : 235;
    const radiusY = count === 2 ? 0 : count === 3 ? 125 : 148;

    const positions = new Map<string, { x: number; y: number }>();

    graph.nodes.forEach((node, index) => {
      let x: number;
      let y: number;

      if (count === 1) {
        x = centerX;
        y = centerY;
      } else if (count === 2) {
        x = 95 + index * 340;
        y = centerY;
      } else {
        const angle = -Math.PI / 2 + (2 * Math.PI * index) / count;

        x = centerX + radiusX * Math.cos(angle) - 72;
        y = centerY + radiusY * Math.sin(angle) - 38;
      }

      positions.set(node.id, { x, y });
    });

    const flowNodes: MachineFlowNode[] = graph.nodes.map((node) => ({
      id: node.id,
      type: 'machineState',
      position: positions.get(node.id)!,
      data: {
        label: node.label,
        output: node.output,
        isInitial: node.isInitial,
        isActive: node.isActive,
      },
      draggable: false,
      selectable: false,
    }));

    // Track edges sharing the same undirected node pair so opposing/parallel
    // transitions get distinct vertical/horizontal offsets instead of stacking.
    const pairCounts = new Map<string, number>();
    const pairSeen = new Map<string, number>();

    graph.edges.forEach((edge) => {
      const pairKey = [edge.from, edge.to].sort().join('::');
      pairCounts.set(pairKey, (pairCounts.get(pairKey) ?? 0) + 1);
    });

    const flowEdges: MachineFlowEdge[] = graph.edges.map((edge, index) => {
      const source = positions.get(edge.from)!;
      const target = positions.get(edge.to)!;

      let sourceSide: string;
      let targetSide: string;

      if (edge.from === edge.to) {
        sourceSide = 'source-top';
        targetSide = 'target-right';
      } else {
        const dx = target.x - source.x;
        const dy = target.y - source.y;

        if (Math.abs(dx) >= Math.abs(dy)) {
          sourceSide = dx >= 0 ? 'source-right' : 'source-left';
          targetSide = dx >= 0 ? 'target-left' : 'target-right';
        } else {
          sourceSide = dy >= 0 ? 'source-bottom' : 'source-top';
          targetSide = dy >= 0 ? 'target-top' : 'target-bottom';
        }
      }

      const active = edge.isActive;
      const edgeColor = active
        ? 'var(--color-primary)'
        : 'var(--color-text-muted)';

      const pairKey = [edge.from, edge.to].sort().join('::');
      const totalInPair = pairCounts.get(pairKey) ?? 1;
      const seenIndex = pairSeen.get(pairKey) ?? 0;
      pairSeen.set(pairKey, seenIndex + 1);

      // Spread multiple edges between the same pair of states, and gently nudge
      // center-crossing edges outward so labels don't pile up in the middle.
      const pairSpread = totalInPair > 1
        ? (seenIndex - (totalInPair - 1) / 2) * 26
        : 0;

      const midX = (source.x + target.x) / 2;
      const midY = (source.y + target.y) / 2;
      const nearCenter =
        edge.from !== edge.to &&
        Math.hypot(midX - (centerX - 85), midY - (centerY - 45)) < 120;

      const centerNudgeY = nearCenter
        ? ((index % 3) - 1) * 28
        : 0;
      const centerNudgeX = nearCenter
        ? (((index >> 1) % 3) - 1) * 24
        : 0;

      return {
        id: edge.id,
        type: 'machineTransition',
        source: edge.from,
        target: edge.to,
        sourceHandle: sourceSide,
        targetHandle: targetSide,
        animated: active,
        style: {
          stroke: edgeColor,
          strokeWidth: active ? 3 : 1.8,
        },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: edgeColor,
        },
        data: {
          label: edge.label,
          active,
          offsetX: centerNudgeX,
          offsetY: pairSpread + centerNudgeY,
        },
      };
    });

    return {
      nodes: flowNodes,
      edges: flowEdges,
    };
  }, [graph]);

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2">
      {/* COMPACT LIVE STATUS BAR (MATCHES TRANSITION TABLE VIEW) */}
      <div
        className="flex shrink-0 flex-wrap items-center justify-between gap-x-3 gap-y-1.5 rounded-lg border px-3 py-1.5 text-xs transition-colors duration-200"
        style={{
          backgroundColor: 'var(--color-surface-elevated)',
          borderColor: 'var(--color-border)',
        }}
      >
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
          <div className="flex items-center gap-2">
            <span
              className="h-2 w-2 shrink-0 rounded-full"
              style={{
                backgroundColor: 'var(--color-primary)',
                boxShadow: '0 0 8px var(--shadow-gold)',
              }}
            />
            <span style={{ color: 'var(--color-text-muted)' }}>State</span>
            <span
              className="font-bold"
              style={{ color: 'var(--color-text)' }}
            >
              {graph.activeState}
            </span>
          </div>

          <span
            aria-hidden="true"
            className="hidden h-3.5 w-px sm:inline-block"
            style={{ backgroundColor: 'var(--color-border)' }}
          />

          <div className="flex items-center gap-2">
            <span style={{ color: 'var(--color-text-muted)' }}>Output</span>
            <span style={{ color: 'var(--color-primary-text)' }}>
              <MachineOutputDisplay output={graph.activeOutput} inline />
            </span>
          </div>
        </div>

        {graph.lastTransition && (
          <div
            className="inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px]"
            style={{
              backgroundColor: 'var(--color-surface)',
              borderColor: 'var(--color-border-subtle)',
              color: 'var(--color-text-secondary)',
            }}
          >
            <span className="font-medium">{graph.lastTransition.from}</span>
            <span
              className="font-mono text-[10px] font-semibold"
              style={{ color: 'var(--color-primary-text)' }}
            >
              [{graph.lastTransition.input}]
            </span>
            <FiArrowRight
              size={11}
              aria-hidden="true"
              style={{ color: 'var(--color-text-muted)' }}
            />
            <span
              className="font-semibold"
              style={{ color: 'var(--color-text)' }}
            >
              {graph.lastTransition.to}
            </span>
          </div>
        )}
      </div>

      {/* FSM DIAGRAM CANVAS */}
      <div
        className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg border transition-colors duration-200"
        style={{
          backgroundColor: 'var(--color-surface-inset)',
          borderColor: 'var(--color-border)',
        }}
      >
        {/* COMPACT DIAGRAM HEADER */}
        <div
          className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b px-3 py-1.5"
          style={{
            backgroundColor: 'var(--color-surface-elevated)',
            borderColor: 'var(--color-border)',
          }}
        >
          <div className="flex min-w-0 flex-wrap items-center gap-1.5 text-xs">
            <span
              className="truncate font-bold"
              style={{ color: 'var(--color-text)' }}
            >
              {graph.title}
            </span>
            <span
              className="text-[11px]"
              style={{ color: 'var(--color-text-muted)' }}
            >
              &middot; {graph.nodes.length} states
            </span>
          </div>

          {/* LEGEND */}
          <div
            className="flex flex-wrap items-center gap-2.5 text-[11px]"
            style={{ color: 'var(--color-text-secondary)' }}
          >
            <span className="inline-flex items-center gap-1">
              <span
                className="h-2 w-2 rounded-full border"
                style={{ borderColor: 'var(--color-text-muted)' }}
              />
              Idle
            </span>

            <span className="inline-flex items-center gap-1">
              <span
                className="h-2 w-2 rounded-full"
                style={{
                  backgroundColor: 'var(--color-primary)',
                  boxShadow: '0 0 6px var(--shadow-gold)',
                }}
              />
              Active
            </span>
          </div>
        </div>

        {/* REACT FLOW */}
        <div
          ref={flowContainerRef}
          className="min-h-0 w-full flex-1 transition-colors duration-200"
          style={{
            minHeight: 'var(--fsm-diagram-min-height)',
            backgroundColor: 'var(--color-surface-inset)',
          }}
        >
          <ReactFlow
            nodes={nodes}
            edges={edges}
            nodeTypes={nodeTypes}
            edgeTypes={edgeTypes}
            fitView
            fitViewOptions={{ padding: 0.16 }}
            minZoom={0.25}
            maxZoom={1.5}
            nodesDraggable={false}
            nodesConnectable={false}
            elementsSelectable={false}
            zoomOnDoubleClick={false}
            proOptions={{ hideAttribution: true }}
          >
            <DiagramAutoFit
              graphKey={`${graph.id}-${graph.nodes.length}`}
              containerRef={flowContainerRef}
            />

            <Background
              variant={BackgroundVariant.Dots}
              gap={18}
              size={1}
              color={dotColor}
            />

            <Controls
              showInteractive={false}
              className="!overflow-hidden !rounded-lg !border [&>button]:!border-b [&>button]:!border-[var(--color-border)] [&>button]:!bg-[var(--color-surface-elevated)] [&>button]:!text-[var(--color-text)] [&>button:hover]:!bg-[var(--color-surface-hover)]"
            />
          </ReactFlow>
        </div>
      </div>
    </div>
  );
}

export default MachineDiagram;