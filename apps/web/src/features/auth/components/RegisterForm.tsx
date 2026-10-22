'use client';

import {
  Alert,
  Anchor,
  Button,
  Paper,
  PasswordInput,
  Stack,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { schemaResolver, useForm } from '@mantine/form';
import { registerSchema, type RegisterInput } from '@hmgs/contracts';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useRegister } from '../queries';

export function RegisterForm() {
  const next = useSearchParams().get('next');
  const register = useRegister();
  const form = useForm<RegisterInput>({
    mode: 'uncontrolled',
    initialValues: { displayName: '', email: '', password: '' },
    // Same rules the gateway and auth-service enforce (from @hmgs/contracts).
    validate: schemaResolver(registerSchema, { sync: true }),
  });

  return (
    <Stack gap="lg">
      <Stack gap={4}>
        <Title order={1} fz={28}>
          Kayıt ol
        </Title>
        <Text c="dimmed">Ücretsiz hesabını oluştur, Anayasa Hukuku sorularıyla başla.</Text>
      </Stack>

      <Paper withBorder p="lg">
        <form onSubmit={form.onSubmit((values) => register.mutate({ body: values, next }))}>
          <Stack gap="md">
            {register.error && <Alert color="red">{register.error.message}</Alert>}
            <TextInput
              label="Adın"
              autoComplete="name"
              key={form.key('displayName')}
              {...form.getInputProps('displayName')}
            />
            <TextInput
              label="E-posta"
              type="email"
              autoComplete="email"
              key={form.key('email')}
              {...form.getInputProps('email')}
            />
            <PasswordInput
              label="Şifre"
              description="En az 8 karakter"
              autoComplete="new-password"
              key={form.key('password')}
              {...form.getInputProps('password')}
            />
            <Button type="submit" loading={register.isPending} fullWidth>
              Hesap oluştur
            </Button>
          </Stack>
        </form>
      </Paper>

      <Text fz="sm" ta="center">
        Zaten hesabın var mı?{' '}
        <Anchor component={Link} href="/login" fw={600}>
          Giriş yap
        </Anchor>
      </Text>
    </Stack>
  );
}
