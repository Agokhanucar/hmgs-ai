import { Alert, Button, Group, Paper, SimpleGrid, Stack, Text, Title } from '@mantine/core';
import { IconAlertTriangle, IconCircleCheck } from '@tabler/icons-react';
import { LawCitation } from '@/components/law/LawCitation';
import { QuestionStatusBadge } from '@/components/status/QuestionStatusBadge';
import { useReviewAction } from '../queries';
import { hasSourceMismatch, type ReviewItem } from '../types';
import classes from './review.module.css';

const LETTERS = ['A', 'B', 'C', 'D', 'E'];

export function ReviewDetail({ item }: { item: ReviewItem }) {
  const approve = useReviewAction('approve');
  const publish = useReviewAction('publish');
  const reject = useReviewAction('reject');
  const fixCitation = useReviewAction('fixCitation');

  const mismatch = hasSourceMismatch(item);
  const busy = approve.isPending || publish.isPending || reject.isPending || fixCitation.isPending;

  return (
    <Paper withBorder p="lg">
      <Stack gap="lg">
        <Group gap="xs" fz="xs" c="dimmed">
          <QuestionStatusBadge status={item.status} />
          <Text span ff="monospace" fz="xs">
            {item.id}
          </Text>
          <span>{item.topic}</span>
          <span>· AI üretimi</span>
        </Group>

        <Title order={2} fz="lg" fw={500} lh={1.45}>
          {item.text}
        </Title>

        <Stack gap={4} component="ol" m={0} p={0} style={{ listStyle: 'none' }}>
          {item.options.map((option, index) => {
            const isKey = index === item.answerIndex;
            return (
              <Group
                key={option}
                component="li"
                gap="sm"
                px="sm"
                py={6}
                wrap="nowrap"
                className={isKey ? classes.answerKey : undefined}
              >
                <Text fw={600} fz="sm" c={isKey ? 'green' : 'dimmed'} w={16}>
                  {LETTERS[index]}
                </Text>
                <Text fz="sm">
                  {option}
                  {isKey && ' · cevap anahtarı'}
                </Text>
              </Group>
            );
          })}
        </Stack>

        {mismatch ? (
          <Alert color="yellow" icon={<IconAlertTriangle size={18} />} title="Kaynak uyuşmazlığı">
            Açıklama m. {item.citedArticle}&apos;e atıf yapıyor, ama dayanak madde m.{' '}
            {item.citation.article}. Atfı düzeltmeden soru onaylanamaz.
          </Alert>
        ) : (
          <Alert color="green" icon={<IconCircleCheck size={18} />} title="Kaynak doğrulandı">
            Açıklamadaki atıf ile veritabanından getirilen madde eşleşiyor.
          </Alert>
        )}

        <SimpleGrid cols={{ base: 1, md: 2 }} spacing="md">
          <Stack gap={8}>
            <Text fz="xs" tt="uppercase" fw={600} c="dimmed" lts="0.08em">
              AI açıklaması
            </Text>
            <Text fz="sm" c="dimmed" className={classes.aiText}>
              {item.aiExplanation}
            </Text>
          </Stack>
          <Stack gap={8}>
            <Text fz="xs" tt="uppercase" fw={600} c="dimmed" lts="0.08em">
              Dayanak madde (veritabanından)
            </Text>
            <LawCitation citation={item.citation} />
          </Stack>
        </SimpleGrid>

        <Group gap="sm">
          {item.status === 'draft' ? (
            <Button
              disabled={mismatch || busy}
              loading={approve.isPending}
              onClick={() => approve.mutate(item.id)}
            >
              Onayla
            </Button>
          ) : (
            <Button
              disabled={busy}
              loading={publish.isPending}
              onClick={() => publish.mutate(item.id)}
            >
              Yayınla
            </Button>
          )}
          {mismatch && (
            <Button
              variant="default"
              disabled={busy}
              loading={fixCitation.isPending}
              onClick={() => fixCitation.mutate(item.id)}
            >
              Atfı m. {item.citation.article} olarak düzelt
            </Button>
          )}
          <Button
            variant="default"
            c="red"
            disabled={busy}
            loading={reject.isPending}
            onClick={() => reject.mutate(item.id)}
          >
            Reddet
          </Button>
        </Group>

        <Stack gap={2} fz="xs" c="dimmed">
          <span>Üretildi: ai-service · RAG ile dayanak madde getirildi · {item.createdAgo}</span>
          {item.approvedBy && <span>Onaylayan: {item.approvedBy} (örnek)</span>}
        </Stack>
      </Stack>
    </Paper>
  );
}
