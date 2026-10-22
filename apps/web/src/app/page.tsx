import { Container, Group, Stack, Text, Title } from '@mantine/core';
import { LinkButton } from '@/components/LinkButton';

export default function HomePage() {
  return (
    <Container size="sm" py={64}>
      <Stack gap="lg">
        <Text ff="monospace" fz="sm" c="bordo">
          HMGS · Anayasa Hukuku
        </Text>
        <Title order={1} fz={40}>
          Her cevabın arkasında bir kanun maddesi.
        </Title>
        <Text c="dimmed" fz="lg" maw="60ch">
          Hukuk Mesleklerine Giriş Sınavı için editör onaylı soru bankası. Açıklamalar dayandığı
          maddeyi gösterir, panel zayıf olduğun konuları takip eder.
        </Text>
        <Group gap="sm">
          <LinkButton href="/dashboard" size="md">
            Panele git
          </LinkButton>
          <LinkButton href="/admin/review" size="md" variant="default">
            Editör paneli
          </LinkButton>
        </Group>
      </Stack>
    </Container>
  );
}
