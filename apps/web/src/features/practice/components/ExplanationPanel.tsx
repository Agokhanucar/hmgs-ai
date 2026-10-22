import { Anchor, Button, Group, Paper, Stack, Text, Title } from '@mantine/core';
import { IconCircleCheck, IconCircleX } from '@tabler/icons-react';
import { LawCitation } from '@/components/law/LawCitation';
import type { PracticeQuestion } from '../types';

interface Props {
  question: PracticeQuestion;
  isCorrect: boolean;
  onNext: () => void;
  onReset: () => void;
}

export function ExplanationPanel({ question, isCorrect, onNext, onReset }: Props) {
  return (
    <Paper withBorder p="lg">
      <Stack gap="md">
        <Group gap="xs" c={isCorrect ? 'green' : 'red'} fw={600}>
          {isCorrect ? <IconCircleCheck size={20} /> : <IconCircleX size={20} />}
          <span>
            {isCorrect ? 'Doğru.' : 'Yanlış.'} Doğru cevap {question.correctKey}.
          </span>
        </Group>

        <Title order={3} fz="lg">
          Açıklama
        </Title>
        <Text c="dimmed" maw="65ch">
          {question.explanation}
        </Text>

        {/* Content rule: an explanation is never shown without the articles it relies on */}
        <Stack gap="sm">
          {question.citations.map((citation) => (
            <LawCitation key={`${citation.law}-${citation.article}`} citation={citation} />
          ))}
        </Stack>

        {!isCorrect && (
          <Paper p="sm" bg="var(--mantine-color-yellow-light)">
            <Stack gap={6}>
              <Text fz="sm">
                <Text span fw={600} c="yellow.8">
                  Tekrar önerisi.
                </Text>{' '}
                {question.reviewTip.text}
              </Text>
              <Anchor component="button" type="button" fz="sm" fw={600} ta="left">
                Konu anlatımını aç: {question.reviewTip.topicTitle}
              </Anchor>
            </Stack>
          </Paper>
        )}

        <Group
          gap="lg"
          fz="xs"
          c="dimmed"
          pt="sm"
          style={{ borderTop: '1px solid var(--mantine-color-default-border)' }}
        >
          <span>
            <b>Kaynak:</b> {question.source}
          </span>
          <span>
            <b>Onaylayan:</b> {question.approvedBy}, {question.approvedAt} (örnek)
          </span>
        </Group>

        <Group gap="sm">
          <Button onClick={onNext}>Sonraki soru</Button>
          <Button variant="default" onClick={onReset}>
            Soruyu sıfırla
          </Button>
        </Group>
      </Stack>
    </Paper>
  );
}
