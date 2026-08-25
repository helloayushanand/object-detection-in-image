import React, { useEffect, useState } from 'react';

import {
  Loader2,
  LogOut,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

import CategorySelector from './components/CategorySelector';
import FileUploader from './components/FileUploader';
import InspectionReport from './components/InspectionReport';
import LoginPage from './components/LoginPage';
import punjabGovernmentLogo from './assets/punjab-govt-logo.png';

import {
  getCurrentSession,
  logoutUser,
  runInspection,
} from './services/api';

export default function App() {
  const [sessionChecking, setSessionChecking] = useState(true);
  const [session, setSession] = useState(null);

  const [category, setCategory] = useState('Classroom');
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [report, setReport] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    let active = true;

    async function checkSession() {
      try {
        const currentSession = await getCurrentSession();

        if (active) {
          setSession(currentSession);
        }
      } catch {
        if (active) {
          setSession(null);
        }
      } finally {
        if (active) {
          setSessionChecking(false);
        }
      }
    }

    checkSession();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleFileSelect = (selectedFile) => {
    if (!selectedFile) {
      return;
    }

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp',
    ];

    if (!allowedTypes.includes(selectedFile.type)) {
      setErrorMessage('Select a JPG, PNG, or WEBP image.');
      return;
    }

    if (selectedFile.size > 10 * 1024 * 1024) {
      setErrorMessage('The selected image exceeds the 10 MB limit.');
      return;
    }

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    setFile(selectedFile);
    setPreviewUrl(URL.createObjectURL(selectedFile));
    setReport(null);
    setErrorMessage('');
  };

  const handleClearFile = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    setFile(null);
    setPreviewUrl(null);
    setReport(null);
    setErrorMessage('');
  };

  const handleRunInspection = async () => {
    if (!file || loading) {
      return;
    }

    setLoading(true);
    setReport(null);
    setErrorMessage('');

    try {
      const inspectionReport = await runInspection(category, file);
      setReport(inspectionReport);
    } catch (error) {
      if (error.status === 401) {
        setSession(null);
        setErrorMessage('');
      } else {
        setErrorMessage(
          error.message ||
            'Inspection failed. Check the backend service connection.'
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    setLoggingOut(true);

    try {
      await logoutUser();
    } catch {
      // Clear local state even if the backend cannot be reached.
    } finally {
      handleClearFile();
      setSession(null);
      setLoggingOut(false);
    }
  };

  if (sessionChecking) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-slate-200 bg-white p-2 shadow-lg shadow-slate-200/70">
            <img
              src={punjabGovernmentLogo}
              alt="Government of Punjab emblem"
              className="h-full w-full object-contain"
            />
          </div>

          <div className="flex items-center justify-center gap-2 text-sm font-medium text-slate-600">
            <Loader2 className="h-4 w-4 animate-spin text-emerald-600" />
            Verifying secure session...
          </div>
        </div>
      </main>
    );
  }

  if (!session) {
    return (
      <LoginPage
        onLogin={(authenticatedSession) => {
          setSession(authenticatedSession);
          setErrorMessage('');
        }}
      />
    );
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white p-1.5 shadow-sm">
              <img
                src={punjabGovernmentLogo}
                alt="Government of Punjab emblem"
                className="h-full w-full object-contain"
              />
            </div>

            <div className="min-w-0">
              <p className="truncate text-xs font-semibold uppercase tracking-[0.12em] text-emerald-700">
                Government of Punjab
              </p>

              <p className="truncate text-sm font-bold text-slate-900 sm:text-base">
                AI School Infrastructure Inspection
              </p>

              <p className="hidden truncate text-xs text-slate-500 sm:block">
                Infrastructure monitoring and safety assessment portal
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700 sm:flex">
              <ShieldCheck className="h-3.5 w-3.5" />
              Signed in as {session.username}
            </div>

            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loggingOut ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <LogOut className="h-4 w-4" />
              )}

              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <section className="mx-auto mb-9 max-w-3xl text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-700">
            <Sparkles className="h-3.5 w-3.5" />
            Punjab School Infrastructure Assessment
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
            AI-Assisted School Infrastructure Inspection
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
            Upload a school-facility image to verify visible assets, identify
            maintenance concerns, and generate a structured infrastructure and
            safety assessment.
          </p>
        </section>

        <CategorySelector
          selected={category}
          onSelect={(selectedCategory) => {
            setCategory(selectedCategory);
            setReport(null);
            setErrorMessage('');
          }}
        />

        <div className="grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-5">
              <h2 className="text-lg font-semibold text-slate-900">
                Inspection image
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Use a clear image with adequate lighting and visible context.
              </p>
            </div>

            <FileUploader
              onFileSelect={handleFileSelect}
              onClear={handleClearFile}
              previewUrl={previewUrl}
              selectedFile={file}
            />

            {errorMessage && (
              <div
                role="alert"
                className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-700"
              >
                {errorMessage}
              </div>
            )}

            <button
              type="button"
              onClick={handleRunInspection}
              disabled={!file || loading}
              className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 text-sm font-semibold text-white shadow-lg shadow-emerald-600/20 transition hover:bg-emerald-700 focus:outline-none focus:ring-4 focus:ring-emerald-500/20 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4.5 w-4.5 animate-spin" />
                  Analyzing infrastructure...
                </>
              ) : (
                <>
                  <Sparkles className="h-4.5 w-4.5" />
                  Run inspection
                </>
              )}
            </button>
          </section>

          <section className="min-h-[420px] rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-5">
              <h2 className="text-lg font-semibold text-slate-900">
                Inspection report
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                AI-generated findings based on visible image evidence.
              </p>
            </div>

            {report ? (
              <InspectionReport data={report} />
            ) : (
              <div className="flex min-h-[310px] items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
                <div>
                  <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                    <ShieldCheck className="h-6 w-6" />
                  </div>

                  <p className="text-sm font-semibold text-slate-800">
                    No inspection report generated
                  </p>

                  <p className="mx-auto mt-2 max-w-sm text-xs leading-5 text-slate-500">
                    Select a category, upload an image, and run the inspection
                    to generate a structured assessment.
                  </p>
                </div>
              </div>
            )}
          </section>
        </div>

        <footer className="mx-auto mt-8 max-w-4xl border-t border-slate-200 pt-6 text-center">
          <div className="mb-3 flex items-center justify-center gap-2 text-xs font-semibold text-slate-700">
            <img
              src={punjabGovernmentLogo}
              alt=""
              aria-hidden="true"
              className="h-7 w-7 object-contain"
            />
            <span>Government of Punjab</span>
          </div>

          <p className="text-xs leading-5 text-slate-500">
            Demonstration only. AI-generated observations should be reviewed by
            an authorized person and must not replace a qualified structural,
            engineering, or safety inspection.
          </p>
        </footer>
      </div>
    </main>
  );
}
