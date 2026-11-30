import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  Code2,
  Download,
  Filter,
  GitBranch,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  Palette,
  PlusCircle,
  RotateCcw,
  Search,
  ShieldCheck,
  Table2,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { SAMPLE_STUDENTS, SinglyLinkedList } from './dsa/SinglyLinkedList';
import { RGB_THEMES, RGB_THEME_LIST } from './dsa/rgbThemes';
import {
  AnimationStep,
  NavPage,
  NodeVisualState,
  OperationLogEntry,
  OperationResult,
  OperationType,
  RgbThemeId,
  StudentRecordInput,
  UserRole,
} from './dsa/types';
import { downloadRecordsPdf } from './utils/pdfExport';
import { ConfirmModal } from './components/ConfirmModal';
import { ToastBanner, ToastMessage } from './components/ToastBanner';
import { AuthSession, LoginView } from './components/LoginView';
import { DashboardView } from './components/DashboardView';
import { RecordsView } from './components/RecordsView';
import { VisualizerView } from './components/VisualizerView';
import { InsertView } from './components/InsertView';
import { SearchView } from './components/SearchView';
import { SemesterFilterView } from './components/SemesterFilterView';
import { DeleteView } from './components/DeleteView';
import { CCodeView } from './components/CCodeView';

const STORAGE_KEY = 'srms_sll_records_v1';
const SESSION_KEY = 'srms_auth_session_v1';
const RGB_THEME_KEY = 'srms_rgb_theme_v1';

interface SidebarItem {
  id: NavPage;
  label: string;
  Icon: React.ComponentType<{ className?: string }>;
  teacherOnly?: boolean;
}

const SIDEBAR_ITEMS: SidebarItem[] = [
  { id: 'dashboard', label: 'Dashboard', Icon: LayoutDashboard },
  { id: 'records', label: 'Student Records', Icon: Table2 },
  { id: 'visualizer', label: 'Linked List Visualizer', Icon: GitBranch },
  { id: 'insert', label: 'Insert Student', Icon: PlusCircle, teacherOnly: true },
  { id: 'search', label: 'Search Student', Icon: Search },
  { id: 'semester', label: 'Semester Filter', Icon: Filter },
  { id: 'delete', label: 'Delete Student', Icon: Trash2, teacherOnly: true },
  { id: 'c-code', label: 'C Source Code', Icon: Code2 },
];

function createInitialLinkedList(): SinglyLinkedList {
  const list = new SinglyLinkedList();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw !== null) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        list.loadFromRecords(parsed);
        return list;
      }
    }
  } catch {
    // Fall back to sample records if localStorage is unavailable or malformed
  }
  list.loadFromRecords(SAMPLE_STUDENTS);
  return list;
}

function readSavedSession(): AuthSession | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthSession;
    if (parsed && (parsed.role === 'student' || parsed.role === 'teacher') && parsed.displayName) {
      return parsed;
    }
  } catch {
    // Ignore malformed sessionStorage
  }
  return null;
}

function readSavedRgbTheme(): RgbThemeId {
  try {
    const raw = localStorage.getItem(RGB_THEME_KEY);
    if (raw === 'rgb-classic' || raw === 'red' || raw === 'green' || raw === 'blue') {
      return raw;
    }
  } catch {
    // Ignore storage errors
  }
  return 'rgb-classic';
}

