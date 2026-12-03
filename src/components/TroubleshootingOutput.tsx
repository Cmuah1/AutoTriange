import {useState} from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  Check,
  CheckCircle2,
  ClipboardCopy,
  ExternalLink,
  Search,
  ShieldAlert,
} from 'lucide-react';
import type {
  ResearchStepResult,
  TriagePlanResult,
  UrgencyLevel,
  WorkflowRunResult,
  WorkflowStageId,
} from '../types/troubleshooting';

interface TroubleshootingOutputProps {
  isRunning: boolean;
  activeStage: WorkflowStageId | null;
  triage: TriagePlanResult | null;
  research: ResearchStepResult | null;
  runResult: WorkflowRunResult | null;
  errorMessage: string | null;
}

function getUrgencyStyles(level: UrgencyLevel) {
  if (level === 'HIGH_URGENCY') {
    return {
      container: 'border-red-500/45 bg-[#240D16]',
      labelColor: 'text-red-300',
      labelText: 'HIGH URGENCY · SAFETY OVERRIDE',
      Icon: AlertOctagon,
    };
  }
  if (level === 'MODERATE') {
    return {
      container: 'border-amber-500/40 bg-[#1F1A12]',
      labelColor: 'text-amber-300',
      labelText: 'MODERATE URGENCY',
      Icon: AlertTriangle,
    };
  }
  return {
    container: 'border-teal-500/40 bg-[#0A2229]',
    labelColor: 'text-teal-300',
    labelText: 'NORMAL URGENCY',
    Icon: CheckCircle2,
  };
}

