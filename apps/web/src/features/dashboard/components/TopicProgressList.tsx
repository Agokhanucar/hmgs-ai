import { Group, Paper, Progress, Stack, Text } from '@mantine/core';
import { topicLevel, type TopicLevel, type TopicProgress } from '../types';
import classes from './dashboard.module.css';

const LEVEL_COLOR: Record<TopicLevel, string> = {
  weak: 'red',
  mid: 'yellow',
  good: 'green',
};

export function TopicProgressList({ topics }: { topics: TopicProgress[] }) {
  return (
    <Paper withBorder>
      {topics.map((topic) => {
        const level = topicLevel(topic.accuracy);
        const color = LEVEL_COLOR[level];
        return (
          <Stack key={topic.id} gap={6} px="lg" py="sm" className={classes.topic}>
            <Group justify="space-between" wrap="nowrap" gap="sm">
              <Group gap="xs" align="baseline" wrap="wrap">
                <Text fz="sm" fw={500}>
                  {topic.name}
                </Text>
                <Text ff="monospace" fz="xs" c="dimmed">
                  {topic.articles}
                </Text>
                {level === 'weak' && (
                  <Text fz="xs" fw={600} c="red">
                    Zayıf konu
                  </Text>
                )}
              </Group>
              <Text
                fz="sm"
                fw={600}
                c={level === 'good' ? undefined : color}
                className={classes.num}
              >
                %{topic.accuracy}
              </Text>
            </Group>
            <Progress value={topic.accuracy} color={color} size="sm" aria-label={topic.name} />
          </Stack>
        );
      })}
    </Paper>
  );
}
