import { Paper, SimpleGrid, Stack, Text } from '@mantine/core';
import { QuestionStatusBadge, type QuestionStatus } from '@/components/status/QuestionStatusBadge';
import type { ReviewQueue } from '../types';
import classes from './review.module.css';

export function PipelineSummary({ queue }: { queue: ReviewQueue }) {
  const count = (status: QuestionStatus) =>
    queue.items.filter((item) => item.status === status).length;

  const stages: { status: QuestionStatus; value: number; note?: string }[] = [
    { status: 'draft', value: count('draft') },
    { status: 'approved', value: count('approved'), note: 'yayın bekliyor' },
    { status: 'published', value: queue.publishedTotal },
  ];

  return (
    <Paper withBorder>
      <SimpleGrid cols={3} spacing={0}>
        {stages.map((stage) => (
          <Stack key={stage.status} gap={4} p="md" className={classes.stage}>
            <Text component="div" fz="xs" c="dimmed">
              <QuestionStatusBadge status={stage.status} /> {stage.note}
            </Text>
            <Text ff="heading" fz={24} fw={600} className={classes.num}>
              {stage.value}
            </Text>
          </Stack>
        ))}
      </SimpleGrid>
    </Paper>
  );
}
