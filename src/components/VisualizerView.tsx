import React, { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
  StepForward,
  Terminal,
} from 'lucide-react';
import {
  AnimationNodeSnapshot,
  AnimationStep,
  OperationResult,
  StudentRecordInput,
  UserRole,
} from '../dsa/types';
import { LinkedListDiagram } from './LinkedListDiagram';

interface VisualizerViewProps {
  role: UserRole;
  currentNodes: AnimationNodeSnapshot[];
  currentHeadAddress: string | null;
  activeSteps: AnimationStep[];
  activeStepIndex: number;
  activeOperationTitle: string;
  onStepIndexChange: (index: number) => void;
  onResetStepper: () => void;
  onRunInsertBeginning: (input: StudentRecordInput, stepMode: boolean) => OperationResult;
  onRunInsertEnd: (input: StudentRecordInput, stepMode: boolean) => OperationResult;
  onRunInsertAfterName: (
    targetName: string,
    input: StudentRecordInput,
    stepMode: boolean
  ) => OperationResult;
  onRunDeleteByUsn: (usn: string, stepMode: boolean) => OperationResult;
  onRunDeleteByName: (name: string, stepMode: boolean) => OperationResult;
  onRunSearch: (query: string, stepMode: boolean) => OperationResult;
}

type SandboxAction =
  | 'insert-beginning'
  | 'insert-end'
  | 'insert-after'
  | 'search'
  | 'delete-usn'
  | 'delete-name';

