import { Badge } from '@mantine/core';

/** Editorial workflow: taslak → onaylı → yayında. Nothing reaches students before 'published'. */
export type QuestionStatus = 'draft' | 'approved' | 'published';

const STATUS: Record<QuestionStatus, { label: string; color: string }> = {
  draft: { label: 'Taslak', color: 'gray' },
  approved: { label: 'Onaylı', color: 'navy' },
  published: { label: 'Yayında', color: 'green' },
};

interface Props {
  status: QuestionStatus;
  /** Source check failed: the explanation cites a different article than the retrieved one */
  flagged?: boolean;
}

export function QuestionStatusBadge({ status, flagged = false }: Props) {
  if (flagged) {
    return (
      <Badge color="yellow" variant="light">
        Kaynak uyuşmazlığı
      </Badge>
    );
  }
  const { label, color } = STATUS[status];
  return (
    <Badge color={color} variant="light">
      {label}
    </Badge>
  );
}
