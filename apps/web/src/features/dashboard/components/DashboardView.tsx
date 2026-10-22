'use client';

import { Alert, Anchor, Grid, Group, Skeleton, Stack, Text, Title } from '@mantine/core';
import { useQuery } from '@tanstack/react-query';
import { useCurrentUser } from '@/features/auth/queries';
import { dashboardSummaryQuery } from '../queries';
import { ExamCountdown } from './ExamCountdown';
import { TodayCard } from './TodayCard';
import { TopicProgressList } from './TopicProgressList';
import { WeeklyActivityChart } from './WeeklyActivityChart';
import { WeeklySummary } from './WeeklySummary';

export function DashboardView() {
  const { data, isPending, isError } = useQuery(dashboardSummaryQuery);
  const { user } = useCurrentUser();

  if (isError) return <Alert color="red">Panel yüklenemedi. Sayfayı yenileyip tekrar dene.</Alert>;
  if (isPending) {
    return (
      <Stack gap="lg">
        <Skeleton h={72} />
        <Skeleton h={180} />
        <Skeleton h={320} />
      </Stack>
    );
  }

  return (
    <Stack gap="lg">
      <Stack gap={4}>
        <Text fz="xs" tt="uppercase" fw={600} c="dimmed" lts="0.08em">
          {data.dateLabel}
        </Text>
        <Title order={1}>Merhaba, {user?.displayName.split(' ')[0] ?? data.firstName}</Title>
        <Text c="dimmed">{data.focusMessage}</Text>
      </Stack>

      <Grid gap="md">
        <Grid.Col span={{ base: 12, sm: 7 }}>
          <TodayCard todaySet={data.todaySet} />
        </Grid.Col>
        <Grid.Col span={{ base: 12, sm: 5 }}>
          <ExamCountdown exam={data.exam} />
        </Grid.Col>
      </Grid>

      <WeeklySummary week={data.week} />

      <Stack gap="sm">
        <Group justify="space-between" align="baseline">
          <Title order={2} fz="lg">
            Konulara göre başarı
          </Title>
          <Anchor href="/topics" fz="sm" fw={600}>
            Tüm konular
          </Anchor>
        </Group>
        <TopicProgressList topics={data.topics} />
      </Stack>

      <WeeklyActivityChart activity={data.activity} />

      <Text fz="xs" c="dimmed">
        Bu ekrandaki tüm sayılar örnektir.
      </Text>
    </Stack>
  );
}
