import type { AiDocumentType } from "@/lib/ai-content/constants";
import type {
  CanonicalContentPackage,
  GenerationScope,
} from "@/lib/ai-content/canonical-schema";

export type AiDocumentStatus =
  | "uploaded"
  | "extracted"
  | "extraction_failed"
  | "superseded";

export type AiGenerationAction = "generate" | "regenerate" | "improve";

export type AiGenerationStatus =
  | "queued"
  | "processing"
  | "completed"
  | "completed_with_gaps"
  | "failed";

export type SiteAiDocument = {
  id: string;
  site_id: string;
  document_type: AiDocumentType;
  status: AiDocumentStatus;
  storage_path: string;
  original_filename: string | null;
  mime_type: string;
  byte_size: number;
  checksum_sha256: string | null;
  extracted_text: string | null;
  extracted_char_count: number | null;
  extraction_truncated: boolean;
  extraction_error: string | null;
  uploaded_by: string | null;
  created_at: string;
  updated_at: string;
};

export type FieldDecision = {
  status: "pending" | "applied" | "discarded";
  decided_at?: string;
};

export type ContentGenerationRun = {
  id: string;
  site_id: string;
  action: AiGenerationAction;
  status: AiGenerationStatus;
  scope: GenerationScope;
  idempotency_key: string;
  document_ids: string[];
  input_snapshot: Record<string, unknown>;
  canonical_package: CanonicalContentPackage | null;
  field_decisions: Record<string, FieldDecision>;
  missing_fields: string[];
  model: string | null;
  error: { message: string; code?: string } | null;
  created_by: string | null;
  started_at: string | null;
  finished_at: string | null;
  created_at: string;
  updated_at: string;
};

export type ActiveDocumentsByType = Partial<
  Record<AiDocumentType, SiteAiDocument>
>;
