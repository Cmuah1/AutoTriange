import {ArrowRight, CheckCircle2, AlertTriangle, Loader2, Circle} from 'lucide-react';
import type {
  ResearchOutcomeStatus,
  WorkflowStageId,
  WorkflowStatus,
} from '../types/troubleshooting';

interface WorkflowPipelineStripProps {
  hasInput: boolean;
  isRunning: boolean;
  activeStage: WorkflowStageId | null;
  completedStages: Set<WorkflowStageId>;
  researchStatus?: ResearchOutcomeStatus;
  finalStatus?: WorkflowStatus;
  hasError: boolean;
}

interface StageDescriptor {
  id: WorkflowStageId;
  index: string;
  label: string;
  subtitle: string;
}

const STAGES: StageDescriptor[] = [
  {
    id: 'vehicle_report',
    index: '01',
    label: 'Vehicle Report',
    subtitle: 'Single free-text user input',
  },
  {
    id: 'triage_plan',
    index: '02',
    label: 'Triage & Plan',
    subtitle: 'Facts, unknowns, urgency, 1 query',
  },
  {
    id: 'web_research',
    index: '03',
    label: 'Web Research',
    subtitle: 'Built-in google_search (1 pass)',
  },
  {
    id: 'final_report',
    index: '04',
    label: 'Report & Trace',
    subtitle: 'Unconfirmed leads & stop state',
  },
];

export function WorkflowPipelineStrip({
  hasInput,
  isRunning,
  activeStage,
  completedStages,
  researchStatus,
  finalStatus,
  hasError,
}: WorkflowPipelineStripProps) {
  function getStageState(stageId: WorkflowStageId) {
    if (completedStages.has(stageId)) {
      if (stageId === 'web_research' && researchStatus === 'TOOL_ERROR') {
        return 'warn';
      }
      if (stageId === 'web_research' && researchStatus === 'NO_EVIDENCE') {
        return 'warn';
      }
      if (stageId === 'final_report' && finalStatus === 'TOOL_ERROR') {
        return 'warn';
      }
      return 'done';
    }
    if (isRunning && activeStage === stageId) {
      return 'active';
    }
    if (hasError && activeStage === stageId) {
      return 'error';
    }
    if (stageId === 'vehicle_report' && hasInput && !isRunning) {
      return 'ready';
    }
    return 'pending';
  }

  return (
    <section
      id="workflow"
      aria-label="Bounded Acyclic Workflow"
      className="border border-slate-800/90 bg-[#0B162C] rounded-xl p-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-4 mb-4 border-b border-slate-800/80">
        <div className="flex items-center gap-3">
          <h2 className="font-display text-sm font-semibold text-slate-100">
            Bounded Acyclic Workflow
          </h2>
          <span className="text-slate-600" aria-hidden="true">
            ·
          </span>
          <span className="font-mono text-xs text-teal-400 tabular-nums">
            MAX_ITERATIONS=1
          </span>
        </div>
        <p className="text-xs text-slate-400">
          Single forward pass · No loops · No automatic retries
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {STAGES.map((stage, idx) => {
          const state = getStageState(stage.id);
          const isLast = idx === STAGES.length - 1;

          const borderClass =
            state === 'active'
              ? 'border-teal-400/60 bg-[#0F213E]'
              : state === 'done'
                ? 'border-teal-500/35 bg-[#0D1C36]'
                : state === 'warn'
                  ? 'border-amber-500/40 bg-[#1B1C2B]'
                  : state === 'error'
                    ? 'border-red-500/50 bg-[#23121E]'
                    : 'border-slate-800/80 bg-[#091224]';

          const stateLabel =
            state === 'active'
              ? 'Running'
              : state === 'done'
                ? 'Executed Once'
                : state === 'warn'
                  ? stage.id === 'web_research'
                    ? researchStatus
                    : finalStatus
                  : state === 'error'
                    ? 'Halted'
                    : state === 'ready'
                      ? 'Ready'
                      : 'Pending';

          return (
            <div key={stage.id} className="flex items-stretch gap-2">
              <div
                className={`flex-1 rounded-lg border px-3.5 py-3 transition-colors duration-150 ${borderClass}`}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="font-mono text-xs text-slate-400 tabular-nums">
                    Step {stage.index}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap ${
                      state === 'active'
                        ? 'text-teal-300'
                        : state === 'done'
                          ? 'text-teal-400'
                          : state === 'warn'
                            ? 'text-amber-300'
                            : state === 'error'
                              ? 'text-red-300'
                              : 'text-slate-400'
                    }`}
                  >
                    {state === 'active' && (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                    )}
                    {state === 'done' && (
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    {(state === 'warn' || state === 'error') && (
                      <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    {(state === 'pending' || state === 'ready') && (
                      <Circle className="w-3 h-3" aria-hidden="true" />
                    )}
                    <span>{stateLabel}</span>
                  </span>
                </div>
                <div className="font-display text-sm font-semibold text-slate-100">
                  {stage.label}
                </div>
                <div className="text-xs text-slate-400 mt-0.5">
                  {stage.subtitle}
                </div>
              </div>
              {!isLast && (
                <div
                  className="hidden lg:flex items-center justify-center text-slate-600 shrink-0"
                  aria-hidden="true"
                >
                  <ArrowRight className="w-4 h-4" />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
