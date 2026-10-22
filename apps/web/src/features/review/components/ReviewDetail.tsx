'use client';

import { Alert, Button, Group, Modal, Paper, Stack, Text, Textarea, Title } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { IconAlertTriangle, IconUserCheck } from '@tabler/icons-react';
import type { QuestionDto } from '@hmgs/contracts';
import { useState } from 'react';
import { LinkButton } from '@/components/LinkButton';
import { LawCitation } from '@/components/law/LawCitation';
import { QuestionStatusBadge } from '@/components/status/QuestionStatusBadge';
import { useCurrentUser } from '@/features/auth/queries';
import { DIFFICULTY_LABEL } from '@/features/questions/labels';
import { QuestionStem } from '@/features/questions/components/QuestionStem';
import { useReviewAction } from '../queries';
import classes from './review.module.css';

export function ReviewDetail({ question }: { question: QuestionDto }) {
  const { user } = useCurrentUser();
  const approve = useReviewAction('approve');
  const publish = useReviewAction('publish');
  const reject = useReviewAction('reject');
  const [rejectOpen, rejectModal] = useDisclosure(false);
  const [reason, setReason] = useState('');

  const isOwn = user?.id === question.createdBy.id;
  const busy = approve.isPending || publish.isPending || reject.isPending;

  return (
    <Paper withBorder p="lg">
      <Stack gap="lg">
        <Group gap="xs" fz="xs" c="dimmed">
          <QuestionStatusBadge status={question.status} />
          <span>{question.subject.name}</span>
          <span>· {question.topic.name}</span>
          <span>· {DIFFICULTY_LABEL[question.difficulty]}</span>
        </Group>

        <Title order={2} fz="lg" fw={500} lh={1.45}>
          <QuestionStem stem={question.stem} negativeTerm={question.negativeTerm} />
        </Title>

        <Stack gap={4} component="ol" m={0} p={0} style={{ listStyle: 'none' }}>
          {question.options.map((option) => {
            const isKey = option.key === question.correctKey;
            return (
              <Group
                key={option.key}
                component="li"
                gap="sm"
                px="sm"
                py={6}
                wrap="nowrap"
                className={isKey ? classes.answerKey : undefined}
              >
                <Text fw={600} fz="sm" c={isKey ? 'green' : 'dimmed'} w={16}>
                  {option.key}
                </Text>
                <Text fz="sm">
                  {option.text}
                  {isKey && ' · cevap anahtarı'}
                </Text>
              </Group>
            );
          })}
        </Stack>

        <Stack gap={8}>
          <Text fz="xs" tt="uppercase" fw={600} c="dimmed" lts="0.08em">
            Açıklama
          </Text>
          <Text fz="sm" c="dimmed">
            {question.explanation}
          </Text>
        </Stack>

        <Stack gap={8}>
          <Text fz="xs" tt="uppercase" fw={600} c="dimmed" lts="0.08em">
            Dayanak maddeler
          </Text>
          {question.citations.map((citation) => (
            <LawCitation key={`${citation.law}-${citation.article}`} citation={citation} />
          ))}
        </Stack>

        {question.status === 'rejected' && question.rejectionReason && (
          <Alert color="red" icon={<IconAlertTriangle size={18} />} title="Reddetme sebebi">
            {question.rejectionReason}
          </Alert>
        )}

        {question.status === 'draft' && isOwn && (
          <Alert color="blue" icon={<IconUserCheck size={18} />}>
            Bu soruyu sen yazdın. Onayı başka bir editörün vermesi gerekiyor (dört göz ilkesi).
          </Alert>
        )}

        {question.status === 'draft' && !isOwn && (
          <Text fz="xs" c="dimmed">
            Onaylamadan önce kontrol et: cevap anahtarı doğru mu, açıklama dayanak maddeyle
            örtüşüyor mu, madde metni Anayasa&apos;daki haliyle aynı mı?
          </Text>
        )}

        <Group gap="sm">
          {question.status === 'draft' && (
            <Button
              disabled={isOwn || busy}
              loading={approve.isPending}
              onClick={() => approve.mutate({ id: question.id })}
            >
              Onayla
            </Button>
          )}
          {question.status === 'approved' && (
            <Button
              disabled={busy}
              loading={publish.isPending}
              onClick={() => publish.mutate({ id: question.id })}
            >
              Yayınla
            </Button>
          )}
          <LinkButton href={`/admin/questions/${question.id}/edit`} variant="default">
            Düzenle
          </LinkButton>
          {(question.status === 'draft' || question.status === 'approved') && (
            <Button variant="default" c="red" disabled={busy} onClick={rejectModal.open}>
              Reddet
            </Button>
          )}
        </Group>

        <Stack gap={2} fz="xs" c="dimmed">
          <span>Yazan: {question.createdBy.name}</span>
          {question.approvedBy && <span>Onaylayan: {question.approvedBy.name}</span>}
        </Stack>
      </Stack>

      <Modal opened={rejectOpen} onClose={rejectModal.close} title="Soruyu reddet" centered>
        <Stack gap="md">
          <Textarea
            label="Sebep"
            description="Yazar bu notu görecek ve soruyu düzeltip tekrar gönderebilecek."
            placeholder="Örn. B şıkkı da doğru okunabilir; m. 13'ün ikinci cümlesi eksik alıntılanmış."
            autosize
            minRows={3}
            value={reason}
            onChange={(event) => setReason(event.currentTarget.value)}
          />
          <Group justify="flex-end" gap="sm">
            <Button variant="default" onClick={rejectModal.close}>
              Vazgeç
            </Button>
            <Button
              color="red"
              loading={reject.isPending}
              disabled={reason.trim().length < 5}
              onClick={() =>
                reject.mutate(
                  { id: question.id, reason },
                  {
                    onSuccess: () => {
                      rejectModal.close();
                      setReason('');
                    },
                  },
                )
              }
            >
              Reddet
            </Button>
          </Group>
        </Stack>
      </Modal>
    </Paper>
  );
}