export const VisualizerView: React.FC<VisualizerViewProps> = ({
  role,
  currentNodes,
  currentHeadAddress,
  activeSteps,
  activeStepIndex,
  activeOperationTitle,
  onStepIndexChange,
  onResetStepper,
  onRunInsertBeginning,
  onRunInsertEnd,
  onRunInsertAfterName,
  onRunDeleteByUsn,
  onRunDeleteByName,
  onRunSearch,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [action, setAction] = useState<SandboxAction>(
    role === 'student' ? 'search' : 'insert-beginning'
  );

  // Sandbox quick inputs
  const [usn, setUsn] = useState('1BG23CS088');
  const [name, setName] = useState('Vikram Joshi');
  const [semester, setSemester] = useState(4);
  const [department, setDepartment] = useState('CSE');
  const [targetName, setTargetName] = useState('Aarav Sharma');
  const [queryOrKey, setQueryOrKey] = useState('1BG23CS018');
  const [formError, setFormError] = useState<string | null>(null);

  const hasSteps = activeSteps.length > 0;
  const currentStep = hasSteps ? activeSteps[activeStepIndex] : null;

  useEffect(() => {
    if (role === 'student' && action !== 'search') {
      setAction('search');
      setFormError(null);
    }
  }, [role, action]);

  useEffect(() => {
    if (!isPlaying || !hasSteps) return;
    if (activeStepIndex >= activeSteps.length - 1) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      onStepIndexChange(activeStepIndex + 1);
    }, 1150);
    return () => window.clearTimeout(timer);
  }, [isPlaying, hasSteps, activeStepIndex, activeSteps.length, onStepIndexChange]);

  const handleExecute = (stepByStep: boolean) => {
    setFormError(null);
    setIsPlaying(false);

    let result: OperationResult;
    if (action === 'insert-beginning') {
      result = onRunInsertBeginning({ usn, name, semester, department }, stepByStep);
    } else if (action === 'insert-end') {
      result = onRunInsertEnd({ usn, name, semester, department }, stepByStep);
    } else if (action === 'insert-after') {
      result = onRunInsertAfterName(targetName, { usn, name, semester, department }, stepByStep);
    } else if (action === 'search') {
      result = onRunSearch(queryOrKey, stepByStep);
    } else if (action === 'delete-usn') {
      result = onRunDeleteByUsn(queryOrKey, stepByStep);
    } else {
      result = onRunDeleteByName(queryOrKey, stepByStep);
    }

    if (!result.success && result.steps.length === 0) {
      setFormError(result.message);
    } else if (result.success && (action === 'insert-beginning' || action === 'insert-end' || action === 'insert-after')) {
      // Auto-increment default sample USN for convenient repeated testing
      const suffix = String(Math.floor(100 + Math.random() * 899));
      setUsn(`1BG23CS${suffix}`);
    }
  };

  const displayedNodes = currentStep ? currentStep.nodes : currentNodes;
  const displayedHead = currentStep ? currentStep.headAddress : currentHeadAddress;
  const displayedFloating = currentStep ? currentStep.floatingNewNode : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Linked List Visualizer
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Interactive memory diagram showing nodes, heap addresses, NEXT pointers, and step-by-step execution.
          </p>
        </div>

        {/* Visual State Color Legend */}
        <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-xl px-4 py-2.5">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-blue-600" />
            Blue: Normal
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-emerald-600" />
            Green: Inserted
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-amber-500" />
            Orange: Searching
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-red-600" />
            Red: Deleting
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-purple-600" />
            Purple: Traversing
          </span>
        </div>
      </div>

      {/* Main Interactive Stage */}
      <section className="rounded-xl bg-white border border-slate-200 p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <p className="text-xs font-medium text-slate-500">
              {hasSteps ? activeOperationTitle : 'Live Memory Chain'}
            </p>
            <h2 className="text-base font-semibold text-slate-900 mt-0.5">
              {currentStep
                ? currentStep.title
                : `Active Linked List (${currentNodes.length} Node${currentNodes.length === 1 ? '' : 's'})`}
            </h2>
          </div>

          {/* Step-by-Step Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                onStepIndexChange(Math.max(0, activeStepIndex - 1));
              }}
              disabled={!hasSteps || activeStepIndex === 0}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-slate-100 text-slate-800 hover:bg-slate-200 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Previous Step
            </button>

            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                onStepIndexChange(Math.min(activeSteps.length - 1, activeStepIndex + 1));
              }}
              disabled={!hasSteps || activeStepIndex >= activeSteps.length - 1}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
            >
              Next Step
              <ChevronRight className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => {
                if (!hasSteps) return;
                if (activeStepIndex >= activeSteps.length - 1) {
                  onStepIndexChange(0);
                }
                setIsPlaying((prev) => !prev);
              }}
              disabled={!hasSteps}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
            >
              {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {isPlaying ? 'Pause' : 'Auto Play'}
            </button>

            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                onResetStepper();
              }}
              disabled={!hasSteps}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>
        </div>

        {/* Diagram Stage */}
        <div className="rounded-xl bg-slate-50 border border-slate-200 p-5 min-h-[230px] flex flex-col justify-center">
          <LinkedListDiagram
            nodes={displayedNodes}
            floatingNewNode={displayedFloating}
            headAddress={displayedHead}
          />
        </div>

        {/* Step Explanation & Pointer Telemetry */}
        {currentStep ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-7 rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span className="font-semibold text-blue-700">
                  Step {activeStepIndex + 1} of {activeSteps.length}
                </span>
                <span className="font-mono tabular-nums">{currentStep.pointerSummary}</span>
              </div>
              <p className="text-sm text-slate-800 leading-relaxed">{currentStep.description}</p>
            </div>

            <div className="lg:col-span-5 rounded-xl bg-slate-900 text-slate-100 p-4 flex flex-col justify-center">
              <div className="flex items-center gap-2 text-xs text-cyan-300 mb-1.5">
                <Terminal className="h-3.5 w-3.5" />
                <span>Pointer Operation</span>
              </div>
              <code className="font-mono text-xs text-white break-all leading-relaxed">
                {currentStep.codeSnippet}
              </code>
            </div>
          </div>
        ) : (
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 text-xs text-slate-600 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <span>
              Run any operation below with <strong>Step-by-Step</strong> to inspect each node allocation, traversal, and pointer update one step at a time.
            </span>
            <span className="font-mono text-slate-700 tabular-nums">
              HEAD = {currentHeadAddress ?? 'NULL'} · Length = {currentNodes.length}
            </span>
          </div>
        )}
      </section>

      {/* Interactive Operation Launcher */}
      <section className="rounded-xl bg-white border border-slate-200 p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              {role === 'student'
                ? 'Step-by-Step Search Traversal (Student View)'
                : 'Algorithm Execution Sandbox (Teacher Mode)'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {role === 'student'
                ? 'Students can inspect traversal and search steps. Sign in via Teacher Login to insert or delete nodes.'
                : 'Trigger linked list operations directly and step through the pointer changes'}
            </p>
          </div>
        </div>

        {/* Mode Selector Tabs */}
        <div className="flex flex-wrap gap-1.5 p-1 bg-slate-100 rounded-xl w-fit">
          {(
            (role === 'teacher'
              ? [
                  { id: 'insert-beginning', label: 'Insert Beginning' },
                  { id: 'insert-end', label: 'Insert End' },
                  { id: 'insert-after', label: 'Insert After Name' },
                  { id: 'search', label: 'Search' },
                  { id: 'delete-usn', label: 'Delete by USN' },
                  { id: 'delete-name', label: 'Delete by Name' },
                ]
              : [{ id: 'search', label: 'Search Traversal (Read-Only)' }]) as {
              id: SandboxAction;
              label: string;
            }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setAction(tab.id);
                setFormError(null);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                action === tab.id
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Dynamic Inputs */}
        {action === 'insert-beginning' || action === 'insert-end' || action === 'insert-after' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {action === 'insert-after' && (
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Insert After Student Name
                </label>
                <input
                  type="text"
                  value={targetName}
                  onChange={(e) => setTargetName(e.target.value)}
                  placeholder="Existing student name"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                />
              </div>
            )}
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">USN</label>
              <input
                type="text"
                value={usn}
                onChange={(e) => setUsn(e.target.value)}
                placeholder="e.g. 1BG23CS088"
                className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Student Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full name"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Semester (1–8)</label>
              <select
                value={semester}
                onChange={(e) => setSemester(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                  <option key={s} value={s}>
                    Semester {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Department</label>
              <input
                type="text"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                placeholder="e.g. CSE"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
          </div>
        ) : (
          <div className="max-w-md">
            <label className="block text-xs font-medium text-slate-700 mb-1">
              {action === 'search'
                ? 'Search Query (USN, Name, or Department)'
                : action === 'delete-usn'
                  ? 'USN to Delete'
                  : 'Student Name to Delete (First Match)'}
            </label>
            <input
              type="text"
              value={queryOrKey}
              onChange={(e) => setQueryOrKey(e.target.value)}
              placeholder={
                action === 'search'
                  ? 'Enter USN, name, or dept...'
                  : action === 'delete-usn'
                    ? 'e.g. 1BG23CS018'
                    : 'e.g. Diya Nair'
              }
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
            />
          </div>
        )}

        {formError && (
          <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
            {formError}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => handleExecute(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-blue-600 text-white hover:bg-blue-700 transition-colors whitespace-nowrap"
          >
            <StepForward className="h-3.5 w-3.5" />
            Step-by-Step
          </button>
          <button
            type="button"
            onClick={() => handleExecute(false)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            Run Instant
          </button>
        </div>
      </section>
    </div>
  );
};
