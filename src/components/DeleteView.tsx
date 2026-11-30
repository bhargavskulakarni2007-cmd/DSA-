import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, Info, StepForward, Trash2 } from 'lucide-react';
import { OperationResult, StudentRecord } from '../dsa/types';

interface DeleteViewProps {
  records: StudentRecord[];
  onDeleteByUsn: (usn: string, goToVisualizer: boolean) => OperationResult;
  onDeleteByName: (name: string, goToVisualizer: boolean) => OperationResult;
}

export const DeleteView: React.FC<DeleteViewProps> = ({
  records,
  onDeleteByUsn,
  onDeleteByName,
}) => {
  const [mode, setMode] = useState<'usn' | 'name'>('usn');
  const [inputKey, setInputKey] = useState('');
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error' | 'warning';
    text: string;
  } | null>(null);

  const handleDelete = (e: React.FormEvent, goToVisualizer: boolean) => {
    e.preventDefault();
    setFeedback(null);

    const res =
      mode === 'usn'
        ? onDeleteByUsn(inputKey, goToVisualizer)
        : onDeleteByName(inputKey, goToVisualizer);

    if (res.success) {
      setFeedback({
        type: res.warning ? 'warning' : 'success',
        text: res.warning ? `${res.message} ${res.warning}` : res.message,
      });
      setInputKey('');
    } else {
      setFeedback({
        type: 'error',
        text: res.message,
      });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
          Delete Student Node
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Operation 6: Unlinks and frees a node by USN or Student Name while handling HEAD, middle, tail, empty list, and duplicate name cases.
        </p>
      </div>

      {/* Mode Switch */}
      <div className="flex gap-1.5 p-1 bg-slate-200/70 rounded-xl w-fit">
        <button
          type="button"
          onClick={() => {
            setMode('usn');
            setInputKey('');
            setFeedback(null);
          }}
          className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
            mode === 'usn'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Delete by USN · O(n)
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('name');
            setInputKey('');
            setFeedback(null);
          }}
          className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
            mode === 'name'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Delete by Student Name · O(n)
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={(e) => handleDelete(e, false)}
          className="lg:col-span-7 rounded-xl bg-white border border-slate-200 p-6 space-y-5"
        >
          <div className="space-y-1.5">
            <label htmlFor="delete-key" className="block text-xs font-semibold text-slate-800">
              {mode === 'usn'
                ? 'Target USN to Delete'
                : 'Target Student Name to Delete (Deletes First Match)'}
            </label>
            <input
              id="delete-key"
              type="text"
              value={inputKey}
              onChange={(e) => setInputKey(e.target.value)}
              placeholder={mode === 'usn' ? 'e.g. 1BG23CS001' : 'e.g. Aarav Sharma'}
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-600"
            />
          </div>

          {records.length > 0 ? (
            <div className="space-y-2">
              <p className="text-xs font-medium text-slate-500">
                Select an active node from HEAD → NULL:
              </p>
              <div className="flex flex-wrap gap-1.5">
                {records.map((r) => {
                  const val = mode === 'usn' ? r.usn : r.name;
                  const roleLabel =
                    r.position === 1
                      ? 'HEAD'
                      : r.nextAddress === null
                        ? 'TAIL'
                        : `#${r.position}`;
                  return (
                    <button
                      key={r.usn}
                      type="button"
                      onClick={() => setInputKey(val)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs border transition-colors ${
                        inputKey.trim().toLowerCase() === val.toLowerCase()
                          ? 'bg-red-50 border-red-300 text-red-900 font-semibold'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <span className="font-mono text-[11px] text-slate-500 mr-1.5">
                        [{roleLabel}]
                      </span>
                      {mode === 'usn' ? `${r.usn} (${r.name})` : `${r.name} (${r.usn})`}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="rounded-lg bg-slate-50 border border-slate-200 px-4 py-3 text-xs text-slate-600">
              Linked list is currently empty (HEAD = NULL). Clicking delete will demonstrate safe empty-list underflow handling.
            </div>
          )}

          {feedback && (
            <div
              className={`rounded-lg border px-4 py-3 text-xs flex items-start gap-2.5 ${
                feedback.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : feedback.type === 'warning'
                    ? 'bg-amber-50 border-amber-200 text-amber-900'
                    : 'bg-red-50 border-red-200 text-red-900'
              }`}
            >
              {feedback.type === 'error' ? (
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              ) : (
                <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
              )}
              <span>{feedback.text}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold bg-red-600 text-white hover:bg-red-700 transition-colors whitespace-nowrap"
            >
              <Trash2 className="h-4 w-4" />
              {mode === 'usn' ? 'Delete by USN' : 'Delete by Name'}
            </button>

            <button
              type="button"
              onClick={(e) => handleDelete(e, true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold bg-slate-900 text-white hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              <StepForward className="h-4 w-4" />
              Delete & Step-by-Step Visualize
            </button>
          </div>
        </form>

        {/* Edge Cases Handled Card */}
        <aside className="lg:col-span-5 rounded-xl bg-white border border-slate-200 p-6 space-y-4">
          <div className="flex items-center gap-2 text-slate-900">
            <Info className="h-4 w-4 text-blue-600" />
            <h2 className="text-base font-semibold">Pointer Deletion Cases</h2>
          </div>
          <ul className="space-y-3 text-xs text-slate-600 leading-relaxed">
            <li>
              <strong className="text-slate-900">1. Empty List:</strong> Checks{' '}
              <code className="font-mono bg-slate-100 px-1 rounded">head == NULL</code> before traversal to prevent null dereferencing.
            </li>
            <li>
              <strong className="text-slate-900">2. Deleting First (HEAD) Node:</strong> Saves{' '}
              <code className="font-mono bg-slate-100 px-1 rounded">temp = head</code>, advances{' '}
              <code className="font-mono bg-slate-100 px-1 rounded">head = head-&gt;next</code>, and frees <code className="font-mono bg-slate-100 px-1 rounded">temp</code>.
            </li>
            <li>
              <strong className="text-slate-900">3. Deleting Middle Node:</strong> Tracks{' '}
              <code className="font-mono bg-slate-100 px-1 rounded">prev</code> and{' '}
              <code className="font-mono bg-slate-100 px-1 rounded">curr</code>, then bypasses via{' '}
              <code className="font-mono bg-slate-100 px-1 rounded">prev-&gt;next = curr-&gt;next</code>.
            </li>
            <li>
              <strong className="text-slate-900">4. Deleting Last Node:</strong> Since{' '}
              <code className="font-mono bg-slate-100 px-1 rounded">curr-&gt;next</code> is{' '}
              <code className="font-mono bg-slate-100 px-1 rounded">NULL</code>, setting{' '}
              <code className="font-mono bg-slate-100 px-1 rounded">prev-&gt;next = NULL</code> promotes <code className="font-mono bg-slate-100 px-1 rounded">prev</code> to the new tail.
            </li>
            <li>
              <strong className="text-slate-900">5. Duplicate Names:</strong> Removes the first matching occurrence and alerts the user if another node shares the same name.
            </li>
          </ul>
        </aside>
      </div>
    </div>
  );
};
