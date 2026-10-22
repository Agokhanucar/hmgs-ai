import { Container, Stack, Text, Title } from '@mantine/core';

export default function HomePage() {
  return (
    <Container size="sm" py="xl">
      <Stack gap="xs">
        <Title order={1}>HMGS AI</Title>
        <Text c="dimmed">
          Hukuk Mesleklerine Giriş Sınavı için yapay zeka destekli hazırlık platformu. Yakında.
        </Text>
      </Stack>
    </Container>
  );
}
