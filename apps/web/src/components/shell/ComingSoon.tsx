import { Stack, Text, Title } from '@mantine/core';

export function ComingSoon({ title, description }: { title: string; description: string }) {
  return (
    <Stack gap="xs">
      <Title order={1}>{title}</Title>
      <Text c="dimmed">{description}</Text>
    </Stack>
  );
}
