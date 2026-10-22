import { Badge } from '@mantine/core';
import type { QuestionStatus } from '@hmgs/contracts';

/** Editorial workflow: taslak → onaylı → yayında. Nothing reaches students before 'published'. */
export const STATUS_META: Record<QuestionStatus, { label: string; color: string }> = {
  draft: { label: 'Taslak', color: 'gray' },
  approved: { label: 'Onaylı', color: 'navy' },
  published: { label: 'Yayında', color: 'green' },
  rejected: { label: 'Reddedildi', color: 'red' },
};

export function QuestionStatusBadge({ status }: { status: QuestionStatus }) {
  const { label, color } = STATUS_META[status];
  return (
    <Badge color={color} variant="light">
      {label}
    </Badge>
  );
}
