import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, CircleDot, PlusCircle, Search, Trash2, Compass } from 'lucide-react';
import { AnimationNodeSnapshot, NodeVisualState } from '../dsa/types';

interface LinkedListDiagramProps {
  nodes: AnimationNodeSnapshot[];
  floatingNewNode?: AnimationNodeSnapshot | null;
  headAddress: string | null;
  compact?: boolean;
  onSelectNode?: (usn: string) => void;
}

const STATE_STYLES: Record<
  NodeVisualState,
  {
    card: string;
    header: string;
    nextBox: string;
    label: string;
    Icon: React.ComponentType<{ className?: string }>;
  }
> = {
  normal: {
    card: 'border-blue-300 bg-white shadow-sm',
    header: 'bg-blue-600 text-white',
    nextBox: 'bg-blue-50 border-t border-blue-200 text-blue-900',
    label: 'Normal',
    Icon: CircleDot,
  },
  inserted: {
    card: 'border-emerald-400 bg-emerald-50/40 shadow-md ring-2 ring-emerald-400/40',
    header: 'bg-emerald-600 text-white',
    nextBox: 'bg-emerald-50 border-t border-emerald-200 text-emerald-900',
    label: 'Inserted',
    Icon: PlusCircle,
  },
  searching: {
    card: 'border-amber-400 bg-amber-50/40 shadow-md ring-2 ring-amber-400/40',
    header: 'bg-amber-500 text-white',
    nextBox: 'bg-amber-50 border-t border-amber-200 text-amber-900',
    label: 'Matched',
    Icon: Search,
  },
  deleting: {
    card: 'border-red-400 bg-red-50/40 shadow-md ring-2 ring-red-400/40',
    header: 'bg-red-600 text-white',
    nextBox: 'bg-red-50 border-t border-red-200 text-red-900',
    label: 'Deleting',
    Icon: Trash2,
  },
  traversing: {
    card: 'border-purple-400 bg-purple-50/40 shadow-md ring-2 ring-purple-400/40',
    header: 'bg-purple-600 text-white',
    nextBox: 'bg-purple-50 border-t border-purple-200 text-purple-900',
    label: 'Traversing',
    Icon: Compass,
  },
};

const NodeCard: React.FC<{
  node: AnimationNodeSnapshot;
  compact?: boolean;
  onSelect?: (usn: string) => void;
}> = ({ node, compact = false, onSelect }) => {
  const style = STATE_STYLES[node.visualState];
  const StateIcon = style.Icon;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: -12, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 12, scale: 0.92 }}
      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      className="flex flex-col items-center shrink-0"
    >
      {/* Pointer indicators above node */}
      <div className="min-h-[24px] mb-1.5 flex items-center justify-center gap-1.5">
        {node.pointers.map((ptr) => (
          <span
            key={ptr}
            className={`px-2 py-0.5 rounded text-[11px] font-mono font-semibold tracking-tight whitespace-nowrap ${
              ptr === 'HEAD'
                ? 'bg-slate-900 text-white'
                : ptr === 'newNode'
                  ? 'bg-emerald-600 text-white'
                  : ptr === 'target'
                    ? 'bg-amber-600 text-white'
                    : ptr === 'prev'
                      ? 'bg-slate-700 text-white'
                      : 'bg-purple-600 text-white'
            }`}
          >
            {ptr}
          </span>
        ))}
      </div>

      {/* Node Box */}
      <button
        type="button"
        onClick={() => onSelect?.(node.usn)}
        disabled={!onSelect}
        className={`text-left rounded-xl border-2 overflow-hidden transition-all duration-200 ${
          compact ? 'w-48' : 'w-56'
        } ${style.card} ${onSelect ? 'cursor-pointer hover:-translate-y-0.5' : 'cursor-default'}`}
      >
        {/* Top bar: Address & Visual State */}
        <div className={`px-3 py-1.5 flex items-center justify-between text-xs font-medium ${style.header}`}>
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <StateIcon className="h-3.5 w-3.5" />
            {style.label}
          </span>
          <span className="font-mono text-[11px] opacity-90 tabular-nums">{node.address}</span>
        </div>

        {/* Data Payload */}
        <div className={compact ? 'p-3 space-y-1.5' : 'p-3.5 space-y-2'}>
          <div>
            <p className="text-sm font-semibold text-slate-900 truncate" title={node.name}>
              {node.name}
            </p>
            <p className="font-mono text-xs text-blue-700 font-medium tabular-nums mt-0.5">
              {node.usn}
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-600 tabular-nums">
            <span>Sem {node.semester}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate font-medium text-slate-700">{node.department}</span>
          </div>
        </div>

        {/* NEXT Pointer Compartment */}
        <div className={`px-3 py-2 flex items-center justify-between text-xs font-mono ${style.nextBox}`}>
          <span className="font-semibold">NEXT</span>
          <span className="tabular-nums font-medium">
            {node.nextAddress ? node.nextAddress : 'NULL'}
          </span>
        </div>
      </button>
    </motion.div>
  );
};

