export type UrgencyLevel = 'HIGH_URGENCY' | 'MODERATE' | 'NORMAL';

export type WorkflowStatus =
  | 'COMPLETE'
  | 'INSUFFICIENT_INFORMATION'
  | 'TOOL_ERROR';

export type ResearchOutcomeStatus = 'SUCCESS' | 'NO_EVIDENCE' | 'TOOL_ERROR';

export type WorkflowStageId =
  | 'vehicle_report'
  | 'triage_plan'
  | 'web_research'
  | 'final_report';

export interface TriageReportedFacts {
  yearMakeModelEngine: string;
  symptoms: string[];
  timingWhenOccur: string;
  recentRepairs: string;
  warningLights: string;
  brakingSteeringIssues: string;
  obdCodes: string;
  additionalContext: string[];
}

export interface TriagePlanResult {
  reportedFacts: TriageReportedFacts;
  missingInformation: string[];
  urgency: {
    level: UrgencyLevel;
    label: string;
    rationale: string;
    safetyOverrideTriggered: boolean;
    immediateSafetyDirective: string;
  };
  searchQuery: string;
  decisionSummary: string;
  sufficientForFullDiagnosisLeads: boolean;
}

export interface ResearchSource {
  title: string;
  url: string;
  observation: string;
}

export interface ResearchStepResult {
  toolName: 'google_search';
  requestedQuery: string;
  executedQueries: string[];
  status: ResearchOutcomeStatus;
  sources: ResearchSource[];
  summaryObservation: string;
  errorDetail: string | null;
  limitations: string;
}

export interface PossibleCause {
  title: string;
  evidence: string;
  uncertainties: string;
}

export interface ExecutionTrace {
  decisionSummary: string;
  toolCallAndQuery: string;
  sourceObservations: string[];
  finalAnswerSummary: string;
}

export interface TroubleshootingReportResult {
  urgency: {
    level: UrgencyLevel;
    headline: string;
    directive: string;
  };
  reportedFacts: string[];
  unknowns: string[];
  possibleCauses: PossibleCause[];
  safeNextSteps: string[];
  followUpQuestions: string[];
  mechanicHandoffSummary: string;
  executionTrace: ExecutionTrace;
  status: WorkflowStatus;
  stopCondition: string;
}

export interface WorkflowRunResult {
  runId: string;
  startedAt: string;
  completedAt: string;
  vehicleReportInput: string;
  triage: TriagePlanResult;
  research: ResearchStepResult;
  report: TroubleshootingReportResult;
}

export type StreamEvent =
  | { type: 'stage_start'; stage: WorkflowStageId }
  | { type: 'triage_complete'; data: TriagePlanResult }
  | { type: 'research_complete'; data: ResearchStepResult }
  | { type: 'report_complete'; data: WorkflowRunResult }
  | { type: 'error'; message: string; code?: string };
