import { Text, UnstyledButton } from '@mantine/core';
import classes from './practice.module.css';

export type OptionState = 'idle' | 'correct' | 'wrong' | 'dim';

const MARK: Partial<Record<OptionState, string>> = {
  correct: 'Doğru cevap',
  wrong: 'Senin cevabın',
};

interface Props {
  letter: string;
  text: string;
  state: OptionState;
  disabled: boolean;
  onSelect: () => void;
}

export function AnswerOption({ letter, text, state, disabled, onSelect }: Props) {
  return (
    <UnstyledButton
      className={classes.option}
      data-state={state}
      disabled={disabled}
      onClick={onSelect}
    >
      <span className={classes.letter}>{letter}</span>
      <Text fz="sm">{text}</Text>
      <Text fz="xs" fw={600} c={state === 'correct' ? 'green' : 'red'}>
        {MARK[state]}
      </Text>
    </UnstyledButton>
  );
}
