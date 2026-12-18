import { Badge } from "@/components/ui/badge";
import { RECORD_STATUS_LABEL, RECORD_STATUS_TONE, type RecordStatus } from "../types";

export function RecordStatusBadge({ status }: { status: RecordStatus }) {
  return <Badge tone={RECORD_STATUS_TONE[status]}>{RECORD_STATUS_LABEL[status]}</Badge>;
}
