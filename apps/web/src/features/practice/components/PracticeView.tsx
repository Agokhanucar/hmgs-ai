'use client';

import { Alert, Badge, Group, Paper, Progress, Skeleton, Stack, Text } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { useQuery } from '@tanstack/react-query';
import { Fragment, useState } from 'react';
import { currentQuestionQuery } from '../queries';
import type { OptionKey, PracticeQuestion } from '../types';
import { AnswerOption, type OptionState } from './AnswerOption';
import { ExplanationPanel } from './ExplanationPanel';
import classes from './practice.module.css';

function optionState(key: OptionKey, selected: OptionKey | null, correct: OptionKey): OptionState {
  if (selected === null) return 'idle';
  if (key === correct) return 'correct';
  if (key === selected) return 'wrong';
  return 'dim';
}

/** Underlines the negative term, as printed exam questions do. */
function QuestionStem({ question }: { question: PracticeQuestion }) {
  const { text, negativeTerm } = question;
  const parts = negativeTerm ? text.split(negativeTerm) : [text];
  return (
    <Text className={classes.stem}>
      {parts.map((part, index) => (
        <Fragment key={index}>
          {part}
          {index < parts.length - 1 && <u>{negativeTerm}</u>}
        </Fragment>
      ))}
    </Text>
  );
}

export function PracticeView({ subject }: { subject: string }) {
  const { data: question, isPending, error } = useQuery(currentQuestionQuery(subject));
  const [selected, setSelected] = useState<OptionKey | null>(null);

  if (isPending) {
    return (
      <Stack gap="md">
        <Skeleton h={40} />
        <Skeleton h={360} />
      </Stack>
    );
  }
  if (error) return <Alert color="yellow">{error.message}</Alert>;

  const answered = selected !== null;
  const reset = () => setSelected(null);

  return (
    <Stack gap="lg">
      <Stack gap="xs">
        <Text fz="sm" c="dimmed">
          {question.subjectName} › {question.topicName}
        </Text>
        <Group gap="md" wrap="nowrap" fz="sm">
          <span className={classes.num}>
            Soru {question.position} / {question.total}
          </span>
          <Progress value={(question.position / question.total) * 100} flex={1} size="sm" />
        </Group>
      </Stack>

      <Paper withBorder p="lg">
        <Stack gap="lg">
          <Group gap="xs" fz="xs" c="dimmed">
            <Badge color="green" variant="light">
              Editör onaylı
            </Badge>
            <span>Zorluk: {question.difficulty}</span>
          </Group>
          <QuestionStem question={question} />
          <Stack gap={8}>
            {question.options.map((option) => (
              <AnswerOption
                key={option.key}
                letter={option.key}
                text={option.text}
                state={optionState(option.key, selected, question.correctKey)}
                disabled={answered}
                onSelect={() => setSelected(option.key)}
              />
            ))}
          </Stack>
        </Stack>
      </Paper>

      {answered && (
        <ExplanationPanel
          question={question}
          isCorrect={selected === question.correctKey}
          onReset={reset}
          onNext={() => {
            reset();
            notifications.show({ message: 'Örnek sette tek soru var. Soru sıfırlandı.' });
          }}
        />
      )}
    </Stack>
  );
}
