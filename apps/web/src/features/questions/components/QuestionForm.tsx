'use client';

import {
  ActionIcon,
  Alert,
  Button,
  Group,
  NumberInput,
  Paper,
  Radio,
  SegmentedControl,
  Select,
  Stack,
  Text,
  TextInput,
  Textarea,
  Title,
} from '@mantine/core';
import { schemaResolver, useForm } from '@mantine/form';
import { IconInfoCircle, IconPlus, IconTrash } from '@tabler/icons-react';
import { useQuery } from '@tanstack/react-query';
import {
  OPTION_KEYS,
  questionInputSchema,
  type Difficulty,
  type QuestionDto,
  type QuestionInput,
} from '@hmgs/contracts';
import { useRouter } from 'next/navigation';
import { LinkButton } from '@/components/LinkButton';
import { subjectsQuery, useSaveQuestion } from '@/features/review/queries';
import { DIFFICULTY_LABEL } from '../labels';

const MAX_CITATIONS = 5;

const emptyCitation = (): QuestionInput['citations'][number] => ({
  law: 'AY',
  article: '',
  quote: '',
});

function initialValues(question?: QuestionDto): QuestionInput {
  if (!question) {
    return {
      topicId: '',
      difficulty: 'medium',
      stem: '',
      negativeTerm: '',
      options: OPTION_KEYS.map((key) => ({ key, text: '' })),
      correctKey: 'A',
      explanation: '',
      citations: [emptyCitation()],
    };
  }
  return {
    topicId: question.topic.id,
    difficulty: question.difficulty,
    stem: question.stem,
    negativeTerm: question.negativeTerm,
    options: question.options,
    correctKey: question.correctKey,
    explanation: question.explanation,
    citations: question.citations,
  };
}

