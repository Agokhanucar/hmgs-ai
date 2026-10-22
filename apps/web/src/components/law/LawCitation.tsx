import { Group, Paper, Text } from '@mantine/core';
import classes from './LawCitation.module.css';

/** A law article an explanation relies on. Every AI explanation must show at least one. */
export interface Citation {
  /** Short code of the law, e.g. 'AY' for Anayasa */
  law: string;
  article: number;
  title: string;
  /** Verbatim article text */
  text: string;
}

export const formatArticleRef = (law: string, article: number) => `${law} m. ${article}`;

export function LawCitation({ citation }: { citation: Citation }) {
  return (
    <Paper className={classes.root} withBorder p="sm">
      <Group gap="xs" align="baseline" wrap="wrap">
        <Text ff="monospace" fz="sm" fw={500} c="bordo">
          {formatArticleRef(citation.law, citation.article)}
        </Text>
        <Text fz="xs" c="dimmed">
          {citation.title}
        </Text>
      </Group>
      <blockquote className={classes.quote}>“{citation.text}”</blockquote>
    </Paper>
  );
}
