import {useRef, useState} from 'react';
import {WorkflowPipelineStrip} from './components/WorkflowPipelineStrip';
import {VehicleReportForm} from './components/VehicleReportForm';
import {TroubleshootingOutput} from './components/TroubleshootingOutput';
import type {
  ResearchStepResult,
  StreamEvent,
  TriagePlanResult,
  WorkflowRunResult,
  WorkflowStageId,
} from './types/troubleshooting';

export default function App() {
  const [vehicleReport, setVehicleReport] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [activeStage, setActiveStage] = useState<WorkflowStageId | null>(null);
  const [completedStages, setCompletedStages] = useState<Set<WorkflowStageId>>(
    () => new Set()
  );
  const [triage, setTriage] = useState<TriagePlanResult | null>(null);
  const [research, setResearch] = useState<ResearchStepResult | null>(null);
  const [runResult, setRunResult] = useState<WorkflowRunResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  function handleReset() {
    if (isRunning) return;
    setVehicleReport('');
    setActiveStage(null);
    setCompletedStages(new Set());
    setTriage(null);
    setResearch(null);
    setRunResult(null);
    setErrorMessage(null);
    textareaRef.current?.focus();
  }

  async function handleRunWorkflow() {
    const trimmed = vehicleReport.trim();
    if (!trimmed || isRunning) return;

    setIsRunning(true);
    setErrorMessage(null);
    setTriage(null);
    setResearch(null);
    setRunResult(null);
    setCompletedStages(new Set(['vehicle_report']));
    setActiveStage('triage_plan');

    try {
      const response = await fetch('/api/troubleshoot', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({vehicleReport: trimmed}),
      });

      if (!response.ok) {
        if (response.status === 503 || response.status === 429) {
          throw new Error(
            'The AI service is temporarily busy—please click Run Troubleshooting Pass again in a few seconds'
          );
        }
        let errText = `Request failed (${response.status}).`;
        try {
          const payload = (await response.json()) as {error?: string};
          if (payload?.error) errText = payload.error;
        } catch {
          // ignore JSON parse failure on non-JSON error
        }
        throw new Error(errText);
      }

      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error('Unable to read streaming workflow response.');
      }

      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const {done, value} = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, {stream: true});
        const lines = buffer.split('\n');
        buffer = lines.pop() ?? '';

        for (const line of lines) {
          const clean = line.trim();
          if (!clean) continue;
          const event = JSON.parse(clean) as StreamEvent;

          if (event.type === 'stage_start') {
            setActiveStage(event.stage);
          } else if (event.type === 'triage_complete') {
            setTriage(event.data);
            setCompletedStages(
              (prev) => new Set([...prev, 'vehicle_report', 'triage_plan'])
            );
          } else if (event.type === 'research_complete') {
            setResearch(event.data);
            setCompletedStages(
              (prev) =>
                new Set([
                  ...prev,
                  'vehicle_report',
                  'triage_plan',
                  'web_research',
                ])
            );
          } else if (event.type === 'report_complete') {
            setRunResult(event.data);
            setCompletedStages(
              new Set([
                'vehicle_report',
                'triage_plan',
                'web_research',
                'final_report',
              ])
            );
            setActiveStage(null);
          } else if (event.type === 'error') {
            throw new Error(event.message);
          }
        }
      }
    } catch (err) {
      const raw = err instanceof Error ? err.message : '';
      const trimmedMsg = raw.trim();
      if (
        trimmedMsg.includes('503') ||
        trimmedMsg.includes('429') ||
        trimmedMsg.toUpperCase().includes('UNAVAILABLE') ||
        trimmedMsg.toUpperCase().includes('RESOURCE_EXHAUSTED')
      ) {
        setErrorMessage(
          'The AI service is temporarily busy—please click Run Troubleshooting Pass again in a few seconds'
        );
      } else if (trimmedMsg.startsWith('{') || trimmedMsg.startsWith('SyntaxError')) {
        setErrorMessage(
          'Unable to complete the troubleshooting pass due to an unexpected service response. Please try again.'
        );
      } else {
        setErrorMessage(
          trimmedMsg ||
            'An unexpected error occurred during the diagnostic pass. Please try again.'
        );
      }
    } finally {
      setIsRunning(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#060D1A] text-slate-100 flex flex-col">
      {/* Top Bar Contract: Brand wordmark — Concise nav links — 1 primary action */}
      <header className="border-b border-slate-800/90 bg-[#081123]/95 backdrop-blur-sm sticky top-0 z-20">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="font-display text-lg font-semibold tracking-tight text-slate-50 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-teal-400"
          >
            AutoTriage AI
          </a>

          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300"
          >
            <a
              href="#workflow"
              className="hover:text-teal-300 underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0"
            >
              Workflow
            </a>
            <a
              href="#report"
              className="hover:text-teal-300 underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0"
            >
              Report
            </a>
            <a
              href="#research"
              className="hover:text-teal-300 underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0"
            >
              Research
            </a>
            <a
              href="#trace"
              className="hover:text-teal-300 underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0"
            >
              Execution Trace
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              disabled={isRunning}
              onClick={handleReset}
              className="rounded-lg border border-teal-500/40 bg-[#0D2136] px-4 py-2 text-xs font-semibold text-teal-300 hover:bg-teal-500 hover:text-slate-950 disabled:opacity-45 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-teal-400 whitespace-nowrap shrink-0"
            >
              New Report
            </button>
          </div>
        </div>
      </header>

      <main
        id="top"
        className="flex-1 max-w-[1360px] w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6"
      >
        <WorkflowPipelineStrip
          hasInput={vehicleReport.trim().length >= 3}
          isRunning={isRunning}
          activeStage={activeStage}
          completedStages={completedStages}
          researchStatus={research?.status}
          finalStatus={runResult?.report.status}
          hasError={Boolean(errorMessage)}
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4">
            <VehicleReportForm
              value={vehicleReport}
              onChange={setVehicleReport}
              onSubmit={handleRunWorkflow}
              onReset={handleReset}
              isRunning={isRunning}
              textareaRef={textareaRef}
            />
          </div>

          <div className="lg:col-span-8">
            <TroubleshootingOutput
              isRunning={isRunning}
              activeStage={activeStage}
              triage={triage}
              research={research}
              runResult={runResult}
              errorMessage={errorMessage}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
