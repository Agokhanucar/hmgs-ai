'use client';

import { Alert, Grid, Group, Skeleton, Stack, Text, Title } from '@mantine/core';
import { IconPlus } from '@tabler/icons-react';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { LinkButton } from '@/components/LinkButton';
import { reviewQueueQuery } from '../queries';
import { PipelineSummary } from './PipelineSummary';
import { ReviewDetail } from './ReviewDetail';
import { ReviewQueueList } from './ReviewQueueList';

export function ReviewView() {
  const { data: queue, isPending, error } = useQuery(reviewQueueQuery);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Keep the selection valid: after publish/reject the selected item may leave the queue.
  const selected = queue?.items.find((item) => item.id === selectedId) ?? queue?.items[0] ?? null;

  return (
    <Stack gap="lg">
      <Group justify="space-between" align="flex-end" wrap="wrap">
        <Stack gap={4}>
          <Text fz="xs" tt="uppercase" fw={600} c="dimmed" lts="0.08em">
            Editör paneli
          </Text>
          <Title order={1}>Onay kuyruğu</Title>
          <Text c="dimmed">
            Yeni sorular burada bekler. Dayanak maddeyi kontrol etmeden onaylama.
          </Text>
        </Stack>
        <LinkButton href="/admin/questions/new" leftSection={<IconPlus size={16} />}>
          Yeni soru
        </LinkButton>
      </Group>

      {error && <Alert color="red">{error.message}</Alert>}

      {isPending ? (
        <Stack gap="md">
          <Skeleton h={80} />
          <Skeleton h={320} />
        </Stack>
      ) : (
        queue && (
          <>
            <PipelineSummary counts={queue.counts} />
            <Grid gap="md" align="flex-start">
              <Grid.Col span={{ base: 12, lg: 4 }}>
                <ReviewQueueList
                  items={queue.items}
                  selectedId={selected?.id ?? null}
                  onSelect={setSelectedId}
                />
              </Grid.Col>
              <Grid.Col span={{ base: 12, lg: 8 }}>
                {selected && <ReviewDetail key={selected.id} question={selected} />}
              </Grid.Col>
            </Grid>
          </>
        )
      )}
    </Stack>
  );
}
