'use client';

import { Alert, Grid, Skeleton, Stack, Text, Title } from '@mantine/core';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { reviewQueueQuery } from '../queries';
import { PipelineSummary } from './PipelineSummary';
import { ReviewDetail } from './ReviewDetail';
import { ReviewQueueList } from './ReviewQueueList';

export function ReviewView() {
  const { data: queue, isPending, isError } = useQuery(reviewQueueQuery);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Keep the selection valid: after publish/reject the selected item leaves the queue.
  const selected = queue?.items.find((item) => item.id === selectedId) ?? queue?.items[0] ?? null;

  return (
    <Stack gap="lg">
      <Stack gap={4}>
        <Text fz="xs" tt="uppercase" fw={600} c="dimmed" lts="0.08em">
          Editör paneli
        </Text>
        <Title order={1}>Onay kuyruğu</Title>
        <Text c="dimmed">
          AI&apos;ın ürettiği sorular burada bekler. Dayanak maddeyi kontrol etmeden onaylama.
        </Text>
      </Stack>

      {isError && <Alert color="red">Kuyruk yüklenemedi. Sayfayı yenileyip tekrar dene.</Alert>}

      {isPending ? (
        <Stack gap="md">
          <Skeleton h={80} />
          <Skeleton h={320} />
        </Stack>
      ) : (
        queue && (
          <>
            <PipelineSummary queue={queue} />
            <Grid gap="md" align="flex-start">
              <Grid.Col span={{ base: 12, lg: 4 }}>
                <ReviewQueueList
                  items={queue.items}
                  selectedId={selected?.id ?? null}
                  onSelect={setSelectedId}
                />
              </Grid.Col>
              <Grid.Col span={{ base: 12, lg: 8 }}>
                {selected && <ReviewDetail key={selected.id} item={selected} />}
              </Grid.Col>
            </Grid>
          </>
        )
      )}
    </Stack>
  );
}
