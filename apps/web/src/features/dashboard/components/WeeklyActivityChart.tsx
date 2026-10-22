import { BarChart } from '@mantine/charts';
import { Group, Paper, Stack, Text, Title } from '@mantine/core';
import type { DailyActivity } from '../types';

export function WeeklyActivityChart({ activity }: { activity: DailyActivity[] }) {
  return (
    <Paper withBorder p="lg">
      <Stack gap="md">
        <Group justify="space-between" align="baseline">
          <Title order={2} fz="lg">
            Son 7 gün
          </Title>
          <Text fz="xs" c="dimmed">
            Günlük çözülen soru
          </Text>
        </Group>
        <BarChart
          h={160}
          data={activity}
          dataKey="day"
          series={[{ name: 'solved', label: 'Çözülen soru', color: 'navy.8' }]}
          gridAxis="y"
          tickLine="none"
          withTooltip
          barProps={{ radius: [4, 4, 0, 0] }}
        />
      </Stack>
    </Paper>
  );
}