export function QuestionForm({ question }: { question?: QuestionDto }) {
  const router = useRouter();
  const save = useSaveQuestion(question?.id);
  const { data: subjects } = useQuery(subjectsQuery);
  const form = useForm<QuestionInput>({
    mode: 'uncontrolled',
    initialValues: initialValues(question),
    // The same schema the gateway and content-service enforce.
    validate: schemaResolver(questionInputSchema, { sync: true }),
  });

  const topicOptions =
    subjects?.map((subject) => ({
      group: subject.name,
      items: subject.topics.map((topic) => ({
        value: topic.id,
        label: `${topic.name} (m. ${topic.articleFrom}–${topic.articleTo})`,
      })),
    })) ?? [];

  const citations = form.getValues().citations;

  return (
    <form
      onSubmit={form.onSubmit((values) =>
        save.mutate(values, { onSuccess: () => router.push('/admin/review') }),
      )}
    >
      <Stack gap="lg">
        <Stack gap={4}>
          <Text fz="xs" tt="uppercase" fw={600} c="dimmed" lts="0.08em">
            Editör paneli
          </Text>
          <Title order={1}>{question ? 'Soruyu düzenle' : 'Yeni soru'}</Title>
        </Stack>

        <Alert color="blue" icon={<IconInfoCircle size={18} />}>
          Soru taslak olarak kaydedilir ve başka bir editör onaylamadan yayına çıkmaz. Dayanak madde
          metnini Anayasa&apos;dan aynen kopyala.
          {question?.status === 'approved' && ' Bu soru onaylıydı; kaydedersen tekrar onaya düşer.'}
        </Alert>

        {save.error && <Alert color="red">{save.error.message}</Alert>}

        <Paper withBorder p="lg">
          <Stack gap="md">
            <Group grow align="flex-start" wrap="wrap">
              <Select
                label="Konu"
                placeholder="Konu seç"
                data={topicOptions}
                searchable
                key={form.key('topicId')}
                {...form.getInputProps('topicId')}
              />
              <Stack gap={4}>
                <Text fz="sm" fw={500}>
                  Zorluk
                </Text>
                <SegmentedControl
                  data={(['easy', 'medium', 'hard'] as Difficulty[]).map((value) => ({
                    value,
                    label: DIFFICULTY_LABEL[value],
                  }))}
                  key={form.key('difficulty')}
                  {...form.getInputProps('difficulty')}
                />
              </Stack>
            </Group>

            <Textarea
              label="Soru metni"
              autosize
              minRows={3}
              key={form.key('stem')}
              {...form.getInputProps('stem')}
            />
            <TextInput
              label="Olumsuz ifade (isteğe bağlı)"
              description="Soru kökündeki altı çizilecek ifade, örneğin “yer almaz” veya “yanlıştır”."
              key={form.key('negativeTerm')}
              {...form.getInputProps('negativeTerm')}
            />
          </Stack>
        </Paper>

        <Paper withBorder p="lg">
          <Radio.Group
            label="Şıklar"
            description="Doğru cevabı soldaki daireyle işaretle."
            key={form.key('correctKey')}
            {...form.getInputProps('correctKey')}
          >
            <Stack gap="sm" mt="sm">
              {OPTION_KEYS.map((key, index) => (
                <Group key={key} gap="sm" wrap="nowrap" align="flex-start">
                  <Radio value={key} aria-label={`${key} doğru cevap`} mt={8} />
                  <TextInput
                    flex={1}
                    leftSection={<Text fw={600}>{key}</Text>}
                    key={form.key(`options.${index}.text`)}
                    {...form.getInputProps(`options.${index}.text`)}
                  />
                </Group>
              ))}
            </Stack>
          </Radio.Group>
          {typeof form.errors['options'] === 'string' && (
            <Text c="red" fz="xs" mt="xs">
              {form.errors['options']}
            </Text>
          )}
        </Paper>

        <Paper withBorder p="lg">
          <Stack gap="md">
            <Textarea
              label="Açıklama"
              description="Neden bu cevap doğru? Dayanak maddeye atıf yaparak açıkla."
              autosize
              minRows={4}
              key={form.key('explanation')}
              {...form.getInputProps('explanation')}
            />

            <Stack gap="xs">
              <Text fz="sm" fw={500}>
                Dayanak maddeler
              </Text>
              {citations.map((_, index) => (
                <Paper key={index} withBorder p="sm" bg="var(--app-surface-2)">
                  <Stack gap="xs">
                    <Group gap="xs" align="flex-end" wrap="nowrap">
                      <NumberInput
                        label="AY madde no"
                        min={1}
                        max={177}
                        w={140}
                        allowDecimal={false}
                        key={form.key(`citations.${index}.article`)}
                        {...form.getInputProps(`citations.${index}.article`)}
                      />
                      <Text fz="xs" c="dimmed" pb={10} flex={1}>
                        2709 sayılı Türkiye Cumhuriyeti Anayasası
                      </Text>
                      {citations.length > 1 && (
                        <ActionIcon
                          variant="subtle"
                          color="red"
                          mb={4}
                          aria-label="Maddeyi kaldır"
                          onClick={() => form.removeListItem('citations', index)}
                        >
                          <IconTrash size={16} />
                        </ActionIcon>
                      )}
                    </Group>
                    <Textarea
                      label="Madde metni (aynen)"
                      autosize
                      minRows={2}
                      key={form.key(`citations.${index}.quote`)}
                      {...form.getInputProps(`citations.${index}.quote`)}
                    />
                  </Stack>
                </Paper>
              ))}
              {typeof form.errors['citations'] === 'string' && (
                <Text c="red" fz="xs">
                  {form.errors['citations']}
                </Text>
              )}
              {citations.length < MAX_CITATIONS && (
                <Button
                  variant="subtle"
                  leftSection={<IconPlus size={16} />}
                  onClick={() => form.insertListItem('citations', emptyCitation())}
                  style={{ alignSelf: 'flex-start' }}
                >
                  Madde ekle
                </Button>
              )}
            </Stack>
          </Stack>
        </Paper>

        <Group gap="sm">
          <Button type="submit" loading={save.isPending}>
            {question ? 'Kaydet ve onaya gönder' : 'Taslak olarak kaydet'}
          </Button>
          <LinkButton href="/admin/review" variant="default">
            Vazgeç
          </LinkButton>
        </Group>
      </Stack>
    </form>
  );
}
