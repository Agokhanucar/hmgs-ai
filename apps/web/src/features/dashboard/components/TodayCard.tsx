import { Button, Paper, Stack, Text, Title } from '@mantine/core';
import Link from 'next/link';
import type { DashboardSummary } from '../types';
import classes from './dashboard.module.css';

export function TodayCard({ todaySet }: Pick<DashboardSummary, 'todaySet'>) {
  return (
    <Paper p="lg" className={classes.today}>
      <Stack gap="sm" align="flex-start">
        <Text fz="xs" tt="uppercase" fw={600} lts="0.08em" opacity={0.75}>
          Bugünkü çalışma
        </Text>
        <Title order={2} fz="xl">
          {todaySet.title}
        </Title>
        <Text fz="sm" opacity={0.85}>
          {todaySet.breakdown} Tahmini süre {todaySet.estimatedMinutes} dakika.
        </Text>
        <Button
          component={Link}
          href={`/practice/${todaySet.subjectSlug}`}
          variant="white"
          color="navy"
        >
          Çözmeye başla
        </Button>
      </Stack>
    </Paper>
  );
}
