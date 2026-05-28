"use client";

import { useState, useMemo, useRef } from "react";
import { Play, CheckCircle2, XCircle, SkipForward, Loader2, ChevronDown, ChevronRight, AlertTriangle, Bug } from "lucide-react";

interface AssertionResult {
  title: string;
  status: "passed" | "failed" | "skipped";
  failureMessages?: string[];
}

interface TestFileResult {
  name: string;
  status: "passed" | "failed";
  assertionResults: AssertionResult[];
}

interface RunResponse {
  numTotalTests: number;
  numPassedTests: number;
  numFailedTests: number;
  numSkippedTests: number;
  testResults: TestFileResult[];
  success: boolean;
}

type Phase = "idle" | "running" | "done" | "error";

export default function TestsPage() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [results, setResults] = useState<RunResponse | null>(null);
  const [error, setError] = useState("");
  const [expandedFiles, setExpandedFiles] = useState<Set<string>>(new Set());
  const [expandedErrors, setExpandedErrors] = useState<Set<string>>(new Set());
  const [completed, setCompleted] = useState(0);
  const [total, setTotal] = useState(0);
  const [currentFile, setCurrentFile] = useState("");
  const abortRef = useRef<AbortController | null>(null);

  const toggleFile = (name: string) => {
    setExpandedFiles((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  };

  const toggleError = (name: string) => {
    setExpandedErrors((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  };

  const runTests = async () => {
    abortRef.current?.abort();
    const abort = new AbortController();
    abortRef.current = abort;

    setPhase("running");
    setError("");
    setCompleted(0);
    setTotal(0);
    setCurrentFile("");

    try {
      const res = await fetch("/api/admin/tests", {
        method: "POST",
        signal: abort.signal,
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || err.hint || "Kunde inte köra tester");
      }
      if (!res.body) throw new Error("Inget svar från servern");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (!line.trim()) continue;
          try {
            const event = JSON.parse(line);
            if (event.type === "start") {
              setTotal(event.total);
            } else if (event.type === "progress") {
              setCompleted(event.completed);
              setCurrentFile(event.file || "");
            } else if (event.type === "result") {
              setResults(event as RunResponse);
              setPhase("done");
              const failed = new Set<string>();
              for (const file of event.testResults || []) {
                if (file.status === "failed" || file.assertionResults?.some((t: AssertionResult) => t.status === "failed")) {
                  failed.add(file.name);
                }
              }
              setExpandedFiles(failed);
            } else if (event.type === "error") {
              throw new Error(event.message);
            }
          } catch {}
        }
      }
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === "AbortError") return;
      setError(err instanceof Error ? err.message : "Något gick fel");
      setPhase("error");
    }
  };

  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;

  const summary = useMemo(() => {
    if (!results) return null;
    const total = results.numTotalTests;
    const passed = results.numPassedTests;
    const failed = results.numFailedTests;
    const skipped = results.numSkippedTests;
    const pct = total > 0 ? Math.round((passed / total) * 100) : 0;
    return { total, passed, failed, skipped, pct };
  }, [results]);

  const fileName = (path: string) => path.split(/[/\\]/).pop() || path;
  const testFileCount = results?.testResults?.length ?? 0;

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold" style={{ color: "var(--navy)", fontFamily: "var(--font-playfair)" }}>
            Tester
          </h1>
          <p className="text-xs mt-1" style={{ color: "var(--muted)" }}>
            {results ? `${testFileCount} testfiler · ${summary?.total} tester` : "Enhetstester för adminpanelen"}
          </p>
        </div>
        <div className="flex items-center gap-3">
          {phase === "running" && (
            <span className="text-xs flex items-center gap-1.5" style={{ color: "var(--muted)" }}>
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75" style={{ backgroundColor: "var(--blue)" }} />
                <span className="relative inline-flex rounded-full h-2 w-2" style={{ backgroundColor: "var(--blue)" }} />
              </span>
              {currentFile ? fileName(currentFile) : "Kör..."}
            </span>
          )}
          <button
            onClick={phase === "running" ? () => abortRef.current?.abort() : runTests}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white transition-all hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shadow-sm"
            style={{ backgroundColor: phase === "running" ? "#FF383C" : "var(--blue)" }}
          >
            {phase === "running" ? <XCircle size={16} /> : <Play size={16} />}
            {phase === "running" ? "Avbryt" : phase === "done" ? "Kör igen" : "Kör tester"}
          </button>
        </div>
      </div>

      {/* Error banner */}
      {error && (
        <div className="mb-4 p-4 rounded-xl text-sm font-medium border border-red-200 flex items-start gap-3" style={{ backgroundColor: "#FFF0F0", color: "#FF383C" }}>
          <AlertTriangle size={16} className="shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Real progress bar during run */}
      {phase === "running" && (
        <div className="mb-6 bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium" style={{ color: "var(--navy)" }}>
              {total > 0 ? `${pct}% (${completed}/${total} filer)` : "Förbereder..."}
            </span>
            <span className="text-xs" style={{ color: "var(--muted)" }}>
              {currentFile ? fileName(currentFile) : ""}
            </span>
          </div>
          <div className="w-full h-3 rounded-full bg-gray-100 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-300 ease-out"
              style={{
                width: `${total > 0 ? pct : 5}%`,
                backgroundColor: "var(--blue)",
              }}
            />
          </div>
          {currentFile && (
            <p className="text-xs mt-2 truncate" style={{ color: "var(--muted)" }}>
              {currentFile}
            </p>
          )}
        </div>
      )}

      {/* Summary cards */}
      {phase === "done" && summary && (
        <>
          <div className="mb-6 bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <div className="flex items-center gap-4 mb-4">
              <div
                className="w-14 h-14 rounded-full flex items-center justify-center text-white text-lg font-bold"
                style={{
                  backgroundColor: summary.failed > 0 ? "#FF383C" : "#22C55E",
                }}
              >
                {summary.pct}%
              </div>
              <div>
                <p className="text-sm font-bold" style={{ color: "var(--navy)" }}>
                  {summary.failed > 0 ? `${summary.failed} tester misslyckades` : "Alla tester godkända"}
                </p>
                <p className="text-xs" style={{ color: "var(--muted)" }}>
                  {summary.passed} godkända · {summary.failed} misslyckade · {summary.skipped} hoppade
                </p>
              </div>
            </div>
            <div className="w-full h-3 rounded-full bg-gray-100 overflow-hidden flex">
              {summary.passed > 0 && (
                <div
                  className="h-full transition-all duration-500"
                  style={{ width: `${(summary.passed / summary.total) * 100}%`, backgroundColor: "#22C55E" }}
                />
              )}
              {summary.failed > 0 && (
                <div
                  className="h-full transition-all duration-500"
                  style={{ width: `${(summary.failed / summary.total) * 100}%`, backgroundColor: "#FF383C" }}
                />
              )}
              {summary.skipped > 0 && (
                <div
                  className="h-full transition-all duration-500"
                  style={{ width: `${(summary.skipped / summary.total) * 100}%`, backgroundColor: "#D1D5DB" }}
                />
              )}
            </div>
          </div>

          {/* Test files */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            {results!.testResults?.map((file) => {
              const isExpanded = expandedFiles.has(file.name);
              const failedTests = file.assertionResults?.filter((t) => t.status === "failed") ?? [];
              const hasErrors = failedTests.length > 0;

              return (
                <div key={file.name} className="border-b border-gray-50 last:border-b-0">
                  <button
                    onClick={() => toggleFile(file.name)}
                    className="w-full flex items-center gap-3 px-4 py-3.5 hover:bg-gray-50/80 transition-colors cursor-pointer text-left"
                  >
                    {isExpanded ? <ChevronDown size={16} style={{ color: "var(--muted)" }} /> : <ChevronRight size={16} style={{ color: "var(--muted)" }} />}
                    {file.status === "passed" ? (
                      <CheckCircle2 size={18} className="text-green-500 shrink-0" />
                    ) : hasErrors ? (
                      <XCircle size={18} className="text-red-500 shrink-0" />
                    ) : (
                      <CheckCircle2 size={18} className="text-green-500 shrink-0" />
                    )}
                    <span className="text-sm font-medium truncate" style={{ color: "var(--navy)" }}>
                      {fileName(file.name)}
                    </span>
                    <span className="text-xs ml-auto shrink-0 flex items-center gap-2" style={{ color: "var(--muted)" }}>
                      {hasErrors && (
                        <span className="text-red-500 font-medium">{failedTests.length} failed</span>
                      )}
                      {file.assertionResults.length} tests
                    </span>
                  </button>

                  {isExpanded && (
                    <div className="pb-2">
                      {file.assertionResults?.map((test) => {
                        const errKey = `${file.name}::${test.title}`;
                        const showError = expandedErrors.has(errKey);
                        const isFailed = test.status === "failed";
                        const isSkipped = test.status === "skipped";

                        return (
                          <div key={test.title}>
                            <button
                              onClick={() => isFailed && toggleError(errKey)}
                              className={`w-full flex items-start gap-3 px-4 py-2 pl-14 text-left ${isFailed ? "hover:bg-red-50/50 cursor-pointer" : "cursor-default"}`}
                            >
                              {test.status === "passed" ? (
                                <CheckCircle2 size={14} className="text-green-500 mt-0.5 shrink-0" />
                              ) : isSkipped ? (
                                <SkipForward size={14} className="text-gray-300 mt-0.5 shrink-0" />
                              ) : (
                                <XCircle size={14} className="text-red-500 mt-0.5 shrink-0" />
                              )}
                              <span
                                className={`text-sm ${isFailed ? "font-medium" : ""}`}
                                style={{
                                  color: isFailed ? "#FF383C" : isSkipped ? "#D1D5DB" : "var(--muted)",
                                  textDecoration: isSkipped ? "line-through" : "none",
                                }}
                              >
                                {test.title}
                              </span>
                              {isFailed && (
                                <ChevronRight
                                  size={14}
                                  className="shrink-0 mt-0.5 ml-auto transition-transform"
                                  style={{
                                    color: "var(--muted)",
                                    transform: showError ? "rotate(90deg)" : "",
                                  }}
                                />
                              )}
                            </button>

                            {isFailed && showError && test.failureMessages?.length && (
                              <div className="mx-4 mb-2 pl-14">
                                <div className="bg-red-50 border border-red-100 rounded-xl p-3 overflow-x-auto">
                                  <pre className="text-xs whitespace-pre-wrap break-words" style={{ color: "#FF383C", fontFamily: "ui-monospace, monospace" }}>
                                    {test.failureMessages[0]}
                                  </pre>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* Empty state */}
      {phase === "idle" && (
        <div className="text-center py-24 bg-white rounded-2xl border border-gray-100 shadow-sm" style={{ color: "var(--muted)" }}>
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full mb-4" style={{ backgroundColor: "var(--blue-pale)" }}>
            <Bug size={28} style={{ color: "var(--blue)" }} />
          </div>
          <p className="text-sm font-medium mb-1" style={{ color: "var(--navy)" }}>Inga tester körda än</p>
          <p className="text-xs max-w-xs mx-auto">Tryck på &quot;Kör tester&quot; för att köra alla enhetstester för adminpanelen</p>
        </div>
      )}
    </div>
  );
}