export function TroubleshootingOutput({
  isRunning,
  activeStage,
  triage,
  research,
  runResult,
  errorMessage,
}: TroubleshootingOutputProps) {
  const [copiedHandoff, setCopiedHandoff] = useState(false);

  async function handleCopyHandoff(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedHandoff(true);
      setTimeout(() => setCopiedHandoff(false), 2000);
    } catch {
      // Fallback ignored safely in sandboxed frames
    }
  }

  if (errorMessage) {
    return (
      <div className="border border-red-500/45 bg-[#200E18] rounded-xl p-6">
        <div className="flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-red-400 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <h2 className="font-display text-base font-semibold text-red-200">
              Workflow Pass Halted
            </h2>
            <p className="text-sm text-red-200/90 mt-1 leading-relaxed">
              {errorMessage}
            </p>
            <p className="font-mono text-xs text-red-300/80 mt-3">
              Stop condition: MAX_ITERATIONS=1; no automatic retries attempted.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (!isRunning && !triage && !research && !runResult) {
    return (
      <div className="border border-slate-800/90 bg-[#0B162C] rounded-xl p-8 flex flex-col justify-center min-h-[420px]">
        <div className="max-w-xl">
          <div className="text-xs font-medium text-teal-400 mb-2">
            Single-Pass Diagnostic Workbench
          </div>
          <h2 className="font-display text-2xl font-semibold text-slate-100 text-balance">
            Submit a vehicle report to execute one bounded triage and research pass.
          </h2>
          <p className="text-sm text-slate-300 mt-3 leading-relaxed">
            The assistant executes a fixed four-stage acyclic pipeline once per
            submission: extracting only stated facts, flagging missing details as{' '}
            <span className="font-mono text-teal-300">unknown</span>, running a
            single real web search via Google Search grounding, and assembling an
            unconfirmed report alongside a transparent execution trace.
          </p>
          <div className="mt-6 pt-5 border-t border-slate-800/80 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-slate-400">
            <div>
              <div className="font-medium text-slate-200 mb-1">Safety First</div>
              <p>
                Smoke, burning smells, overheating, or braking/steering loss
                trigger immediate stop-driving guidance.
              </p>
            </div>
            <div>
              <div className="font-medium text-slate-200 mb-1">Real Web Search</div>
              <p>
                Executes one grounded search query without fabricating sources or
                retrying failed calls.
              </p>
            </div>
            <div>
              <div className="font-medium text-slate-200 mb-1">Full Traceability</div>
              <p>
                Every run ends with an auditable decision path and explicit{' '}
                <span className="font-mono text-slate-300">MAX_ITERATIONS=1</span>{' '}
                stop record.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const report = runResult?.report ?? null;

  return (
    <div className="flex flex-col gap-6">
      {/* Progressive live preview while streaming */}
      {isRunning && !report && (
        <div className="border border-slate-800/90 bg-[#0B162C] rounded-xl p-6 space-y-5">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-800/80">
            <div>
              <div className="text-xs font-medium text-teal-400">
                Single Pass In Progress
              </div>
              <h2 className="font-display text-lg font-semibold text-slate-100 mt-0.5">
                {activeStage === 'triage_plan' &&
                  'Step 02 · Analyzing facts, unknowns, and safety urgency...'}
                {activeStage === 'web_research' &&
                  'Step 03 · Executing real web search via google_search...'}
                {activeStage === 'final_report' &&
                  'Step 04 · Compiling Troubleshooting Report & Execution Trace...'}
              </h2>
            </div>
            <span className="font-mono text-xs text-slate-400 tabular-nums">
              Pass 1 / 1
            </span>
          </div>

          {triage && (
            <div className="space-y-2 text-sm">
              <div className="text-xs font-medium text-slate-400">
                Triage Output Ready
              </div>
              <p className="text-slate-200">{triage.decisionSummary}</p>
              <div className="font-mono text-xs text-teal-300 bg-[#071021] border border-slate-800 rounded-lg px-3 py-2">
                Query: {triage.searchQuery}
              </div>
            </div>
          )}

          {research && (
            <div className="space-y-2 text-sm pt-3 border-t border-slate-800/80">
              <div className="text-xs font-medium text-slate-400">
                Web Research Result ({research.status})
              </div>
              <p className="text-slate-300 text-xs leading-relaxed">
                {research.sources.length > 0
                  ? `Retrieved ${research.sources.length} grounded web source(s).`
                  : research.summaryObservation}
              </p>
            </div>
          )}

          <div className="space-y-3 pt-2" aria-hidden="true">
            <div className="h-4 w-3/4 rounded bg-slate-800/70 animate-pulse" />
            <div className="h-4 w-5/6 rounded bg-slate-800/50 animate-pulse" />
            <div className="h-4 w-2/3 rounded bg-slate-800/40 animate-pulse" />
          </div>
        </div>
      )}

      {/* Final Report Section */}
      {report && runResult && (
        <>
          <section
            id="report"
            aria-label="Troubleshooting Report"
            className="border border-slate-800/90 bg-[#0B162C] rounded-xl p-6 space-y-6"
          >
            {/* Header + Non-Diagnosis Disclaimer */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-4 border-b border-slate-800/80">
              <div>
                <h2 className="font-display text-xl font-semibold text-slate-50">
                  Troubleshooting Report
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Possible causes are unconfirmed. This report does not establish a physical or confirmed diagnosis.
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs font-mono text-slate-400 tabular-nums shrink-0">
                <span>Run {runResult.runId}</span>
                <span aria-hidden="true">·</span>
                <span className="text-teal-300">{report.status}</span>
              </div>
            </div>

            {/* 1. Urgency First */}
            {(() => {
              const urgencyStyle = getUrgencyStyles(report.urgency.level);
              const UrgencyIcon = urgencyStyle.Icon;
              return (
                <div
                  className={`rounded-lg border p-4 ${urgencyStyle.container}`}
                >
                  <div className="flex items-start gap-3">
                    <UrgencyIcon
                      className={`w-5 h-5 shrink-0 mt-0.5 ${urgencyStyle.labelColor}`}
                      aria-hidden="true"
                    />
                    <div className="space-y-1.5">
                      <div
                        className={`font-mono text-xs font-semibold tracking-wide ${urgencyStyle.labelColor}`}
                      >
                        {urgencyStyle.labelText}
                      </div>
                      <h3 className="font-display text-base font-semibold text-slate-50">
                        {report.urgency.headline}
                      </h3>
                      <p className="text-sm text-slate-200 leading-relaxed">
                        {report.urgency.directive}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* 2. Reported Facts & Unknowns */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
              <div>
                <h3 className="font-display text-sm font-semibold text-slate-100 mb-3">
                  Reported Facts
                </h3>
                {report.reportedFacts.length > 0 ? (
                  <ul className="space-y-2 text-sm text-slate-300 leading-relaxed">
                    {report.reportedFacts.map((fact, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <span
                          className="font-mono text-xs text-teal-400 mt-1 tabular-nums shrink-0"
                          aria-hidden="true"
                        >
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span>{fact}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-slate-400">
                    No concrete vehicle facts could be confirmed from the input.
                  </p>
                )}
              </div>

              <div className="md:border-l md:border-slate-800/80 md:pl-6">
                <h3 className="font-display text-sm font-semibold text-slate-100 mb-3">
                  Missing Information (Unknown)
                </h3>
                {report.unknowns.length > 0 ? (
                  <ul className="space-y-2 text-sm text-slate-300 leading-relaxed">
                    {report.unknowns.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <span className="font-mono text-xs text-amber-300 mt-1 shrink-0">
                          unknown
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-slate-400">
                    All core triage dimensions were provided in the report.
                  </p>
                )}
              </div>
            </div>

            {/* 3. Possible Causes (Up to 3, Unconfirmed) */}
            <div className="pt-5 border-t border-slate-800/80">
              <div className="flex items-baseline justify-between gap-4 mb-4">
                <h3 className="font-display text-base font-semibold text-slate-100">
                  Possible Causes (Unconfirmed)
                </h3>
                <span className="text-xs text-slate-400 tabular-nums">
                  Up to 3 broad possibilities · No physical inspection
                </span>
              </div>

              {report.possibleCauses.length > 0 ? (
                <div className="divide-y divide-slate-800/80 border border-slate-800/80 rounded-lg bg-[#081224]">
                  {report.possibleCauses.map((cause, idx) => (
                    <div key={idx} className="p-4 space-y-2">
                      <div className="flex items-baseline gap-2.5">
                        <span className="font-mono text-xs text-teal-400 tabular-nums shrink-0">
                          0{idx + 1}.
                        </span>
                        <h4 className="font-display text-sm font-semibold text-slate-100">
                          {cause.title}
                        </h4>
                      </div>
                      <div className="pl-7 space-y-1.5 text-sm leading-relaxed">
                        <p className="text-slate-300">
                          <span className="text-slate-400 font-medium">
                            Evidence:{' '}
                          </span>
                          {cause.evidence}
                        </p>
                        <p className="text-slate-300">
                          <span className="text-amber-300/90 font-medium">
                            Uncertainties:{' '}
                          </span>
                          {cause.uncertainties}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-400">
                  Insufficient vehicle or symptom details to outline specific
                  mechanical possibilities safely.
                </p>
              )}
            </div>

            {/* 4. Safe Next Steps & Follow-Up Questions */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-5 border-t border-slate-800/80">
              <div>
                <h3 className="font-display text-sm font-semibold text-slate-100 mb-3">
                  Safe Next Steps
                </h3>
                <ul className="space-y-2.5 text-sm text-slate-300 leading-relaxed">
                  {report.safeNextSteps.map((step, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span
                        className="font-mono text-xs text-teal-400 mt-1 tabular-nums shrink-0"
                        aria-hidden="true"
                      >
                        {idx + 1}.
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="md:border-l md:border-slate-800/80 md:pl-6">
                <h3 className="font-display text-sm font-semibold text-slate-100 mb-3">
                  Follow-Up Questions (Up to 3)
                </h3>
                <ul className="space-y-2.5 text-sm text-slate-300 leading-relaxed">
                  {report.followUpQuestions.map((q, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span
                        className="font-mono text-xs text-teal-400 mt-1 tabular-nums shrink-0"
                        aria-hidden="true"
                      >
                        Q{idx + 1}
                      </span>
                      <span>{q}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* 5. Mechanic Handoff Summary */}
            <div className="pt-5 border-t border-slate-800/80">
              <div className="flex items-center justify-between gap-4 mb-2.5">
                <h3 className="font-display text-sm font-semibold text-slate-100">
                  Mechanic Handoff Summary
                </h3>
                <button
                  type="button"
                  onClick={() => handleCopyHandoff(report.mechanicHandoffSummary)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0F1E3A] px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800 hover:text-white transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-teal-400 whitespace-nowrap shrink-0"
                >
                  {copiedHandoff ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-teal-400" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <ClipboardCopy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Copy Summary</span>
                    </>
                  )}
                </button>
              </div>
              <p className="rounded-lg border border-slate-800 bg-[#081224] p-4 text-sm text-slate-200 leading-relaxed">
                {report.mechanicHandoffSummary}
              </p>
            </div>
          </section>

          {/* Research Tool Record & Source Observations */}
          <section
            id="research"
            aria-label="Research Tool Record and Source Observations"
            className="border border-slate-800/90 bg-[#0B162C] rounded-xl p-6 space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-4 border-b border-slate-800/80">
              <div>
                <h2 className="font-display text-lg font-semibold text-slate-100">
                  Research Tool Record & Source Observations
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Tool-returned findings and leads, not verified mechanical conclusions.
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs font-mono shrink-0">
                <span className="text-slate-400">{runResult.research.toolName}</span>
                <span aria-hidden="true" className="text-slate-600">
                  ·
                </span>
                <span
                  className={
                    runResult.research.status === 'SUCCESS'
                      ? 'text-teal-400'
                      : 'text-amber-300'
                  }
                >
                  {runResult.research.status}
                </span>
              </div>
            </div>

            <div className="space-y-3 text-sm">
              <div className="rounded-lg border border-slate-800 bg-[#081224] p-3.5 flex items-start gap-2.5">
                <Search className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" aria-hidden="true" />
                <div className="space-y-1 min-w-0">
                  <div className="text-xs text-slate-400">
                    Targeted Query from Triage
                  </div>
                  <div className="font-mono text-xs text-slate-100 break-words">
                    {runResult.research.requestedQuery}
                  </div>
                  {runResult.research.executedQueries.length > 0 && (
                    <div className="text-xs text-slate-400 pt-1">
                      Executed web search queries:{' '}
                      <span className="font-mono text-teal-300">
                        {runResult.research.executedQueries.join(' | ')}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <div className="text-sm text-slate-300 leading-relaxed">
                <span className="font-medium text-slate-200">
                  Research Observation:{' '}
                </span>
                {runResult.research.summaryObservation}
              </div>

              {runResult.research.errorDetail && (
                <div className="rounded-lg border border-amber-500/40 bg-[#1F1A12] p-3 text-xs text-amber-200 font-mono">
                  Tool Error Detail: {runResult.research.errorDetail}
                </div>
              )}

              {runResult.research.sources.length > 0 ? (
                <div className="divide-y divide-slate-800/80 border border-slate-800/80 rounded-lg bg-[#081224]">
                  {runResult.research.sources.map((source, idx) => (
                    <div
                      key={source.url}
                      className="p-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="flex items-baseline gap-2">
                          <span className="font-mono text-xs text-teal-400 tabular-nums shrink-0">
                            [{idx + 1}]
                          </span>
                          <span className="text-sm font-medium text-slate-100 truncate">
                            {source.title}
                          </span>
                        </div>
                        <div className="text-xs text-slate-400 font-mono truncate pl-6 mt-0.5">
                          {source.url}
                        </div>
                        {source.observation && (
                          <p className="text-xs text-slate-300 pl-6 mt-1 leading-relaxed">
                            {source.observation}
                          </p>
                        )}
                      </div>
                      <a
                        href={source.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-300 hover:text-teal-200 underline-offset-4 hover:underline whitespace-nowrap shrink-0 pl-6 sm:pl-0"
                      >
                        <span>Open Source</span>
                        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-xs text-slate-400">
                  No external source links returned ({runResult.research.status}).
                </div>
              )}

              <p className="text-xs text-slate-400">
                Limitations: {runResult.research.limitations}
              </p>
            </div>
          </section>

          {/* Execution Trace & Stop Condition */}
          <section
            id="trace"
            aria-label="Execution Trace and Stop Condition"
            className="border border-slate-800/90 bg-[#0B162C] rounded-xl p-6 space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-4 border-b border-slate-800/80">
              <h2 className="font-display text-lg font-semibold text-slate-100">
                Execution Trace
              </h2>
              <span className="font-mono text-xs text-slate-400 tabular-nums">
                {new Date(runResult.startedAt).toLocaleTimeString()} →{' '}
                {new Date(runResult.completedAt).toLocaleTimeString()}
              </span>
            </div>

            <div className="divide-y divide-slate-800/80 border border-slate-800/80 rounded-lg bg-[#081224] text-sm">
              <div className="p-3.5 grid grid-cols-1 sm:grid-cols-4 gap-2">
                <div className="font-mono text-xs text-teal-400">
                  1. Decision Summary
                </div>
                <div className="sm:col-span-3 text-slate-300 leading-relaxed">
                  {report.executionTrace.decisionSummary}
                </div>
              </div>
              <div className="p-3.5 grid grid-cols-1 sm:grid-cols-4 gap-2">
                <div className="font-mono text-xs text-teal-400">
                  2. Tool Call & Query
                </div>
                <div className="sm:col-span-3 font-mono text-xs text-slate-200 break-words">
                  {report.executionTrace.toolCallAndQuery}
                </div>
              </div>
              <div className="p-3.5 grid grid-cols-1 sm:grid-cols-4 gap-2">
                <div className="font-mono text-xs text-teal-400">
                  3. Source Observations
                </div>
                <div className="sm:col-span-3 space-y-1 text-slate-300 text-xs leading-relaxed">
                  {report.executionTrace.sourceObservations.map((obs, idx) => (
                    <div key={idx} className="break-words">
                      · {obs}
                    </div>
                  ))}
                </div>
              </div>
              <div className="p-3.5 grid grid-cols-1 sm:grid-cols-4 gap-2">
                <div className="font-mono text-xs text-teal-400">
                  4. Final Answer
                </div>
                <div className="sm:col-span-3 text-slate-300 leading-relaxed">
                  {report.executionTrace.finalAnswerSummary}
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-teal-500/35 bg-[#071825] p-4 space-y-1.5">
              <div className="text-xs font-medium text-teal-300">
                Stop Condition
              </div>
              <p className="font-mono text-xs text-slate-200 leading-relaxed">
                {report.stopCondition}
              </p>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
