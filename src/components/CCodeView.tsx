import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, Terminal } from 'lucide-react';
import { C_COMPLEXITY_TABLE, C_SAMPLE_IO, C_SOURCE_CODE } from '../data/cProgramSource';
import { downloadCCodePdf } from '../utils/pdfExport';

const C_KEYWORDS = new Set([
  'struct',
  'int',
  'char',
  'void',
  'const',
  'size_t',
  'unsigned',
  'if',
  'else',
  'while',
  'do',
  'for',
  'switch',
  'case',
  'default',
  'break',
  'continue',
  'return',
  'sizeof',
  'NULL',
]);

const C_FUNCTIONS = new Set([
  'printf',
  'scanf',
  'fgets',
  'getchar',
  'malloc',
  'free',
  'strlen',
  'strncpy',
  'tolower',
  'createNode',
  'insertBeginning',
  'insertEnd',
  'display',
  'displaySemester',
  'insertAfterName',
  'deleteStudent',
  'searchStudent',
  'freeList',
  'readStudentInput',
  'trimNewline',
  'equalsIgnoreCase',
  'isDuplicateUSN',
  'main',
]);

function highlightCLine(line: string): React.ReactNode {
  const trimmed = line.trim();
  if (trimmed.startsWith('#')) {
    return <span className="text-fuchsia-400">{line}</span>;
  }
  if (trimmed.startsWith('/*') || trimmed.startsWith('*') || trimmed.startsWith('*/')) {
    return <span className="text-slate-400 italic">{line}</span>;
  }

  // Tokenize strings, comments, identifiers, numbers cleanly without raw HTML injection
  const tokens = line.split(/(\/\/.*$|\/\*.*?\*\/|"(?:\\.|[^"])*"|\b[A-Za-z_]\w*\b|\b\d+\b)/g);

  return tokens.map((token, idx) => {
    if (!token) return null;
    if (token.startsWith('/*') || token.startsWith('//')) {
      return (
        <span key={idx} className="text-slate-400 italic">
          {token}
        </span>
      );
    }
    if (token.startsWith('"')) {
      return (
        <span key={idx} className="text-emerald-300">
          {token}
        </span>
      );
    }
    if (C_KEYWORDS.has(token)) {
      return (
        <span key={idx} className="text-sky-400 font-semibold">
          {token}
        </span>
      );
    }
    if (C_FUNCTIONS.has(token)) {
      return (
        <span key={idx} className="text-amber-300">
          {token}
        </span>
      );
    }
    if (/^\d+$/.test(token)) {
      return (
        <span key={idx} className="text-cyan-300">
          {token}
        </span>
      );
    }
    return <span key={idx}>{token}</span>;
  });
}

export const CCodeView: React.FC = () => {
  const [copied, setCopied] = useState(false);

  const lines = useMemo(() => C_SOURCE_CODE.split('\n'), []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(C_SOURCE_CODE);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback copy via textarea
      const el = document.createElement('textarea');
      el.value = C_SOURCE_CODE;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownloadPdf = () => {
    downloadCCodePdf();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            C Program Source Code
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Complete GCC-compilable C implementation using struct student, malloc(), free(), and pointer manipulation.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-white text-slate-800 border border-slate-200 hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy Code
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleDownloadPdf}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-blue-600 text-white hover:bg-blue-700 transition-colors whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            Download PDF
          </button>
        </div>
      </div>

      {/* Compilation Note */}
      <div className="rounded-xl bg-white border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-2.5 text-xs text-slate-700">
          <Terminal className="h-4 w-4 text-blue-600 shrink-0" />
          <span>
            Save as <code className="font-mono">student_linked_list.c</code> via Copy Code to compile locally in GCC (this browser preview runs the TypeScript engine rather than a native C compiler):
          </span>
        </div>
        <code className="font-mono text-xs bg-slate-900 text-cyan-300 px-3 py-1.5 rounded-lg whitespace-nowrap">
          gcc student_linked_list.c -o student_sll && ./student_sll
        </code>
      </div>

      {/* Syntax-Highlighted Code Block */}
      <section className="rounded-xl bg-slate-950 border border-slate-800 overflow-hidden shadow-sm">
        <div className="px-4 py-2.5 bg-slate-900 border-b border-slate-800 flex items-center justify-between text-xs text-slate-400">
          <span className="font-mono font-medium text-slate-200">student_linked_list.c</span>
          <span className="font-mono tabular-nums">{lines.length} lines · ISO C</span>
        </div>
        <div className="sll-scroll overflow-x-auto max-h-[560px] p-4 font-mono text-xs leading-6 text-slate-100">
          <table className="w-full border-collapse">
            <tbody>
              {lines.map((line, idx) => (
                <tr key={idx} className="hover:bg-slate-900/70">
                  <td className="select-none pr-4 text-right text-slate-600 tabular-nums w-10 align-top">
                    {idx + 1}
                  </td>
                  <td className="whitespace-pre align-top">{highlightCLine(line)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Bottom Grid: Complexity Table + Sample Input & Output */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-6 rounded-xl bg-white border border-slate-200 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200">
            <h2 className="text-base font-semibold text-slate-900">
              C Function Time & Space Complexity
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="py-2.5 px-5">Function</th>
                  <th className="py-2.5 px-3">Time</th>
                  <th className="py-2.5 px-5">Pointer Behavior</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {C_COMPLEXITY_TABLE.map((row) => (
                  <tr key={row.operation}>
                    <td className="py-2.5 px-5 font-mono font-semibold text-slate-900">
                      {row.operation}
                    </td>
                    <td className="py-2.5 px-3 font-mono font-semibold text-blue-700 tabular-nums">
                      {row.time}
                    </td>
                    <td className="py-2.5 px-5 text-slate-600">{row.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="lg:col-span-6 rounded-xl bg-white border border-slate-200 overflow-hidden flex flex-col">
          <div className="px-5 py-4 border-b border-slate-200">
            <h2 className="text-base font-semibold text-slate-900">
              Sample Console Input & Output
            </h2>
          </div>
          <pre className="flex-1 p-5 bg-slate-900 text-emerald-300 font-mono text-xs leading-relaxed overflow-x-auto">
            {C_SAMPLE_IO}
          </pre>
        </section>
      </div>
    </div>
  );
};
