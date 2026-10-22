import { Paper, Stack, Text } from '@mantine/core';
import type { DashboardSummary } from '../types';
import classes from './dashboard.module.css';

export function ExamCountdown({ exam }: Pick<DashboardSummary, 'exam'>) {
  return (
    <Paper withBorder p="lg" h="100%">
      <Stack gap={6}>
        <Text fz="xs" tt="uppercase" fw={600} lts="0.08em" c="dimmed">
          Sınava kalan
        </Text>
        <Text ff="heading" fz={44} lh={1} fw={600} c="bordo" className={classes.num}>
          {exam.daysLeft} gün
        </Text>
        <Text fz="xs" c="dimmed">
          Hedef tarih: {exam.dateLabel} (örnek)
        </Text>
      </Stack>
    </Paper>
  );
}
