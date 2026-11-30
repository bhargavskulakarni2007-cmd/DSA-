import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Info, PlusCircle, StepForward } from 'lucide-react';
import { OperationResult, StudentRecord, StudentRecordInput } from '../dsa/types';

interface InsertViewProps {
  initialMode?: 'beginning' | 'end' | 'after';
  existingRecords: StudentRecord[];
  onInsertBeginning: (input: StudentRecordInput, goToVisualizer: boolean) => OperationResult;
  onInsertEnd: (input: StudentRecordInput, goToVisualizer: boolean) => OperationResult;
  onInsertAfterName: (
    targetName: string,
    input: StudentRecordInput,
    goToVisualizer: boolean
  ) => OperationResult;
}

const DEPARTMENTS = ['CSE', 'ISE', 'AIML', 'ECE', 'EEE', 'ME', 'CV'];

export const InsertView: React.FC<InsertViewProps> = ({
  initialMode = 'beginning',
  existingRecords,
  onInsertBeginning,
  onInsertEnd,
  onInsertAfterName,
}) => {
  const [mode, setMode] = useState<'beginning' | 'end' | 'after'>(initialMode);
  const [usn, setUsn] = useState('');
  const [name, setName] = useState('');
  const [semester, setSemester] = useState<string>('3');
  const [department, setDepartment] = useState('CSE');
  const [targetName, setTargetName] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error' | 'warning';
    text: string;
  } | null>(null);

  const validateFields = (): { valid: boolean; parsedSem: number } => {
    const nextErrors: Record<string, string> = {};
    const trimmedUsn = usn.trim().toUpperCase();
    const trimmedName = name.trim();
    const trimmedDept = department.trim();
    const semNum = Number(semester);

    if (!trimmedUsn) {
      nextErrors.usn = 'USN is required.';
    } else if (trimmedUsn.length < 3) {
      nextErrors.usn = 'USN must be at least 3 characters.';
    } else if (existingRecords.some((r) => r.usn.toUpperCase() === trimmedUsn)) {
      nextErrors.usn = `Duplicate USN "${trimmedUsn}" already exists in the linked list.`;
    }

    if (!trimmedName) {
      nextErrors.name = 'Student name is required.';
    }

    if (!Number.isInteger(semNum) || semNum < 1 || semNum > 8) {
      nextErrors.semester = 'Semester must be an integer between 1 and 8.';
    }

    if (!trimmedDept) {
      nextErrors.department = 'Department is required.';
    }

    if (mode === 'after' && !targetName.trim()) {
      nextErrors.targetName = 'Enter the existing student name to insert after.';
    }

    setErrors(nextErrors);
    return { valid: Object.keys(nextErrors).length === 0, parsedSem: semNum };
  };

  const handleSubmit = (e: React.FormEvent, goToVisualizer: boolean) => {
    e.preventDefault();
    setFeedback(null);

    const { valid, parsedSem } = validateFields();
    if (!valid) return;

    const payload: StudentRecordInput = {
      usn: usn.trim().toUpperCase(),
      name: name.trim(),
      semester: parsedSem,
      department: department.trim(),
    };

    const result =
      mode === 'beginning'
        ? onInsertBeginning(payload, goToVisualizer)
        : mode === 'end'
          ? onInsertEnd(payload, goToVisualizer)
          : onInsertAfterName(targetName.trim(), payload, goToVisualizer);

    if (result.success) {
      setFeedback({
        type: result.warning ? 'warning' : 'success',
        text: result.warning ? `${result.message} ${result.warning}` : result.message,
      });
      setUsn('');
      setName('');
      setTargetName('');
      setErrors({});
    } else {
      setFeedback({ type: 'error', text: result.message });
    }
  };

  const duplicateTargets =
    mode === 'after' && targetName.trim()
      ? existingRecords.filter(
          (r) => r.name.trim().toLowerCase() === targetName.trim().toLowerCase()
        )
      : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
          Insert Student Record
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Operations 1, 2 & 5: Dynamically allocate a StudentNode and update Singly Linked List pointers.
        </p>
      </div>

      {/* Operation Mode Segmented Tabs */}
      <div className="flex flex-wrap gap-1.5 p-1 bg-slate-200/70 rounded-xl w-fit">
        <button
          type="button"
          onClick={() => {
            setMode('beginning');
            setErrors({});
            setFeedback(null);
          }}
          className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
            mode === 'beginning'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Insert at Beginning · O(1)
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('end');
            setErrors({});
            setFeedback(null);
          }}
          className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
            mode === 'end'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Insert at End · O(n)
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('after');
            setErrors({});
            setFeedback(null);
          }}
          className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
            mode === 'after'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Insert After Name · O(n)
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Form Card */}
        <form
          onSubmit={(e) => handleSubmit(e, false)}
          className="lg:col-span-7 rounded-xl bg-white border border-slate-200 p-6 space-y-5"
        >
          {mode === 'after' && (
            <div className="space-y-1.5">
              <label htmlFor="target-name" className="block text-xs font-semibold text-slate-800">
                Existing Student Name (Insert Immediately After)
              </label>
              <input
                id="target-name"
                type="text"
                value={targetName}
                onChange={(e) => setTargetName(e.target.value)}
                placeholder="Type existing student name or pick below..."
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
              {errors.targetName && (
                <p className="text-xs text-red-600">{errors.targetName}</p>
              )}
              {duplicateTargets.length > 1 && (
                <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                  Note: {duplicateTargets.length} students share the name "{targetName.trim()}". The first matching node ({duplicateTargets[0].usn}) will be selected.
                </p>
              )}
              {existingRecords.length > 0 && (
                <div className="pt-1 flex flex-wrap gap-1.5">
                  <span className="text-xs text-slate-500 py-1">Quick pick:</span>
                  {existingRecords.slice(0, 6).map((r) => (
                    <button
                      key={r.usn}
                      type="button"
                      onClick={() => setTargetName(r.name)}
                      className="px-2.5 py-1 rounded-md text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
                    >
                      {r.name}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="student-usn" className="block text-xs font-semibold text-slate-800">
                USN (Unique Student Number)
              </label>
              <input
                id="student-usn"
                type="text"
                value={usn}
                onChange={(e) => setUsn(e.target.value)}
                placeholder="e.g. 1BG23CS055"
                className="w-full px-3.5 py-2.5 text-sm font-mono uppercase rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
              {errors.usn && <p className="text-xs text-red-600">{errors.usn}</p>}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="student-name" className="block text-xs font-semibold text-slate-800">
                Student Name
              </label>
              <input
                id="student-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Ananya Rao"
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
              {errors.name && <p className="text-xs text-red-600">{errors.name}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="student-sem" className="block text-xs font-semibold text-slate-800">
                Semester (1 to 8)
              </label>
              <select
                id="student-sem"
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
                  <option key={sem} value={String(sem)}>
                    Semester {sem}
                  </option>
                ))}
              </select>
              {errors.semester && <p className="text-xs text-red-600">{errors.semester}</p>}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="student-dept" className="block text-xs font-semibold text-slate-800">
                Department
              </label>
              <input
                id="student-dept"
                type="text"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                placeholder="e.g. CSE"
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
              <div className="flex flex-wrap gap-1 pt-1">
                {DEPARTMENTS.map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDepartment(d)}
                    className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors ${
                      department === d
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
              {errors.department && <p className="text-xs text-red-600">{errors.department}</p>}
            </div>
          </div>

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
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{feedback.text}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold bg-blue-600 text-white hover:bg-blue-700 transition-colors whitespace-nowrap"
            >
              <PlusCircle className="h-4 w-4" />
              {mode === 'beginning'
                ? 'Insert at Beginning'
                : mode === 'end'
                  ? 'Insert at End'
                  : 'Insert After Name'}
            </button>

            <button
              type="button"
              onClick={(e) => handleSubmit(e, true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold bg-slate-900 text-white hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              <StepForward className="h-4 w-4" />
              Insert & Step-by-Step Visualize
            </button>
          </div>
        </form>

        {/* Pointer Mechanism Card */}
        <aside className="lg:col-span-5 rounded-xl bg-white border border-slate-200 p-6 space-y-4">
          <div className="flex items-center gap-2 text-slate-900">
            <Info className="h-4 w-4 text-blue-600" />
            <h2 className="text-base font-semibold">Pointer Mechanics</h2>
          </div>

          {mode === 'beginning' && (
            <div className="space-y-3 text-sm text-slate-600">
              <p>
                <strong>Insert at Beginning</strong> attaches the new node directly ahead of{' '}
                <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">HEAD</code>{' '}
                in constant <strong>O(1)</strong> time.
              </p>
              <pre className="rounded-lg bg-slate-900 text-slate-100 p-3.5 font-mono text-xs overflow-x-auto leading-relaxed">
{`newNode = createNode(usn, name, sem, dept);
newNode->next = head;
head = newNode;`}
              </pre>
              <div className="flex items-center gap-2 text-xs font-mono text-slate-700 bg-slate-50 border border-slate-200 rounded-lg p-3 overflow-x-auto">
                <span className="font-semibold text-emerald-700">[newNode]</span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                <span>[Old HEAD]</span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                <span>...</span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                <span>NULL</span>
              </div>
            </div>
          )}

          {mode === 'end' && (
            <div className="space-y-3 text-sm text-slate-600">
              <p>
                <strong>Insert at End</strong> traverses from{' '}
                <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">HEAD</code>{' '}
                until{' '}
                <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">temp-&gt;next == NULL</code>{' '}
                (O(n)), then links the new node. If the list is empty,{' '}
                <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">head = newNode</code>.
              </p>
              <pre className="rounded-lg bg-slate-900 text-slate-100 p-3.5 font-mono text-xs overflow-x-auto leading-relaxed">
{`if (head == NULL) head = newNode;
else {
  while (temp->next != NULL) temp = temp->next;
  temp->next = newNode;
}`}
              </pre>
            </div>
          )}

          {mode === 'after' && (
            <div className="space-y-3 text-sm text-slate-600">
              <p>
                <strong>Insert After Name</strong> searches from{' '}
                <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">HEAD</code>{' '}
                for the first matching student name, preserves the suffix link via{' '}
                <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">newNode-&gt;next = temp-&gt;next</code>, and updates{' '}
                <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">temp-&gt;next = newNode</code>.
              </p>
              <pre className="rounded-lg bg-slate-900 text-slate-100 p-3.5 font-mono text-xs overflow-x-auto leading-relaxed">
{`newNode->next = temp->next;
temp->next = newNode;`}
              </pre>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};
