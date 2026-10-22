'use client';

import { Alert, Badge, Button, Group, Paper, Progress, Skeleton, Stack, Text } from '@mantine/core';
import { useQuery } from '@tanstack/react-query';
import type { AnswerResultDto, OptionKey } from '@hmgs/contracts';
import { useState } from 'react';
import { DIFFICULTY_LABEL } from '@/features/questions/labels';
import { QuestionStem } from '@/features/questions/components/QuestionStem';
import { nextQuestionQuery, useCheckAnswer } from '../queries';
import { AnswerOption, type OptionState } from './AnswerOption';
import { ExplanationPanel } from './ExplanationPanel';
import { SessionSummary, type AnsweredItem } from './SessionSummary';
import classes from './practice.module.css';

function optionState(key: OptionKey, result: AnswerResultDto | undefined): OptionState {
  if (!result) return 'idle';
  if (key === result.correctKey) return 'correct';
  if (key === result.selectedKey) return 'wrong';
  return 'dim';
}

export function PracticeView({ subject }: { subject: string }) {
  const [seenIds, setSeenIds] = useState<string[]>([]);
  const [answered, setAnswered] = useState<AnsweredItem[]>([]);
  const [ended, setEnded] = useState(false);
  const { data: question, isPending, error } = useQuery(nextQuestionQuery(subject, seenIds));
  const check = useCheckAnswer();
  const result = check.data;

  const restart = () => {
    setSeenIds([]);
    setAnswered([]);
    setEnded(false);
    check.reset();
  };

  if (error) return <Alert color="red">{error.message}</Alert>;
  if (isPending) {
    return (
      <Stack gap="md">
        <Skeleton h={40} />
        <Skeleton h={360} />
      </Stack>
    );
  }
  if (ended || question === null) {
    return <SessionSummary items={answered} finishedAll={question === null} onRestart={restart} />;
  }

  const select = (selectedKey: OptionKey) =>
    check.mutate(
      { questionId: question.id, selectedKey },
      {
        onSuccess: (answer) =>
          setAnswered((items) => [
            ...items,
            {
              questionId: question.id,
              topicName: question.topic.name,
              isCorrect: answer.isCorrect,
            },
          ]),
      },
    );

  const next = () => {
    setSeenIds((ids) => [...ids, question.id]);
    check.reset();
  };

  const position = Math.min(seenIds.length + 1, question.totalInSubject);
  const correctSoFar = answered.filter((item) => item.isCorrect).length;

  return (
    <Stack gap="lg">
      <Stack gap="xs">
        <Group justify="space-between" fz="sm" c="dimmed">
          <span>
            {question.subject.name} › {question.topic.name}
          </span>
          <span className={classes.num}>
            {correctSoFar}/{answered.length} doğru
          </span>
        </Group>
        <Group gap="md" wrap="nowrap" fz="sm">
          <span className={classes.num}>
            Soru {position} / {question.totalInSubject}
          </span>
          <Progress value={(position / question.totalInSubject) * 100} flex={1} size="sm" />
          {answered.length > 0 && (
            <Button variant="subtle" size="compact-sm" onClick={() => setEnded(true)}>
              Oturumu bitir
            </Button>
          )}
        </Group>
      </Stack>

      <Paper withBorder p="lg">
        <Stack gap="lg">
          <Group gap="xs" fz="xs" c="dimmed">
            <Badge color="green" variant="light">
              Editör onaylı
            </Badge>
            <span>Zorluk: {DIFFICULTY_LABEL[question.difficulty]}</span>
          </Group>
          <Text className={classes.stem}>
            <QuestionStem stem={question.stem} negativeTerm={question.negativeTerm} />
          </Text>
          <Stack gap={8}>
            {question.options.map((option) => (
              <AnswerOption
                key={option.key}
                letter={option.key}
                text={option.text}
                state={optionState(option.key, result)}
                disabled={!!result || check.isPending}
                onSelect={() => select(option.key)}
              />
            ))}
          </Stack>
          {check.error && <Alert color="red">{check.error.message}</Alert>}
        </Stack>
      </Paper>

      {result && <ExplanationPanel question={question} result={result} onNext={next} />}
    </Stack>
  );
}
