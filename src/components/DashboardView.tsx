import React, { useMemo } from 'react';
import {
  ArrowRight,
  Building2,
  Code2,
  Download,
  Filter,
  GitCommitHorizontal,
  Layers,
  Plus,
  RotateCcw,
  Table2,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import {
  AnimationNodeSnapshot,
  NavPage,
  OperationLogEntry,
  StudentRecord,
  UserRole,
} from '../dsa/types';
import { downloadRecordsPdf } from '../utils/pdfExport';
import { LinkedListDiagram } from './LinkedListDiagram';

interface DashboardViewProps {
  role: UserRole;
  records: StudentRecord[];
  visualSnapshot: AnimationNodeSnapshot[];
  headAddress: string | null;
  listLength: number;
  recentLogs: OperationLogEntry[];
  onLogout: () => void;
  onNavigate: (page: NavPage) => void;
  onQuickInsertMode: (mode: 'beginning' | 'end' | 'after') => void;
  onRequestResetDemo: () => void;
  onDeleteByUsn: (usn: string) => void;
}

const RGB_BAR_CLASSES = [
  'bg-[rgb(220,38,38)]',
  'bg-[rgb(22,163,74)]',
  'bg-[rgb(37,99,235)]',
];

function getBarHeightClass(count: number, maxCount: number): string {
  if (count === 0) return 'h-2';
  const ratio = count / maxCount;
  if (ratio >= 0.9) return 'h-32';
  if (ratio >= 0.75) return 'h-28';
  if (ratio >= 0.6) return 'h-24';
  if (ratio >= 0.45) return 'h-20';
  if (ratio >= 0.3) return 'h-14';
  if (ratio >= 0.15) return 'h-10';
  return 'h-6';
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  role,
  records,
  visualSnapshot,
  headAddress,
  listLength,
  recentLogs,
  onLogout,
  onNavigate,
  onQuickInsertMode,
  onRequestResetDemo,
  onDeleteByUsn,
}) => {
  const stats = useMemo(() => {
    const semesters = new Set<number>();
    const departments = new Set<string>();
    const semCounts = Array.from({ length: 8 }, (_, idx) => ({
      semester: idx + 1,
      count: 0,
    }));

    for (const r of records) {
      semesters.add(r.semester);
      departments.add(r.department);
      if (r.semester >= 1 && r.semester <= 8) {
        semCounts[r.semester - 1].count += 1;
      }
    }

    const maxSemCount = Math.max(1, ...semCounts.map((s) => s.count));
    return {
      totalStudents: records.length,
      activeSemesters: semesters.size,
      totalDepartments: departments.size,
      semCounts,
      maxSemCount,
    };
  }, [records]);

  return (
    <div className="space-y-6">
      {/* Institution Header Banner (blended into page RGB background) */}
      <div className="pb-4 border-b border-slate-400/35 flex items-center justify-center overflow-hidden">
        <img
          src="/assets/aistudio/GC-Meeting_1f899a9d.png"
          alt="BGS College of Engineering and Technology — Approved by AICTE, New Delhi and Affiliated to VTU, Belagavi"
          referrerPolicy="no-referrer"
          className="w-full max-w-4xl h-auto max-h-28 object-contain mix-blend-multiply"
        />
      </div>

      {/* Page Header & Quick Actions */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Singly Linked List Overview
          </h1>
          <p className="mt-1 text-sm text-slate-700">
            Real-time pointer structure, semester distribution, and student node telemetry.
          </p>
        </div>

        {role === 'teacher' ? (
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onQuickInsertMode('beginning')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-[rgb(37,99,235)] text-white hover:bg-[rgb(29,78,216)] transition-colors whitespace-nowrap"
            >
              <Plus className="h-3.5 w-3.5" />
              Insert at Beginning
            </button>
            <button
              type="button"
              onClick={() => onQuickInsertMode('end')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              <UserPlus className="h-3.5 w-3.5" />
              Insert at End
            </button>
            <button
              type="button"
              onClick={() => onQuickInsertMode('after')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 transition-colors whitespace-nowrap"
            >
              Insert After Name
            </button>
            <button
              type="button"
              onClick={() => onNavigate('delete')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-white text-[rgb(220,38,38)] border border-slate-200 hover:bg-red-50 transition-colors whitespace-nowrap"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete Student
            </button>
            <button
              type="button"
              onClick={() => downloadRecordsPdf(records)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-[rgb(22,163,74)] text-white hover:bg-[rgb(21,128,61)] transition-colors whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" />
              Download PDF
            </button>
            <button
              type="button"
              onClick={onRequestResetDemo}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 transition-colors whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Demo Data
            </button>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('records')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-[rgb(37,99,235)] text-white hover:bg-[rgb(29,78,216)] transition-colors whitespace-nowrap"
            >
              <Table2 className="h-3.5 w-3.5" />
              View All Records
            </button>
            <button
              type="button"
              onClick={() => downloadRecordsPdf(records)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-[rgb(22,163,74)] text-white hover:bg-[rgb(21,128,61)] transition-colors whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" />
              Download PDF
            </button>
            <button
              type="button"
              onClick={() => onNavigate('semester')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 transition-colors whitespace-nowrap"
            >
              <Filter className="h-3.5 w-3.5" />
              Filter by Semester
            </button>
            <button
              type="button"
              onClick={() => onNavigate('c-code')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-white text-[rgb(220,38,38)] border border-slate-200 hover:bg-red-50 transition-colors whitespace-nowrap"
            >
              <Code2 className="h-3.5 w-3.5" />
              C Source & PDF
            </button>
          </div>
        )}
      </div>

      {/* 4 RGB KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-xl bg-white border border-[rgb(191,219,254)] p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-600">Total Students</p>
            <div className="h-8 w-8 rounded-lg bg-[rgb(219,234,254)] text-[rgb(29,78,216)] flex items-center justify-center">
              <Users className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2 text-3xl font-bold text-slate-900 tabular-nums">
            {stats.totalStudents}
          </p>
          <p className="mt-1 text-xs text-slate-500">Active records in heap chain</p>
        </div>

        <div className="rounded-xl bg-white border border-[rgb(187,247,208)] p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-600">Total Semesters</p>
            <div className="h-8 w-8 rounded-lg bg-[rgb(220,252,231)] text-[rgb(21,128,61)] flex items-center justify-center">
              <Layers className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2 text-3xl font-bold text-slate-900 tabular-nums">
            {stats.activeSemesters}
            <span className="text-sm font-medium text-slate-400"> / 8</span>
          </p>
          <p className="mt-1 text-xs text-slate-500">Distinct semesters represented</p>
        </div>

        <div className="rounded-xl bg-white border border-[rgb(254,202,202)] p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-600">Total Departments</p>
            <div className="h-8 w-8 rounded-lg bg-[rgb(254,226,226)] text-[rgb(185,28,28)] flex items-center justify-center">
              <Building2 className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2 text-3xl font-bold text-slate-900 tabular-nums">
            {stats.totalDepartments}
          </p>
          <p className="mt-1 text-xs text-slate-500">Engineering branches enrolled</p>
        </div>

        <div className="rounded-xl bg-white border border-slate-200 p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-600">Linked List Length</p>
            <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-[rgb(220,38,38)] via-[rgb(22,163,74)] to-[rgb(37,99,235)] text-white flex items-center justify-center">
              <GitCommitHorizontal className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2 text-3xl font-bold text-slate-900 tabular-nums font-mono">
            {listLength}
          </p>
          <p className="mt-1 text-xs text-slate-500 font-mono truncate">
            HEAD = {headAddress ?? 'NULL'}
          </p>
        </div>
      </div>

      {/* Live Linked List Preview */}
      <section className="rounded-xl bg-white border border-slate-200 p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Live Linked List Preview
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Direct pointer chain from HEAD to NULL · Click any node to open the full visualizer
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('visualizer')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[rgb(37,99,235)] hover:text-[rgb(29,78,216)] whitespace-nowrap"
          >
            Open Full Visualizer
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <LinkedListDiagram
          nodes={visualSnapshot}
          headAddress={headAddress}
          compact
          onSelectNode={() => onNavigate('visualizer')}
        />
      </section>

      {/* Middle Row: Semester Distribution Chart + Recent Operations */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Semester Distribution */}
        <section className="lg:col-span-7 rounded-xl bg-white border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Semester Distribution
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Student count across Semesters 1 through 8 via O(n) traversal
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('semester')}
              className="text-xs font-semibold text-[rgb(37,99,235)] hover:text-[rgb(29,78,216)] whitespace-nowrap"
            >
              Filter by Semester
            </button>
          </div>

          <div className="grid grid-cols-8 gap-3 items-end h-44 pt-4 border-b border-slate-200 pb-3">
            {stats.semCounts.map((item, idx) => {
              const barColor =
                item.count > 0 ? RGB_BAR_CLASSES[idx % RGB_BAR_CLASSES.length] : 'bg-slate-100';
              const barHeight = getBarHeightClass(item.count, stats.maxSemCount);
              return (
                <div key={item.semester} className="flex flex-col items-center justify-end h-full gap-2">
                  <span className="text-xs font-mono font-semibold text-slate-700 tabular-nums">
                    {item.count}
                  </span>
                  <div className="w-full max-w-[36px] flex-1 flex items-end">
                    <div
                      className={`w-full rounded-t-md transition-all duration-300 ${barColor} ${barHeight}`}
                      title={`Semester ${item.semester}: ${item.count} student(s)`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <div className="grid grid-cols-8 gap-3 pt-2 text-center">
            {stats.semCounts.map((item) => (
              <span key={item.semester} className="text-xs font-medium text-slate-500 tabular-nums">
                S{item.semester}
              </span>
            ))}
          </div>
        </section>

        {/* Recent Pointer Operations */}
        <section className="lg:col-span-5 rounded-xl bg-white border border-slate-200 p-6 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Recent Operations
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Pointer mutations and traversal history
              </p>
            </div>
            <span className="text-xs text-slate-500 tabular-nums">
              {recentLogs.length} events
            </span>
          </div>

          {recentLogs.length === 0 ? (
            <div className="flex-1 flex items-center justify-center py-8 text-center">
              <p className="text-sm text-slate-500">
                No operations logged yet. Insert, search, or delete a node to track pointer updates.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 overflow-y-auto max-h-56">
              {recentLogs.slice(0, 6).map((log) => (
                <div key={log.id} className="py-2.5 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-xs font-semibold ${
                        log.status === 'error'
                          ? 'text-[rgb(220,38,38)]'
                          : log.status === 'success'
                            ? 'text-[rgb(21,128,61)]'
                            : 'text-[rgb(37,99,235)]'
                      }`}
                    >
                      {log.label}
                    </span>
                    <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                      {log.complexity} · {log.nodesTraversed} visited
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-0.5 line-clamp-1">{log.summary}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Student Records Table Preview */}
      <section className="rounded-xl bg-white border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Student Records (HEAD → NULL Order)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Showing {records.length} record(s) traversed directly from head
            </p>
          </div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => downloadRecordsPdf(records)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[rgb(21,128,61)] hover:text-[rgb(22,101,52)] whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" />
              Export PDF
            </button>
            <button
              type="button"
              onClick={() => onNavigate('records')}
              className="text-xs font-semibold text-[rgb(37,99,235)] hover:text-[rgb(29,78,216)] whitespace-nowrap"
            >
              View All & Sort Options
            </button>
          </div>
        </div>

        {records.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <p className="text-sm font-medium text-slate-700">
              Linked list is currently empty (HEAD = NULL).
            </p>
            <p className="text-xs text-slate-500">
              {role === 'teacher'
                ? 'Add a student node or restore the sample engineering dataset.'
                : 'No student records have been added yet. Sign in via Teacher Login to insert records.'}
            </p>
            {role === 'teacher' ? (
              <div className="flex items-center justify-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onQuickInsertMode('beginning')}
                  className="px-4 py-2 rounded-lg text-xs font-semibold bg-[rgb(37,99,235)] text-white hover:bg-[rgb(29,78,216)] transition-colors"
                >
                  Insert First Student
                </button>
                <button
                  type="button"
                  onClick={onRequestResetDemo}
                  className="px-4 py-2 rounded-lg text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors"
                >
                  Restore Demo Data
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={onLogout}
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800 transition-colors"
              >
                Teacher Login
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-6">Pos</th>
                  <th className="py-3 px-4">USN</th>
                  <th className="py-3 px-4">Student Name</th>
                  <th className="py-3 px-4">Semester</th>
                  <th className="py-3 px-4">Department</th>
                  <th className="py-3 px-4">Node Address</th>
                  <th className="py-3 px-4">Next Pointer</th>
                  {role === 'teacher' && <th className="py-3 px-6 text-right">Action</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {records.slice(0, 6).map((student) => (
                  <tr key={student.usn} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-6 font-mono text-xs text-slate-500 tabular-nums">
                      #{student.position}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs font-semibold text-[rgb(37,99,235)] tabular-nums">
                      {student.usn}
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-900">{student.name}</td>
                    <td className="py-3 px-4 text-slate-700 tabular-nums">Sem {student.semester}</td>
                    <td className="py-3 px-4 text-slate-700">{student.department}</td>
                    <td className="py-3 px-4 font-mono text-xs text-slate-500 tabular-nums">
                      {student.address}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-slate-600 tabular-nums">
                      {student.nextAddress ?? 'NULL'}
                    </td>
                    {role === 'teacher' && (
                      <td className="py-3 px-6 text-right">
                        <button
                          type="button"
                          onClick={() => onDeleteByUsn(student.usn)}
                          className="text-xs font-medium text-[rgb(220,38,38)] hover:text-[rgb(185,28,28)] transition-colors"
                        >
                          Delete
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
