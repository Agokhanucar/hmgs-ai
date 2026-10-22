import { Paper, SimpleGrid, Stack, Text } from '@mantine/core';
import type { QuestionStatus } from '@hmgs/contracts';
import { QuestionStatusBadge } from '@/components/status/QuestionStatusBadge';
import classes from './review.module.css';

const STAGES: { status: QuestionStatus; note?: string }[] = [
  { status: 'draft', note: 'onay bekliyor' },
  { status: 'approved', note: 'yayın bekliyor' },
  { status: 'published' },
  { status: 'rejected' },
];

export function PipelineSummary({ counts }: { counts: Record<QuestionStatus, number> }) {
  return (
    <Paper withBorder>
      <SimpleGrid cols={{ base: 2, sm: 4 }} spacing={0}>
        {STAGES.map((stage) => (
          <Stack key={stage.status} gap={4} p="md" className={classes.stage}>
            <Text component="div" fz="xs" c="dimmed">
              <QuestionStatusBadge status={stage.status} /> {stage.note}
            </Text>
            <Text ff="heading" fz={24} fw={600} className={classes.num}>
              {counts[stage.status]}
            </Text>
          </Stack>
        ))}
      </SimpleGrid>
    </Paper>
  );
}
