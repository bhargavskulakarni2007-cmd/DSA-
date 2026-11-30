import React, { useMemo, useState } from 'react';
import { ArrowUpDown, Download, Eye, Info, Plus, RotateCcw, Search, Trash2 } from 'lucide-react';
import { NavPage, StudentRecord, UserRole } from '../dsa/types';
import { downloadRecordsPdf } from '../utils/pdfExport';

interface RecordsViewProps {
  role: UserRole;
  records: StudentRecord[];
  globalSearch: string;
  onGlobalSearchChange: (value: string) => void;
  onDeleteByUsn: (usn: string) => void;
  onRequestClearList: () => void;
  onRequestResetDemo: () => void;
  onNavigate: (page: NavPage) => void;
}

type SortMode = 'linked-list' | 'name-asc' | 'usn-asc' | 'semester-asc';

export const RecordsView: React.FC<RecordsViewProps> = ({
  role,
  records,
  globalSearch,
  onGlobalSearchChange,
  onDeleteByUsn,
  onRequestClearList,
  onRequestResetDemo,
  onNavigate,
}) => {
  const [semesterFilter, setSemesterFilter] = useState<string>('all');
  const [sortMode, setSortMode] = useState<SortMode>('linked-list');

  const displayedRecords = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    const filtered = records.filter((rec) => {
      const matchesSem =
        semesterFilter === 'all' || rec.semester === Number(semesterFilter);
      const matchesQuery =
        !q ||
        rec.usn.toLowerCase().includes(q) ||
        rec.name.toLowerCase().includes(q) ||
        rec.department.toLowerCase().includes(q);
      return matchesSem && matchesQuery;
    });

    if (sortMode === 'linked-list') {
      return filtered;
    }

    // Create a display-only sorted projection without altering the SinglyLinkedList pointers
    const copy = [...filtered];
    if (sortMode === 'name-asc') {
      copy.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortMode === 'usn-asc') {
      copy.sort((a, b) => a.usn.localeCompare(b.usn));
    } else if (sortMode === 'semester-asc') {
      copy.sort((a, b) => a.semester - b.semester || a.name.localeCompare(b.name));
    }
    return copy;
  }, [records, globalSearch, semesterFilter, sortMode]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            All Student Records
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Operation 3: Traversed sequentially from HEAD to NULL · Total records:{' '}
            <span className="font-semibold text-slate-900 tabular-nums">{records.length}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {role === 'teacher' && (
            <button
              type="button"
              onClick={() => onNavigate('insert')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-blue-600 text-white hover:bg-blue-700 transition-colors whitespace-nowrap"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Student
            </button>
          )}
          <button
            type="button"
            onClick={() => downloadRecordsPdf(displayedRecords)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-[rgb(22,163,74)] text-white hover:bg-[rgb(21,128,61)] transition-colors whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            Download PDF
          </button>
          {role === 'teacher' && (
            <>
              <button
                type="button"
                onClick={onRequestResetDemo}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 transition-colors whitespace-nowrap"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Demo
              </button>
              {records.length > 0 && (
                <button
                  type="button"
                  onClick={onRequestClearList}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-white text-red-700 border border-slate-200 hover:bg-red-50 transition-colors whitespace-nowrap"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Clear List
                </button>
              )}
            </>
          )}
        </div>
      </div>

      {/* Filter & Display-Only Sort Bar */}
      <div className="rounded-xl bg-white border border-slate-200 p-4 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={globalSearch}
              onChange={(e) => onGlobalSearchChange(e.target.value)}
              placeholder="Search by USN, Name, or Department..."
              aria-label="Search student records"
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={semesterFilter}
              onChange={(e) => setSemesterFilter(e.target.value)}
              aria-label="Filter by semester"
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
            >
              <option value="all">All Semesters (1–8)</option>
              {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
                <option key={sem} value={String(sem)}>
                  Semester {sem}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-4 relative">
            <ArrowUpDown className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={sortMode}
              onChange={(e) => setSortMode(e.target.value as SortMode)}
              aria-label="Display sort order"
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
            >
              <option value="linked-list">Original Linked List Order (HEAD → NULL)</option>
              <option value="name-asc">Display Sort: Name Ascending</option>
              <option value="usn-asc">Display Sort: USN Ascending</option>
              <option value="semester-asc">Display Sort: Semester Ascending</option>
            </select>
          </div>
        </div>

        {sortMode !== 'linked-list' && (
          <div className="flex items-center gap-2 text-xs text-blue-800 bg-blue-50 border border-blue-200 rounded-lg px-3 py-2">
            <Info className="h-4 w-4 shrink-0 text-blue-600" />
            <span>
              Display-only sorting active. The underlying Singly Linked List pointers (HEAD → NEXT) remain untouched in memory.
            </span>
          </div>
        )}
      </div>

      {/* Table */}
      <div className="rounded-xl bg-white border border-slate-200 overflow-hidden">
        {records.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <p className="text-base font-semibold text-slate-900">
              Linked List is Empty (HEAD = NULL)
            </p>
            <p className="text-sm text-slate-500 max-w-md mx-auto">
              {role === 'teacher'
                ? 'There are currently 0 student nodes in memory. Insert a new student node or restore the demo dataset.'
                : 'There are currently 0 student records published. Please ask a teacher to insert student records.'}
            </p>
            {role === 'teacher' && (
              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('insert')}
                  className="px-4 py-2 rounded-lg text-sm font-semibold bg-blue-600 text-white hover:bg-blue-700 transition-colors"
                >
                  Insert Student
                </button>
                <button
                  type="button"
                  onClick={onRequestResetDemo}
                  className="px-4 py-2 rounded-lg text-sm font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors"
                >
                  Reset Demo Data
                </button>
              </div>
            )}
          </div>
        ) : displayedRecords.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <p className="text-base font-semibold text-slate-900">
              No matching student records found
            </p>
            <p className="text-sm text-slate-500">
              Adjust your search query or semester filter to view records.
            </p>
            <button
              type="button"
              onClick={() => {
                onGlobalSearchChange('');
                setSemesterFilter('all');
              }}
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="py-3.5 px-5">List Pos</th>
                  <th className="py-3.5 px-4">USN</th>
                  <th className="py-3.5 px-4">Name</th>
                  <th className="py-3.5 px-4">Semester</th>
                  <th className="py-3.5 px-4">Department</th>
                  <th className="py-3.5 px-4">Node Addr</th>
                  <th className="py-3.5 px-4">NEXT Pointer</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {displayedRecords.map((student) => (
                  <tr key={student.usn} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-5 font-mono text-xs text-slate-500 tabular-nums">
                      Node #{student.position}
                      {student.position === 1 && (
                        <span className="ml-1.5 text-[11px] font-semibold text-slate-900">
                          (HEAD)
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs font-semibold text-blue-700 tabular-nums">
                      {student.usn}
                    </td>
                    <td className="py-3.5 px-4 font-medium text-slate-900">{student.name}</td>
                    <td className="py-3.5 px-4 text-slate-700 tabular-nums">
                      Semester {student.semester}
                    </td>
                    <td className="py-3.5 px-4 text-slate-700">{student.department}</td>
                    <td className="py-3.5 px-4 font-mono text-xs text-slate-500 tabular-nums">
                      {student.address}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-slate-700 tabular-nums">
                      {student.nextAddress ?? 'NULL'}
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <div className="inline-flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => onNavigate('visualizer')}
                          className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Visualize
                        </button>
                        {role === 'teacher' && (
                          <button
                            type="button"
                            onClick={() => onDeleteByUsn(student.usn)}
                            className="inline-flex items-center gap-1 text-xs font-medium text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
