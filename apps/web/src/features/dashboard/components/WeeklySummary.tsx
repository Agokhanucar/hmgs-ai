import { Paper, SimpleGrid, Stack, Text } from '@mantine/core';
import type { DashboardSummary } from '../types';
import classes from './dashboard.module.css';

export function WeeklySummary({ week }: Pick<DashboardSummary, 'week'>) {
  const stats = [
    { label: 'Çözülen soru', value: String(week.solved) },
    { label: 'Doğru oranı', value: `%${week.accuracy}` },
    { label: 'Kesintisiz çalışma', value: `${week.streakDays} gün` },
  ];

  return (
    <Paper withBorder aria-label="Haftalık özet">
      <SimpleGrid cols={3} spacing={0}>
        {stats.map((stat) => (
          <Stack key={stat.label} gap={2} px="md" py="sm" className={classes.stat}>
            <Text ff="heading" fz="xl" fw={600} className={classes.num}>
              {stat.value}
            </Text>
            <Text fz="xs" c="dimmed">
              {stat.label}
            </Text>
          </Stack>
        ))}
      </SimpleGrid>
    </Paper>
  );
}
