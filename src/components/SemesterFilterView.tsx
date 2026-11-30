import React, { useMemo, useState } from 'react';
import { Download, Filter, StepForward } from 'lucide-react';
import { OperationResult, StudentRecord } from '../dsa/types';
import { downloadRecordsPdf } from '../utils/pdfExport';

interface SemesterFilterViewProps {
  onFilterSemester: (semester: number, goToVisualizer: boolean) => OperationResult;
  listVersion: number;
}

export const SemesterFilterView: React.FC<SemesterFilterViewProps> = ({
  onFilterSemester,
  listVersion,
}) => {
  const [selectedSemester, setSelectedSemester] = useState<number>(3);

  const filterResult = useMemo(() => {
    void listVersion;
    return onFilterSemester(selectedSemester, false);
  }, [selectedSemester, listVersion, onFilterSemester]);

  const matches: StudentRecord[] = filterResult.matchedRecords ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Display by Semester
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Operation 4: Traverses the complete linked list from HEAD to NULL and collects students matching Semester 1–8.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => downloadRecordsPdf(matches, `Semester ${selectedSemester}`)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-[rgb(22,163,74)] text-white hover:bg-[rgb(21,128,61)] transition-colors whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            Download PDF
          </button>
          <button
            type="button"
            onClick={() => onFilterSemester(selectedSemester, true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            <StepForward className="h-3.5 w-3.5" />
            Step-by-Step Traverse Sem {selectedSemester}
          </button>
        </div>
      </div>

      {/* Semester Selector Card */}
      <div className="rounded-xl bg-white border border-slate-200 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <Filter className="h-4 w-4 text-blue-600" />
            <span>Select Semester (1 to 8)</span>
          </div>

          <select
            value={selectedSemester}
            onChange={(e) => setSelectedSemester(Number(e.target.value))}
            aria-label="Semester dropdown"
            className="px-3 py-1.5 text-sm rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 sm:w-44"
          >
            {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
              <option key={s} value={s}>
                Semester {s}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
            <button
              key={sem}
              type="button"
              onClick={() => setSelectedSemester(sem)}
              className={`py-2.5 px-3 rounded-lg text-xs font-semibold transition-colors tabular-nums ${
                selectedSemester === sem
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Sem {sem}
            </button>
          ))}
        </div>
      </div>

      {/* Matching Results */}
      <section className="rounded-xl bg-white border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Semester {selectedSemester} Students
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">{filterResult.message}</p>
          </div>
          <div className="text-xs font-mono text-slate-600 tabular-nums">
            Matching: <strong className="text-slate-900">{matches.length}</strong> · Traversed:{' '}
            {filterResult.nodesTraversed}
          </div>
        </div>

        {matches.length === 0 ? (
          <div className="p-12 text-center space-y-1.5">
            <p className="text-sm font-semibold text-slate-900">
              No student records match Semester {selectedSemester}
            </p>
            <p className="text-xs text-slate-500">
              Traversed {filterResult.nodesTraversed} node(s) in the linked list and found 0 matching students.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-6">Node Pos</th>
                  <th className="py-3 px-4">USN</th>
                  <th className="py-3 px-4">Student Name</th>
                  <th className="py-3 px-4">Semester</th>
                  <th className="py-3 px-4">Department</th>
                  <th className="py-3 px-6">Memory Address</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {matches.map((student) => (
                  <tr key={student.usn} className="hover:bg-slate-50">
                    <td className="py-3 px-6 font-mono text-xs text-slate-500 tabular-nums">
                      #{student.position}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs font-semibold text-blue-700 tabular-nums">
                      {student.usn}
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-900">{student.name}</td>
                    <td className="py-3 px-4 text-slate-700 tabular-nums">
                      Semester {student.semester}
                    </td>
                    <td className="py-3 px-4 text-slate-700">{student.department}</td>
                    <td className="py-3 px-6 font-mono text-xs text-slate-500 tabular-nums">
                      {student.address}
                    </td>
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
