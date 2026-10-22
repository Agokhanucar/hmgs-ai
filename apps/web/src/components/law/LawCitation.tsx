import { Group, Paper, Text } from '@mantine/core';
import type { Citation } from '@hmgs/contracts';
import classes from './LawCitation.module.css';

export const formatArticleRef = (law: string, article: number) => `${law} m. ${article}`;

/** A law article an explanation relies on. Every explanation shown to users must have one. */
export function LawCitation({ citation, lawName }: { citation: Citation; lawName?: string }) {
  return (
    <Paper className={classes.root} withBorder p="sm">
      <Group gap="xs" align="baseline" wrap="wrap">
        <Text ff="monospace" fz="sm" fw={500} c="bordo">
          {formatArticleRef(citation.law, citation.article)}
        </Text>
        {lawName && (
          <Text fz="xs" c="dimmed">
            {lawName}
          </Text>
        )}
      </Group>
      <blockquote className={classes.quote}>“{citation.quote}”</blockquote>
    </Paper>
  );
}
