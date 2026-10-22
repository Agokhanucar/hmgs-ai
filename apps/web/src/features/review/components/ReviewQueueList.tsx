import { Group, Paper, Text, UnstyledButton } from '@mantine/core';
import { formatArticleRef } from '@/components/law/LawCitation';
import { QuestionStatusBadge } from '@/components/status/QuestionStatusBadge';
import { hasSourceMismatch, type ReviewItem } from '../types';
import classes from './review.module.css';

interface Props {
  items: ReviewItem[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

export function ReviewQueueList({ items, selectedId, onSelect }: Props) {
  if (items.length === 0) {
    return (
      <Paper withBorder p="lg">
        <Text c="dimmed" fz="sm">
          Kuyruk boş. AI'ın ürettiği yeni sorular burada görünecek.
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
            <QuestionStatusBadge status={item.status} flagged={hasSourceMismatch(item)} />
            <Text span ff="monospace" fz="xs" c="bordo">
              {formatArticleRef(item.citation.law, item.citation.article)}
            </Text>
            <span>{item.topic}</span>
            <span>· {item.createdAgo}</span>
          </Group>
          <Text fz="sm" fw={500} lineClamp={2}>
            {item.text}
          </Text>
        </UnstyledButton>
      ))}
    </Paper>
  );
}
