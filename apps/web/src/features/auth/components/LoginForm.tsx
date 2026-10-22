'use client';

import {
  Alert,
  Anchor,
  Button,
  Code,
  Paper,
  PasswordInput,
  Stack,
  Table,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { schemaResolver, useForm } from '@mantine/form';
import { loginSchema, type LoginInput } from '@hmgs/contracts';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useLogin } from '../queries';

// Seeded by services/auth-service/prisma/seed.ts. Shown only in development.
const TEST_ACCOUNTS = [
  { role: 'Öğrenci', email: 'ogrenci@hmgs.local' },
  { role: 'Editör', email: 'editor@hmgs.local' },
  { role: 'Admin', email: 'admin@hmgs.local' },
];
const TEST_PASSWORD = 'HmgsTest123';

export function LoginForm() {
  const next = useSearchParams().get('next');
  const login = useLogin();
  const form = useForm<LoginInput>({
    mode: 'uncontrolled',
    initialValues: { email: '', password: '' },
    validate: schemaResolver(loginSchema, { sync: true }),
  });

  return (
    <Stack gap="lg">
      <Stack gap={4}>
        <Title order={1} fz={28}>
          Giriş yap
        </Title>
        <Text c="dimmed">Kaldığın yerden devam et.</Text>
      </Stack>

      <Paper withBorder p="lg">
        <form onSubmit={form.onSubmit((values) => login.mutate({ body: values, next }))}>
          <Stack gap="md">
            {login.error && <Alert color="red">{login.error.message}</Alert>}
            <TextInput
              label="E-posta"
              type="email"
              autoComplete="email"
              key={form.key('email')}
              {...form.getInputProps('email')}
            />
            <PasswordInput
              label="Şifre"
              autoComplete="current-password"
              key={form.key('password')}
              {...form.getInputProps('password')}
            />
            <Button type="submit" loading={login.isPending} fullWidth>
              Giriş yap
            </Button>
          </Stack>
        </form>
      </Paper>

      <Text fz="sm" ta="center">
        Hesabın yok mu?{' '}
        <Anchor component={Link} href="/register" fw={600}>
          Kayıt ol
        </Anchor>
      </Text>

      {process.env.NODE_ENV !== 'production' && (
        <Paper withBorder p="md" bg="var(--app-surface-2)">
          <Stack gap="xs">
            <Text fz="xs" tt="uppercase" fw={600} c="dimmed" lts="0.08em">
              Test hesapları (yalnızca geliştirme)
            </Text>
            <Table fz="sm" verticalSpacing={4}>
              <Table.Tbody>
                {TEST_ACCOUNTS.map((account) => (
                  <Table.Tr key={account.email}>
                    <Table.Td>{account.role}</Table.Td>
                    <Table.Td>
                      <Anchor
                        component="button"
                        type="button"
                        fz="sm"
                        onClick={() =>
                          form.setValues({ email: account.email, password: TEST_PASSWORD })
                        }
                      >
                        {account.email}
                      </Anchor>
                    </Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
            <Text fz="xs" c="dimmed">
              Şifre: <Code>{TEST_PASSWORD}</Code> · E-postaya tıklayınca form dolar.
            </Text>
          </Stack>
        </Paper>
      )}
    </Stack>
  );
}