export default function App() {
  const listRef = useRef<SinglyLinkedList | null>(null);
  if (listRef.current === null) {
    listRef.current = createInitialLinkedList();
  }
  const linkedList = listRef.current;

  const [authSession, setAuthSession] = useState<AuthSession | null>(() => readSavedSession());
  const role: UserRole = authSession?.role ?? 'student';
  const [rgbTheme, setRgbTheme] = useState<RgbThemeId>(() => readSavedRgbTheme());
  const [activePage, setActivePage] = useState<NavPage>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [listVersion, setListVersion] = useState(0);
  const [insertInitialMode, setInsertInitialMode] = useState<'beginning' | 'end' | 'after'>('beginning');

  // Top bar state
  const [globalSearch, setGlobalSearch] = useState('');
  const [themeMenuOpen, setThemeMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  // Highlight state for live preview after instant operation
  const [highlightUsn, setHighlightUsn] = useState<string | undefined>(undefined);
  const [highlightState, setHighlightState] = useState<NodeVisualState>('normal');

  // Step-by-step Visualizer state
  const [activeSteps, setActiveSteps] = useState<AnimationStep[]>([]);
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [activeOperationTitle, setActiveOperationTitle] = useState('');

  // Logs & Toasts & Confirm Modals
  const [recentLogs, setRecentLogs] = useState<OperationLogEntry[]>([]);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [confirmModal, setConfirmModal] = useState<'reset-demo' | 'clear-list' | null>(null);

  const activeTheme = RGB_THEMES[rgbTheme];

  const handleRgbThemeChange = useCallback((nextTheme: RgbThemeId) => {
    setRgbTheme(nextTheme);
    setThemeMenuOpen(false);
    try {
      localStorage.setItem(RGB_THEME_KEY, nextTheme);
    } catch {
      // Ignore storage quota errors
    }
  }, []);

  const persistList = useCallback(() => {
    try {
      const records = linkedList.displayAll().map((r) => ({
        usn: r.usn,
        name: r.name,
        semester: r.semester,
        department: r.department,
      }));
      localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [linkedList]);

  useEffect(() => {
    persistList();
  }, [listVersion, persistList]);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 4200);
    return () => window.clearTimeout(id);
  }, [toast]);

  const showToast = useCallback(
    (type: ToastMessage['type'], title: string, detail?: string) => {
      setToast({ id: `${Date.now()}`, type, title, detail });
    },
    []
  );

  const appendLog = useCallback(
    (
      operation: OperationType,
      label: string,
      summary: string,
      complexity: string,
      nodesTraversed: number,
      status: OperationLogEntry['status']
    ) => {
      const entry: OperationLogEntry = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        operation,
        label,
        summary,
        complexity,
        nodesTraversed,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        status,
      };
      setRecentLogs((prev) => [entry, ...prev].slice(0, 25));
    },
    []
  );

  // Derived snapshots from the real SinglyLinkedList traversal
  const records = useMemo(() => {
    void listVersion;
    return linkedList.displayAll();
  }, [linkedList, listVersion]);

  const listLength = useMemo(() => {
    void listVersion;
    return linkedList.getLength();
  }, [linkedList, listVersion]);

  const visualSnapshot = useMemo(() => {
    void listVersion;
    return linkedList.getVisualSnapshot(highlightUsn, highlightState);
  }, [linkedList, listVersion, highlightUsn, highlightState]);

  const headAddress = linkedList.head ? linkedList.head.address : null;

  const activateStepper = useCallback(
    (title: string, steps: AnimationStep[], navigateToVisualizer: boolean) => {
      if (steps.length > 0) {
        setActiveOperationTitle(title);
        setActiveSteps(steps);
        setActiveStepIndex(0);
      }
      if (navigateToVisualizer) {
        setActivePage('visualizer');
      }
    },
    []
  );

  // Linked list operation handlers
  const handleInsertBeginning = useCallback(
    (input: StudentRecordInput, stepMode: boolean): OperationResult => {
      const result = linkedList.insertAtBeginning(input);
      if (result.success) {
        setHighlightUsn(result.affectedUsn);
        setHighlightState('inserted');
        setListVersion((v) => v + 1);
        appendLog('INSERT_BEGINNING', 'Insert at Beginning', result.message, result.complexity, result.nodesTraversed, 'success');
        showToast('success', 'Inserted at Beginning', result.message);
        if (stepMode) {
          activateStepper(`Insert at Beginning (${input.usn.trim().toUpperCase()})`, result.steps, true);
        } else {
          setActiveSteps([]);
        }
      } else {
        appendLog('INSERT_BEGINNING', 'Insert Failed', result.message, result.complexity, result.nodesTraversed, 'error');
        showToast('error', 'Validation Error', result.message);
      }
      return result;
    },
    [linkedList, appendLog, showToast, activateStepper]
  );

  const handleInsertEnd = useCallback(
    (input: StudentRecordInput, stepMode: boolean): OperationResult => {
      const result = linkedList.insertAtEnd(input);
      if (result.success) {
        setHighlightUsn(result.affectedUsn);
        setHighlightState('inserted');
        setListVersion((v) => v + 1);
        appendLog('INSERT_END', 'Insert at End', result.message, result.complexity, result.nodesTraversed, 'success');
        showToast('success', 'Appended at End', result.message);
        if (stepMode) {
          activateStepper(`Insert at End (${input.usn.trim().toUpperCase()})`, result.steps, true);
        } else {
          setActiveSteps([]);
        }
      } else {
        appendLog('INSERT_END', 'Insert Failed', result.message, result.complexity, result.nodesTraversed, 'error');
        showToast('error', 'Validation Error', result.message);
      }
      return result;
    },
    [linkedList, appendLog, showToast, activateStepper]
  );

  const handleInsertAfterName = useCallback(
    (targetName: string, input: StudentRecordInput, stepMode: boolean): OperationResult => {
      const result = linkedList.insertAfterName(targetName, input);
      if (result.success) {
        setHighlightUsn(result.affectedUsn);
        setHighlightState('inserted');
        setListVersion((v) => v + 1);
        appendLog('INSERT_AFTER_NAME', 'Insert After Name', result.message, result.complexity, result.nodesTraversed, 'success');
        showToast(
          result.warning ? 'warning' : 'success',
          'Inserted After Name',
          result.warning ? `${result.message} ${result.warning}` : result.message
        );
        if (stepMode) {
          activateStepper(`Insert After "${targetName}"`, result.steps, true);
        } else {
          setActiveSteps([]);
        }
      } else {
        appendLog('INSERT_AFTER_NAME', 'Insert After Failed', result.message, result.complexity, result.nodesTraversed, 'error');
        showToast('error', 'Insert After Name Failed', result.message);
        if (stepMode && result.steps.length > 0) {
          activateStepper(`Insert After "${targetName}"`, result.steps, true);
        }
      }
      return result;
    },
    [linkedList, appendLog, showToast, activateStepper]
  );

  const handleDeleteByUsn = useCallback(
    (usn: string, stepMode = false): OperationResult => {
      const result = linkedList.deleteByUSN(usn);
      if (result.success) {
        setHighlightUsn(undefined);
        setHighlightState('normal');
        setListVersion((v) => v + 1);
        appendLog('DELETE_USN', 'Delete by USN', result.message, result.complexity, result.nodesTraversed, 'success');
        showToast('success', 'Student Deleted', result.message);
      } else {
        appendLog('DELETE_USN', 'Delete Failed', result.message, result.complexity, result.nodesTraversed, 'error');
        showToast('error', 'Delete Failed', result.message);
      }
      if (stepMode && result.steps.length > 0) {
        activateStepper(`Delete by USN (${usn.trim().toUpperCase()})`, result.steps, true);
      } else if (!stepMode) {
        setActiveSteps([]);
      }
      return result;
    },
    [linkedList, appendLog, showToast, activateStepper]
  );

  const handleDeleteByName = useCallback(
    (name: string, stepMode = false): OperationResult => {
      const result = linkedList.deleteByName(name);
      if (result.success) {
        setHighlightUsn(undefined);
        setHighlightState('normal');
        setListVersion((v) => v + 1);
        appendLog('DELETE_NAME', 'Delete by Name', result.message, result.complexity, result.nodesTraversed, 'success');
        showToast(
          result.warning ? 'warning' : 'success',
          'Student Deleted',
          result.warning ? `${result.message} ${result.warning}` : result.message
        );
      } else {
        appendLog('DELETE_NAME', 'Delete Failed', result.message, result.complexity, result.nodesTraversed, 'error');
        showToast('error', 'Delete Failed', result.message);
      }
      if (stepMode && result.steps.length > 0) {
        activateStepper(`Delete by Name ("${name.trim()}")`, result.steps, true);
      } else if (!stepMode) {
        setActiveSteps([]);
      }
      return result;
    },
    [linkedList, appendLog, showToast, activateStepper]
  );

  const handleSearch = useCallback(
    (query: string, stepMode: boolean): OperationResult => {
      const result = linkedList.searchStudent(query);
      if (result.success) {
        if (result.matchedRecords && result.matchedRecords.length > 0) {
          setHighlightUsn(result.matchedRecords[0].usn);
          setHighlightState('searching');
        }
        appendLog('SEARCH', 'Search Student', result.message, result.complexity, result.nodesTraversed, 'info');
        if (stepMode && result.steps.length > 0) {
          activateStepper(`Search ("${query.trim()}")`, result.steps, true);
        }
      } else {
        showToast('error', 'Search Validation', result.message);
      }
      return result;
    },
    [linkedList, appendLog, showToast, activateStepper]
  );

  const handleFilterSemester = useCallback(
    (semester: number, stepMode: boolean): OperationResult => {
      const result = linkedList.displayBySemester(semester);
      if (stepMode && result.steps.length > 0) {
        appendLog('FILTER_SEMESTER', `Filter Semester ${semester}`, result.message, result.complexity, result.nodesTraversed, 'info');
        activateStepper(`Display by Semester ${semester}`, result.steps, true);
      }
      return result;
    },
    [linkedList, appendLog, activateStepper]
  );

  const confirmResetDemo = () => {
    linkedList.loadFromRecords(SAMPLE_STUDENTS);
    setHighlightUsn(undefined);
    setHighlightState('normal');
    setActiveSteps([]);
    setActiveStepIndex(0);
    setListVersion((v) => v + 1);
    setConfirmModal(null);
    appendLog('RESET', 'Reset Demo Data', 'Restored 6 sample engineering student nodes.', 'O(n)', SAMPLE_STUDENTS.length, 'info');
    showToast('info', 'Demo Data Restored', 'Linked list initialized with 6 sample student records.');
  };

  const confirmClearList = () => {
    const prevLen = linkedList.getLength();
    linkedList.clearList();
    setHighlightUsn(undefined);
    setHighlightState('normal');
    setActiveSteps([]);
    setActiveStepIndex(0);
    setListVersion((v) => v + 1);
    setConfirmModal(null);
    appendLog('CLEAR', 'Clear Linked List', 'Set HEAD = NULL and released all nodes.', 'O(1)', prevLen, 'info');
    showToast('info', 'Linked List Cleared', 'HEAD pointer is now NULL (0 records).');
  };

  const handleTopSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!globalSearch.trim()) {
      setActivePage('records');
      return;
    }
    setActivePage('records');
  };

  const navigateTo = (page: NavPage) => {
    setActivePage(page);
    setMobileMenuOpen(false);
    setThemeMenuOpen(false);
    setNotificationsOpen(false);
    setProfileOpen(false);
  };

  const handleLoginSuccess = useCallback(
    (session: AuthSession) => {
      setAuthSession(session);
      try {
        sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
      } catch {
        // Ignore storage errors
      }
      setActivePage('dashboard');
      showToast(
        'success',
        session.role === 'teacher' ? 'Teacher Login Successful' : 'Student Login Successful',
        session.role === 'teacher'
          ? `Signed in as ${session.displayName}. Insert and Delete operations unlocked.`
          : `Signed in as ${session.displayName} (${session.identifier}). Read-only access.`
      );
    },
    [showToast]
  );

  const handleLogout = useCallback(() => {
    setAuthSession(null);
    setProfileOpen(false);
    setNotificationsOpen(false);
    setThemeMenuOpen(false);
    setMobileMenuOpen(false);
    setActivePage('dashboard');
    try {
      sessionStorage.removeItem(SESSION_KEY);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const visibleSidebarItems = useMemo(
    () => SIDEBAR_ITEMS.filter((item) => role === 'teacher' || !item.teacherOnly),
    [role]
  );

  if (!authSession) {
    return (
      <>
        <LoginView
          existingStudents={records}
          rgbTheme={rgbTheme}
          onRgbThemeChange={handleRgbThemeChange}
          onLoginSuccess={handleLoginSuccess}
        />
        <ToastBanner toast={toast} onDismiss={() => setToast(null)} />
      </>
    );
  }

  return (
    <div className={`min-h-screen ${activeTheme.pageBgClass} text-slate-900 flex flex-col lg:flex-row transition-colors duration-200`}>
      {/* Mobile Sidebar Overlay */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Left Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-64 shrink-0 bg-slate-800 text-slate-100 flex flex-col border-r border-slate-700 transition-transform duration-200 lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-1 w-full bg-gradient-to-r from-[rgb(220,38,38)] via-[rgb(22,163,74)] to-[rgb(37,99,235)] shrink-0" />
        <div className="px-5 py-4 border-b border-slate-700 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => navigateTo('dashboard')}
            className="flex items-center gap-2.5 text-left"
          >
            <div className={`h-8 w-8 rounded-lg ${activeTheme.accentPillClass} text-white flex items-center justify-center shrink-0`}>
              <GitBranch className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <p className="font-display text-sm font-bold text-white leading-tight truncate">
                Student RMS
              </p>
              <p className="text-[11px] text-cyan-300 truncate">Singly Linked List</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-700"
            aria-label="Close navigation menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Authenticated User Summary */}
        <div className="px-4 py-3.5 border-b border-slate-700/80 bg-slate-900/40 space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold text-white">
            {role === 'teacher' ? (
              <ShieldCheck className="h-4 w-4 text-[rgb(74,222,128)] shrink-0" />
            ) : (
              <GraduationCap className="h-4 w-4 text-[rgb(96,165,250)] shrink-0" />
            )}
            <span className="truncate">{authSession.displayName}</span>
          </div>
          <p className="text-[11px] text-slate-300 truncate">
            {role === 'teacher' ? 'Teacher · Insert & Delete Access' : `Student · ${authSession.identifier} (View Only)`}
          </p>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1" aria-label="Primary sidebar">
          {visibleSidebarItems.map((item) => {
            const Icon = item.Icon;
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateTo(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                  active
                    ? `${activeTheme.accentPillClass} text-white shadow-xs`
                    : 'text-slate-200 hover:bg-slate-700/80 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-700 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-300">
            <span>Nodes in Memory</span>
            <span className="font-mono font-semibold text-cyan-300 tabular-nums">
              {listLength}
            </span>
          </div>
          <button
            type="button"
            onClick={() => downloadRecordsPdf(records)}
            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-[rgb(22,163,74)] text-white hover:bg-[rgb(21,128,61)] transition-colors"
          >
            <Download className="h-3.5 w-3.5" />
            Download PDF
          </button>
          {role === 'teacher' && (
            <button
              type="button"
              onClick={() => setConfirmModal('reset-demo')}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-slate-700 text-slate-100 border border-slate-600 hover:bg-slate-600 transition-colors"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Demo Data
            </button>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-slate-900/70 text-slate-200 border border-slate-700 hover:bg-slate-700 transition-colors"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top RGB Spectrum Accent Strip */}
        <div className="h-1 w-full bg-gradient-to-r from-[rgb(220,38,38)] via-[rgb(22,163,74)] to-[rgb(37,99,235)] shrink-0" />

        {/* Top Navigation Bar */}
        <header className={`sticky top-0 z-30 ${activeTheme.headerBgClass} backdrop-blur-sm border-b border-slate-300/80 px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3`}>
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="font-display text-sm sm:text-base font-bold text-slate-900 truncate">
              Student Record Management System
            </span>
          </div>

          <form
            onSubmit={handleTopSearchSubmit}
            className="hidden md:block flex-1 max-w-md"
          >
            <div className="relative">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder="Search USN, student name, or department..."
                aria-label="Global student search"
                className="w-full pl-9 pr-3 py-1.5 text-sm rounded-lg border border-slate-200 bg-white/80 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[rgb(37,99,235)]/20 focus:border-[rgb(37,99,235)]"
              />
            </div>
          </form>

          <div className="flex items-center gap-2 shrink-0 relative">
            {/* Quick PDF Download Button */}
            <button
              type="button"
              onClick={() => downloadRecordsPdf(records)}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[rgb(22,163,74)] text-white hover:bg-[rgb(21,128,61)] transition-colors whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" />
              Download PDF
            </button>

            {/* RGB Colour Theme Popover Button */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setThemeMenuOpen((prev) => !prev);
                  setNotificationsOpen(false);
                  setProfileOpen(false);
                }}
                aria-label="Choose RGB Colour theme"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 transition-colors whitespace-nowrap"
              >
                <span className={`h-3 w-3 rounded-full ${activeTheme.swatchClass}`} />
                <Palette className="h-3.5 w-3.5 text-slate-600" />
                <span className="hidden lg:inline">RGB Colour</span>
              </button>

              {themeMenuOpen && (
                <div className="absolute right-0 mt-2 w-64 rounded-xl bg-white border border-slate-200 shadow-xl p-3 z-50 space-y-2">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <span className="text-xs font-semibold text-slate-900">
                      RGB Background Colour
                    </span>
                    <span className="font-mono text-[10px] text-slate-500">
                      {activeTheme.rgbCode}
                    </span>
                  </div>
                  <div className="space-y-1">
                    {RGB_THEME_LIST.map((item) => {
                      const selected = item.id === rgbTheme;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => handleRgbThemeChange(item.id)}
                          className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs font-medium transition-colors ${
                            selected
                              ? 'bg-slate-900 text-white'
                              : 'text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          <span className="flex items-center gap-2">
                            <span className={`h-3 w-3 rounded-full ${item.swatchClass}`} />
                            {item.label}
                          </span>
                          <span className={`font-mono text-[10px] ${selected ? 'text-slate-300' : 'text-slate-400'}`}>
                            {item.rgbCode}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Notification Popover Button */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotificationsOpen((prev) => !prev);
                  setThemeMenuOpen(false);
                  setProfileOpen(false);
                }}
                aria-label="Operation history notifications"
                className="relative p-2 rounded-lg text-slate-600 hover:bg-white/80 hover:text-slate-900 transition-colors"
              >
                <Bell className="h-5 w-5" />
              </button>

              {notificationsOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-xl bg-white border border-slate-200 shadow-xl p-4 z-50 space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <span className="text-xs font-semibold text-slate-900">
                      Operation Log ({recentLogs.length})
                    </span>
                    {recentLogs.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setRecentLogs([])}
                        className="text-xs text-[rgb(37,99,235)] hover:text-[rgb(29,78,216)] font-medium"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                  {recentLogs.length === 0 ? (
                    <p className="text-xs text-slate-500 py-3 text-center">
                      No operations executed in this session yet.
                    </p>
                  ) : (
                    <div className="max-h-64 overflow-y-auto divide-y divide-slate-100">
                      {recentLogs.slice(0, 6).map((log) => (
                        <div key={log.id} className="py-2 text-xs space-y-0.5">
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-slate-900">{log.label}</span>
                            <span className="font-mono text-[11px] text-slate-400">
                              {log.timestamp}
                            </span>
                          </div>
                          <p className="text-slate-600">{log.summary}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Profile Section Button */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((prev) => !prev);
                  setThemeMenuOpen(false);
                  setNotificationsOpen(false);
                }}
                className="flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 transition-colors"
              >
                <div
                  className={`h-7 w-7 rounded-md text-white flex items-center justify-center shrink-0 ${
                    role === 'student' ? 'bg-[rgb(37,99,235)]' : 'bg-[rgb(22,163,74)]'
                  }`}
                >
                  {role === 'student' ? (
                    <User className="h-4 w-4" />
                  ) : (
                    <ShieldCheck className="h-4 w-4" />
                  )}
                </div>
                <span className="hidden sm:inline text-xs font-semibold text-slate-800 whitespace-nowrap">
                  {authSession.displayName}
                </span>
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-72 rounded-xl bg-white border border-slate-200 shadow-xl p-4 z-50 space-y-3">
                  <div className="flex items-start gap-2.5 border-b border-slate-100 pb-3">
                    <GraduationCap className="h-5 w-5 text-[rgb(37,99,235)] shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-900">
                        {authSession.displayName}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {role === 'teacher' ? 'Teacher Account (Insert & Delete)' : `Student (${authSession.identifier}) · View Only`}
                      </p>
                    </div>
                  </div>
                  <div className="text-xs text-slate-600 space-y-1">
                    <p>Persistence: Browser localStorage active</p>
                    <p className="font-mono tabular-nums">
                      HEAD: {headAddress ?? 'NULL'} · Length: {listLength}
                    </p>
                  </div>
                  {role === 'teacher' && (
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        setConfirmModal('reset-demo');
                      }}
                      className="w-full px-3 py-2 rounded-lg text-xs font-semibold bg-slate-100 text-slate-800 hover:bg-slate-200 transition-colors"
                    >
                      Reset Demo Dataset
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800 transition-colors"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    {role === 'student' ? 'Sign Out / Teacher Login' : 'Sign Out'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Active View Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {activePage === 'dashboard' && (
            <DashboardView
              role={role}
              records={records}
              visualSnapshot={visualSnapshot}
              headAddress={headAddress}
              listLength={listLength}
              recentLogs={recentLogs}
              onLogout={handleLogout}
              onNavigate={navigateTo}
              onQuickInsertMode={(mode) => {
                setInsertInitialMode(mode);
                navigateTo('insert');
              }}
              onRequestResetDemo={() => setConfirmModal('reset-demo')}
              onDeleteByUsn={(usn) => handleDeleteByUsn(usn, false)}
            />
          )}

          {activePage === 'records' && (
            <RecordsView
              role={role}
              records={records}
              globalSearch={globalSearch}
              onGlobalSearchChange={setGlobalSearch}
              onDeleteByUsn={(usn) => handleDeleteByUsn(usn, false)}
              onRequestClearList={() => setConfirmModal('clear-list')}
              onRequestResetDemo={() => setConfirmModal('reset-demo')}
              onNavigate={navigateTo}
            />
          )}

          {activePage === 'visualizer' && (
            <VisualizerView
              role={role}
              currentNodes={visualSnapshot}
              currentHeadAddress={headAddress}
              activeSteps={activeSteps}
              activeStepIndex={activeStepIndex}
              activeOperationTitle={activeOperationTitle}
              onStepIndexChange={setActiveStepIndex}
              onResetStepper={() => {
                setActiveStepIndex(0);
              }}
              onRunInsertBeginning={handleInsertBeginning}
              onRunInsertEnd={handleInsertEnd}
              onRunInsertAfterName={handleInsertAfterName}
              onRunDeleteByUsn={handleDeleteByUsn}
              onRunDeleteByName={handleDeleteByName}
              onRunSearch={handleSearch}
            />
          )}

          {activePage === 'insert' && role === 'teacher' && (
            <InsertView
              key={insertInitialMode}
              initialMode={insertInitialMode}
              existingRecords={records}
              onInsertBeginning={handleInsertBeginning}
              onInsertEnd={handleInsertEnd}
              onInsertAfterName={handleInsertAfterName}
            />
          )}

          {activePage === 'search' && (
            <SearchView
              role={role}
              totalLength={listLength}
              onSearch={handleSearch}
              onDeleteByUsn={(usn) => handleDeleteByUsn(usn, false)}
            />
          )}

          {activePage === 'semester' && (
            <SemesterFilterView
              onFilterSemester={handleFilterSemester}
              listVersion={listVersion}
            />
          )}

          {activePage === 'delete' && role === 'teacher' && (
            <DeleteView
              records={records}
              onDeleteByUsn={handleDeleteByUsn}
              onDeleteByName={handleDeleteByName}
            />
          )}

          {activePage === 'c-code' && <CCodeView />}
        </main>
      </div>

      {/* Confirmation Modals */}
      <ConfirmModal
        open={confirmModal === 'reset-demo'}
        title="Reset Demo Student Records?"
        description="This will rebuild the Singly Linked List with the 6 default sample engineering students and overwrite current localStorage records."
        confirmLabel="Reset Demo Data"
        onConfirm={confirmResetDemo}
        onCancel={() => setConfirmModal(null)}
      />

      <ConfirmModal
        open={confirmModal === 'clear-list'}
        title="Clear Entire Linked List?"
        description="This will set HEAD = NULL and remove all student nodes from the linked list so you can test empty-list edge cases."
        confirmLabel="Clear All Nodes"
        destructive
        onConfirm={confirmClearList}
        onCancel={() => setConfirmModal(null)}
      />

      {/* Toast Notifications */}
      <ToastBanner toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
