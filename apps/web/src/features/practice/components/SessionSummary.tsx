import { Alert, Button, Group, Paper, Progress, Stack, Text, Title } from '@mantine/core';
import { IconTargetArrow } from '@tabler/icons-react';
import classes from './practice.module.css';

export interface AnsweredItem {
  questionId: string;
  topicName: string;
  isCorrect: boolean;
}

interface TopicScore {
  name: string;
  correct: number;
  total: number;
  rate: number;
}

function scoreByTopic(items: AnsweredItem[]): TopicScore[] {
  const topics = new Map<string, { correct: number; total: number }>();
  for (const item of items) {
    const entry = topics.get(item.topicName) ?? { correct: 0, total: 0 };
    entry.total += 1;
    if (item.isCorrect) entry.correct += 1;
    topics.set(item.topicName, entry);
  }
  return [...topics.entries()]
    .map(([name, { correct, total }]) => ({ name, correct, total, rate: correct / total }))
    .sort((a, b) => a.rate - b.rate);
}

const rateColor = (rate: number) => (rate < 0.55 ? 'red' : rate < 0.7 ? 'yellow' : 'green');

interface Props {
  items: AnsweredItem[];
  finishedAll: boolean;
  onRestart: () => void;
}

export function SessionSummary({ items, finishedAll, onRestart }: Props) {
  const correct = items.filter((item) => item.isCorrect).length;
  const topics = scoreByTopic(items);
  const weakest = topics.find((topic) => topic.rate < 0.7);

  return (
    <Stack gap="lg">
      <Stack gap={4}>
        <Text fz="xs" tt="uppercase" fw={600} c="dimmed" lts="0.08em">
          Oturum sonucu
        </Text>
        <Title order={1}>
          {items.length === 0 ? 'Henüz soru çözmedin' : `${items.length} sorudan ${correct} doğru`}
        </Title>
        {finishedAll && (
          <Text c="dimmed">
            Bu derste yayındaki tüm soruları çözdün. Yeni sorular eklendikçe burada çıkacak.
          </Text>
        )}
      </Stack>

      {weakest && (
        <Alert color="red" icon={<IconTargetArrow size={18} />} title="Önce bu konuya çalış">
          <b>{weakest.name}</b> konusunda {weakest.total} sorudan {weakest.correct} doğru (%
          {Math.round(weakest.rate * 100)}). Bu konudaki açıklamalarda geçen maddeleri tekrar oku.
        </Alert>
      )}

      {topics.length > 0 && (
        <Paper withBorder>
          {topics.map((topic) => (
            <Stack key={topic.name} gap={6} px="lg" py="sm" className={classes.topicRow}>
              <Group justify="space-between" wrap="nowrap">
                <Text fz="sm" fw={500}>
                  {topic.name}
                </Text>
                <Text fz="sm" fw={600} c={rateColor(topic.rate)} className={classes.num}>
                  {topic.correct}/{topic.total}
                </Text>
              </Group>
              <Progress value={topic.rate * 100} color={rateColor(topic.rate)} size="sm" />
            </Stack>
          ))}
        </Paper>
      )}

      <Group>
        <Button onClick={onRestart}>Yeni oturum başlat</Button>
      </Group>
    </Stack>
  );
}
