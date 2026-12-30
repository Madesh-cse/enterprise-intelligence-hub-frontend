export type ResearchType = "internal" | "web" | "both";

export type ResearchPriority = "high" | "medium" | "low";

export interface ResearchRequest {
  question: string;
  knowledge_base_id: string;
  internal_top_k: number;
  web_max_results: number;
  relevance_threshold: number;
}

export interface ResearchTask {
  task_id: number;
  title: string;
  description: string;
  research_type: ResearchType;
  priority: ResearchPriority;
}

export interface ResearchExecutionSummary {
  total_tasks: number;
  total_collected_evidence: number;
  total_relevant_evidence: number;
  total_irrelevant_evidence: number;
  total_synthesis_sources: number;
}

export interface ResearchFinding {
  title: string;
  claim: string;
  explanation: string;
  supporting_evidence_ids: string[];
}

export interface ResearchRecommendation {
  recommendation: string;
  rationale: string;
  supporting_evidence_ids: string[];
}

export interface ConflictingEvidence {
  description: string;
  evidence_ids: string[];
}

export interface ResearchSource {
  evidence_id: string;
  source_type: "internal" | "web";
  source_label: string | null;
  title: string | null;
  url: string | null;
  document_id: string | null;
  chunk_id: string | null;
}

export interface ResearchReport {
  task_title: string;
  executive_summary: string;
  key_findings: ResearchFinding[];
  recommendations: ResearchRecommendation[];
  knowledge_gaps: string[];
  conflicting_evidence: ConflictingEvidence[];
  sources: ResearchSource[];
  total_sources: number;
}

export interface ResearchTaskResult {
  task_id: number;
  task_title: string;
  research_type: ResearchType;
  collected_evidence_count: number;
  relevant_evidence_count: number;
  irrelevant_evidence_count: number;
  relevant_evidence: Record<string, unknown>[];
}

export interface ResearchResponse {
  original_question: string;
  research_objective: string;
  expected_output: string;
  research_plan: ResearchTask[];
  execution_summary: ResearchExecutionSummary;
  task_results: ResearchTaskResult[];
  final_report: ResearchReport;
}
