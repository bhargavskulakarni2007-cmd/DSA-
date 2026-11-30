import React, { useState } from 'react';
import { Search, StepForward, Trash2 } from 'lucide-react';
import { OperationResult, StudentRecord, UserRole } from '../dsa/types';

interface SearchViewProps {
  role: UserRole;
  totalLength: number;
  onSearch: (query: string, goToVisualizer: boolean) => OperationResult;
  onDeleteByUsn: (usn: string) => void;
}

export const SearchView: React.FC<SearchViewProps> = ({
  role,
  totalLength,
  onSearch,
  onDeleteByUsn,
}) => {
  const [query, setQuery] = useState('');
  const [result, setResult] = useState<OperationResult | null>(null);

  const handleSearch = (e: React.FormEvent, goToVisualizer: boolean) => {
    e.preventDefault();
    const res = onSearch(query, goToVisualizer);
    setResult(res);
  };

  const matches: StudentRecord[] = result?.matchedRecords ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
          Search Student Records
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Linear sequential traversal from HEAD to NULL matching USN, Student Name, or Department in O(n) time.
        </p>
      </div>

      <form
        onSubmit={(e) => handleSearch(e, false)}
        className="rounded-xl bg-white border border-slate-200 p-6 space-y-4"
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-7">
            <label htmlFor="search-input" className="block text-xs font-semibold text-slate-800 mb-1.5">
              Search Query (USN, Name, or Department)
            </label>
            <div className="relative">
              <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="search-input"
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="e.g. 1BG23CS001, Aarav, or CSE"
                className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
          </div>

          <div className="md:col-span-5 flex flex-wrap gap-2.5">
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold bg-blue-600 text-white hover:bg-blue-700 transition-colors whitespace-nowrap"
            >
              <Search className="h-4 w-4" />
              Search List
            </button>
            <button
              type="button"
              onClick={(e) => handleSearch(e, true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold bg-slate-900 text-white hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              <StepForward className="h-4 w-4" />
              Step-by-Step Search
            </button>
          </div>
        </div>

        <div className="text-xs text-slate-500 flex flex-wrap items-center gap-2">
          <span>Current Linked List Length:</span>
          <span className="font-mono font-semibold text-slate-800 tabular-nums">{totalLength}</span>
          <span aria-hidden="true">·</span>
          <span>Worst-case comparisons: {totalLength}</span>
        </div>
      </form>

      {result && (
        <section className="rounded-xl bg-white border border-slate-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Search Results</h2>
              <p className="text-xs text-slate-600 mt-0.5">{result.message}</p>
            </div>
            <span className="font-mono text-xs text-slate-600 tabular-nums">
              Nodes traversed: {result.nodesTraversed} · {result.complexity}
            </span>
          </div>

          {!result.success ? (
            <div className="p-8 text-center text-sm text-red-700">{result.message}</div>
          ) : matches.length === 0 ? (
            <div className="p-10 text-center space-y-1.5">
              <p className="text-sm font-semibold text-slate-800">No Matching Student Found</p>
              <p className="text-xs text-slate-500">
                Traversed {result.nodesTraversed} node(s) from HEAD to NULL with 0 matches.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                    <th className="py-3 px-6">Position</th>
                    <th className="py-3 px-4">USN</th>
                    <th className="py-3 px-4">Student Name</th>
                    <th className="py-3 px-4">Semester</th>
                    <th className="py-3 px-4">Department</th>
                    <th className="py-3 px-4">Node Addr</th>
                    {role === 'teacher' && <th className="py-3 px-6 text-right">Action</th>}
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
                      <td className="py-3 px-4 font-mono text-xs text-slate-500 tabular-nums">
                        {student.address}
                      </td>
                      {role === 'teacher' && (
                        <td className="py-3 px-6 text-right">
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteByUsn(student.usn);
                              setResult(null);
                            }}
                            className="inline-flex items-center gap-1 text-xs font-medium text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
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
      )}
    </div>
  );
};
