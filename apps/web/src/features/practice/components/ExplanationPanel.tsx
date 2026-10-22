import { Button, Group, Paper, Stack, Text, Title } from '@mantine/core';
import { IconCircleCheck, IconCircleX } from '@tabler/icons-react';
import type { AnswerResultDto, PracticeQuestionDto } from '@hmgs/contracts';
import { LawCitation } from '@/components/law/LawCitation';

interface Props {
  question: PracticeQuestionDto;
  result: AnswerResultDto;
  onNext: () => void;
}

export function ExplanationPanel({ question, result, onNext }: Props) {
  return (
    <Paper withBorder p="lg">
      <Stack gap="md">
        <Group gap="xs" c={result.isCorrect ? 'green' : 'red'} fw={600}>
          {result.isCorrect ? <IconCircleCheck size={20} /> : <IconCircleX size={20} />}
          <span>
            {result.isCorrect ? 'Doğru.' : `Yanlış. Senin cevabın ${result.selectedKey}.`} Doğru
            cevap {result.correctKey}.
          </span>
        </Group>

        <Title order={3} fz="lg">
          Açıklama
        </Title>
        <Text c="dimmed" maw="65ch">
          {result.explanation}
        </Text>

        {/* Content rule: an explanation is never shown without the articles it relies on */}
        <Stack gap="sm">
          {result.citations.map((citation) => (
            <LawCitation
              key={`${citation.law}-${citation.article}`}
              citation={citation}
              lawName={result.lawName}
            />
          ))}
        </Stack>

        {!result.isCorrect && (
          <Paper p="sm" bg="var(--mantine-color-yellow-light)">
            <Text fz="sm">
              <Text span fw={600} c="yellow.8">
                Tekrar önerisi.
              </Text>{' '}
              Bu soru <b>{question.topic.name}</b> konusundan. Yukarıdaki madde metnini bir kez daha
              oku; oturum sonunda bu konudaki başarını göreceksin.
            </Text>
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
            <b>Kaynak:</b> {result.lawName}
          </span>
          {question.approvedBy && (
            <span>
              <b>Onaylayan:</b> {question.approvedBy}
            </span>
          )}
        </Group>

        <Group gap="sm">
          <Button onClick={onNext}>Sonraki soru</Button>
        </Group>
      </Stack>
    </Paper>
  );
}
