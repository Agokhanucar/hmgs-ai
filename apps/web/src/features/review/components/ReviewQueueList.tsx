import { Group, Paper, Text, UnstyledButton } from '@mantine/core';
import type { QuestionDto } from '@hmgs/contracts';
import { formatArticleRef } from '@/components/law/LawCitation';
import { QuestionStatusBadge } from '@/components/status/QuestionStatusBadge';
import classes from './review.module.css';

interface Props {
  items: QuestionDto[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

export function ReviewQueueList({ items, selectedId, onSelect }: Props) {
  if (items.length === 0) {
    return (
      <Paper withBorder p="lg">
        <Text c="dimmed" fz="sm">
          Kuyruk boş. Yeni yazılan sorular burada onay bekler.
        </Text>
      </Paper>
    );
  }

  return (
    <Paper withBorder style={{ overflow: 'hidden' }}>
      {items.map((item) => (
        <UnstyledButton
          key={item.id}
          className={classes.item}
          data-active={item.id === selectedId || undefined}
          onClick={() => onSelect(item.id)}
        >
          <Group gap="xs" fz="xs" c="dimmed" wrap="wrap">
            <QuestionStatusBadge status={item.status} />
            {item.citations[0] && (
              <Text span ff="monospace" fz="xs" c="bordo">
                {formatArticleRef(item.citations[0].law, item.citations[0].article)}
              </Text>
            )}
            <span>{item.topic.name}</span>
            <span>· {item.createdBy.name}</span>
          </Group>
          <Text fz="sm" fw={500} lineClamp={2}>
            {item.stem}
          </Text>
        </UnstyledButton>
      ))}
    </Paper>
  );
}