export const LinkedListDiagram: React.FC<LinkedListDiagramProps> = ({
  nodes,
  floatingNewNode,
  headAddress,
  compact = false,
  onSelectNode,
}) => {
  return (
    <div className="space-y-4">
      {/* Floating unlinked newNode when creating before linking */}
      <AnimatePresence>
        {floatingNewNode && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="rounded-xl border border-dashed border-emerald-400 bg-emerald-50/50 p-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="text-xs text-emerald-900 max-w-xs space-y-1">
                <p className="font-semibold">Pending Heap Allocation (newNode)</p>
                <p className="text-emerald-800 leading-relaxed">
                  Allocated in heap memory at <span className="font-mono">{floatingNewNode.address}</span> before updating pointers to attach it to the chain.
                </p>
              </div>
              <NodeCard node={floatingNewNode} compact />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Horizontal Linked List Canvas */}
      <div className="sll-scroll overflow-x-auto pb-3 pt-1">
        <div className="inline-flex items-center gap-2 min-w-full px-1">
          {/* HEAD Pointer Box */}
          <div className="flex flex-col items-center shrink-0">
            <div className="min-h-[24px] mb-1.5" />
            <div className="rounded-xl border-2 border-slate-900 bg-slate-900 text-white px-4 py-3 text-center shadow-sm">
              <p className="font-mono text-xs font-bold tracking-wider">HEAD</p>
              <p className="font-mono text-[11px] text-cyan-300 mt-1 tabular-nums">
                {headAddress ?? 'NULL'}
              </p>
            </div>
          </div>

          <div className="flex items-center text-slate-400 shrink-0 pt-6">
            <div className="w-5 h-0.5 bg-slate-400" />
            <ArrowRight className="h-5 w-5 -ml-1 text-slate-600" />
          </div>

          {nodes.length === 0 ? (
            <div className="flex flex-col items-center shrink-0">
              <div className="min-h-[24px] mb-1.5" />
              <div className="rounded-xl border-2 border-dashed border-slate-300 bg-slate-100 px-5 py-3 text-center">
                <p className="font-mono text-sm font-bold text-slate-700">NULL</p>
                <p className="text-xs text-slate-500 mt-0.5">Empty List</p>
              </div>
            </div>
          ) : (
            <AnimatePresence initial={false}>
              {nodes.map((node) => (
                <React.Fragment key={`${node.address}-${node.usn}`}>
                  <NodeCard node={node} compact={compact} onSelect={onSelectNode} />
                  <div className="flex items-center shrink-0 pt-6">
                    <div
                      className={`w-6 h-0.5 ${
                        node.nextAddress ? 'bg-blue-500' : 'bg-slate-400'
                      }`}
                    />
                    <ArrowRight
                      className={`h-5 w-5 -ml-1 ${
                        node.nextAddress ? 'text-blue-600' : 'text-slate-500'
                      }`}
                    />
                  </div>
                </React.Fragment>
              ))}
              {/* NULL terminator */}
              <div className="flex flex-col items-center shrink-0">
                <div className="min-h-[24px] mb-1.5" />
                <div className="rounded-xl border-2 border-slate-300 bg-slate-100 px-4 py-3 text-center">
                  <p className="font-mono text-sm font-bold text-slate-700">NULL</p>
                  <p className="font-mono text-[11px] text-slate-500 mt-0.5">0x0000</p>
                </div>
              </div>
            </AnimatePresence>
          )}
        </div>
      </div>
    </div>
  );
};
