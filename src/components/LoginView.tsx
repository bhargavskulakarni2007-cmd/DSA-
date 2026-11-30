import React, { useState } from 'react';
import {
  AlertCircle,
  Eye,
  EyeOff,
  GraduationCap,
  KeyRound,
  LogIn,
  Palette,
  ShieldCheck,
  User,
} from 'lucide-react';
import { RGB_THEMES, RGB_THEME_LIST } from '../dsa/rgbThemes';
import { RgbThemeId, StudentRecord } from '../dsa/types';

export interface AuthSession {
  role: 'student' | 'teacher';
  displayName: string;
  identifier: string;
}

interface LoginViewProps {
  existingStudents: StudentRecord[];
  rgbTheme: RgbThemeId;
  onRgbThemeChange: (theme: RgbThemeId) => void;
  onLoginSuccess: (session: AuthSession) => void;
}

const VALID_TEACHER_CREDENTIALS: Record<string, { password: string; name: string }> = {
  teacher: { password: 'bgscet123', name: 'Prof. CSE Faculty' },
  'teacher@bgscet.edu': { password: 'bgscet123', name: 'Prof. CSE Faculty' },
  admin: { password: 'bgscet123', name: 'HOD CSE' },
};

export const LoginView: React.FC<LoginViewProps> = ({
  existingStudents,
  rgbTheme,
  onRgbThemeChange,
  onLoginSuccess,
}) => {
  const [studentInput, setStudentInput] = useState('');
  const [studentError, setStudentError] = useState<string | null>(null);

  const [teacherId, setTeacherId] = useState('');
  const [teacherPassword, setTeacherPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [teacherError, setTeacherError] = useState<string | null>(null);

  const theme = RGB_THEMES[rgbTheme];

  const handleStudentLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setStudentError(null);
    const trimmed = studentInput.trim();
    if (!trimmed) {
      setStudentError('Please enter your Student Name or USN to view records.');
      return;
    }

    const matched = existingStudents.find(
      (s) =>
        s.usn.toLowerCase() === trimmed.toLowerCase() ||
        s.name.toLowerCase() === trimmed.toLowerCase()
    );

    onLoginSuccess({
      role: 'student',
      displayName: matched ? matched.name : trimmed,
      identifier: matched ? matched.usn : trimmed.toUpperCase(),
    });
  };

  const handleTeacherLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setTeacherError(null);
    const id = teacherId.trim().toLowerCase();
    const pass = teacherPassword;

    if (!id || !pass) {
      setTeacherError('Teacher ID and Password are required.');
      return;
    }

    const account = VALID_TEACHER_CREDENTIALS[id];
    if (!account || account.password !== pass) {
      setTeacherError('Invalid Teacher ID or Password. Use demo credentials below.');
      return;
    }

    onLoginSuccess({
      role: 'teacher',
      displayName: account.name,
      identifier: id,
    });
  };

  const fillDemoStudent = () => {
    setStudentError(null);
    const sample = existingStudents[0];
    setStudentInput(sample ? sample.usn : '1BG23CS001');
  };

  const fillDemoTeacher = () => {
    setTeacherError(null);
    setTeacherId('teacher');
    setTeacherPassword('bgscet123');
  };

  return (
    <div className={`min-h-screen ${theme.pageBgClass} text-slate-900 flex flex-col transition-colors duration-200`}>
      {/* Top RGB Spectrum Accent Strip */}
      <div className="h-1 w-full bg-gradient-to-r from-[rgb(220,38,38)] via-[rgb(22,163,74)] to-[rgb(37,99,235)]" />

      <div className="flex-1 flex flex-col justify-center py-6 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl w-full mx-auto space-y-6">
          {/* RGB Background Colour Selector Bar */}
          <div className="flex flex-wrap items-center justify-end gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 mr-1">
              <Palette className="h-3.5 w-3.5" />
              RGB Colour:
            </span>
            {RGB_THEME_LIST.map((item) => {
              const selected = item.id === rgbTheme;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onRgbThemeChange(item.id)}
                  aria-pressed={selected}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap ${
                    selected
                      ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                      : 'bg-white/75 text-slate-800 border-slate-300 hover:bg-white'
                  }`}
                >
                  <span className={`h-2.5 w-2.5 rounded-full ${item.swatchClass}`} />
                  {item.label}
                </button>
              );
            })}
          </div>

          {/* BGS College Banner blended into the active RGB background */}
          <div className="pb-4 border-b border-slate-400/40 flex flex-col items-center text-center gap-3">
            <img
              src="/assets/aistudio/GC-Meeting_1f899a9d.png"
              alt="BGS College of Engineering and Technology — Approved by AICTE, New Delhi and Affiliated to VTU, Belagavi"
              referrerPolicy="no-referrer"
              className="w-full max-w-4xl h-auto max-h-28 object-contain mix-blend-multiply"
            />
            <div className="space-y-1">
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight text-balance">
                Student Record Management System
              </h1>
              <p className="text-sm text-slate-700">
                Data Structures and Applications · Singly Linked List Visualizer
              </p>
            </div>
          </div>

          {/* Two Login Panels styled with active RGB background tones */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
            {/* Student Login Card */}
            <section
              className={`rounded-2xl ${theme.studentCardClass} border p-6 sm:p-7 flex flex-col justify-between shadow-sm`}
            >
              <div className="space-y-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="h-11 w-11 rounded-xl bg-[rgb(37,99,235)] text-white flex items-center justify-center shrink-0">
                      <GraduationCap className="h-5 w-5" />
                    </div>
                    <div>
                      <h2 className="font-display text-lg font-bold text-slate-900">
                        Student Login
                      </h2>
                      <p className="text-xs text-slate-600">
                        View student records, linked list visualizer & PDF exports
                      </p>
                    </div>
                  </div>
                </div>

                <form onSubmit={handleStudentLogin} className="space-y-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="student-login-id"
                      className="block text-xs font-semibold text-slate-800"
                    >
                      Student USN or Name
                    </label>
                    <div className="relative">
                      <User className="h-4 w-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        id="student-login-id"
                        type="text"
                        value={studentInput}
                        onChange={(e) => setStudentInput(e.target.value)}
                        placeholder="e.g. 1BG23CS001 or Aarav Sharma"
                        className={`w-full pl-10 pr-3.5 py-2.5 text-sm rounded-xl ${theme.inputBgClass} border text-slate-900 placeholder:text-slate-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[rgb(37,99,235)]/25 focus:border-[rgb(37,99,235)] transition-colors`}
                      />
                    </div>
                  </div>

                  {studentError && (
                    <div className="flex items-start gap-2 text-xs text-[rgb(153,27,27)] bg-red-100/90 border border-red-300 rounded-lg px-3 py-2">
                      <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                      <span>{studentError}</span>
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                    <button
                      type="submit"
                      className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-[rgb(37,99,235)] text-white hover:bg-[rgb(29,78,216)] transition-colors whitespace-nowrap"
                    >
                      <LogIn className="h-4 w-4" />
                      Login as Student
                    </button>
                    <button
                      type="button"
                      onClick={fillDemoStudent}
                      className="px-3.5 py-2.5 rounded-xl text-xs font-semibold bg-white/75 text-slate-800 border border-slate-300 hover:bg-white transition-colors whitespace-nowrap"
                    >
                      Use Sample USN
                    </button>
                  </div>
                </form>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-400/35 text-xs text-slate-700 space-y-1">
                <p className="font-semibold text-slate-800">Student Access Scope (Read-Only)</p>
                <p>
                  View all student records, filter by semester, search, inspect the visualizer, inspect C code, and download PDF reports.
                </p>
              </div>
            </section>

            {/* Teacher Login Card */}
            <section
              className={`rounded-2xl ${theme.teacherCardClass} border p-6 sm:p-7 flex flex-col justify-between shadow-sm`}
            >
              <div className="space-y-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="h-11 w-11 rounded-xl bg-[rgb(22,163,74)] text-white flex items-center justify-center shrink-0">
                      <ShieldCheck className="h-5 w-5" />
                    </div>
                    <div>
                      <h2 className="font-display text-lg font-bold text-slate-900">
                        Teacher Login
                      </h2>
                      <p className="text-xs text-slate-700">
                        Authenticated faculty access to insert, delete & manage nodes
                      </p>
                    </div>
                  </div>
                </div>

                <form onSubmit={handleTeacherLogin} className="space-y-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="teacher-login-id"
                      className="block text-xs font-semibold text-slate-800"
                    >
                      Faculty ID / Username
                    </label>
                    <div className="relative">
                      <ShieldCheck className="h-4 w-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        id="teacher-login-id"
                        type="text"
                        value={teacherId}
                        onChange={(e) => setTeacherId(e.target.value)}
                        placeholder="Enter teacher ID (e.g. teacher)"
                        autoComplete="username"
                        className={`w-full pl-10 pr-3.5 py-2.5 text-sm rounded-xl ${theme.inputBgClass} border text-slate-900 placeholder:text-slate-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[rgb(22,163,74)]/25 focus:border-[rgb(22,163,74)] transition-colors`}
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="teacher-login-password"
                      className="block text-xs font-semibold text-slate-800"
                    >
                      Password
                    </label>
                    <div className="relative">
                      <KeyRound className="h-4 w-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        id="teacher-login-password"
                        type={showPassword ? 'text' : 'password'}
                        value={teacherPassword}
                        onChange={(e) => setTeacherPassword(e.target.value)}
                        placeholder="Enter faculty password"
                        autoComplete="current-password"
                        className={`w-full pl-10 pr-10 py-2.5 text-sm rounded-xl ${theme.inputBgClass} border text-slate-900 placeholder:text-slate-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[rgb(22,163,74)]/25 focus:border-[rgb(22,163,74)] transition-colors`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-800"
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  {teacherError && (
                    <div className="flex items-start gap-2 text-xs text-[rgb(153,27,27)] bg-red-100/90 border border-red-300 rounded-lg px-3 py-2">
                      <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                      <span>{teacherError}</span>
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                    <button
                      type="submit"
                      className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-[rgb(22,163,74)] text-white hover:bg-[rgb(21,128,61)] transition-colors whitespace-nowrap"
                    >
                      <LogIn className="h-4 w-4" />
                      Login as Teacher
                    </button>
                    <button
                      type="button"
                      onClick={fillDemoTeacher}
                      className="px-3.5 py-2.5 rounded-xl text-xs font-semibold bg-white/75 text-slate-800 border border-slate-300 hover:bg-white transition-colors whitespace-nowrap"
                    >
                      Fill Demo Login
                    </button>
                  </div>
                </form>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-400/35 text-xs text-slate-700 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div>
                  <p className="font-semibold text-slate-800">Demo Faculty Credentials</p>
                  <p className="font-mono text-[11px] text-slate-700 mt-0.5">
                    ID: <strong>teacher</strong> · Password: <strong>bgscet123</strong>
                  </p>
                </div>
                <span className="text-[11px] font-medium text-slate-700">
                  Full Insert & Delete Access
                </span>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};
