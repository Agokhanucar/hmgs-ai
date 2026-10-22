import { Anchor, Box, Container, Group, Text } from '@mantine/core';
import type { ReactNode } from 'react';

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <Box mih="100dvh" bg="var(--app-bg)">
      <Container size={440} py={48}>
        <Anchor href="/" underline="never" c="inherit" display="inline-block" mb="xl">
          <Group gap={6} align="baseline">
            <Text ff="heading" fw={700} fz="xl">
              HMGS AI
            </Text>
            <Text ff="monospace" fz="xs" c="bordo">
              Anayasa
            </Text>
          </Group>
        </Anchor>
        {children}
      </Container>
    </Box>
  );
}
