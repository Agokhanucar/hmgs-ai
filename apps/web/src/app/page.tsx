import { Anchor, Container, Group, Stack, Text, Title } from '@mantine/core';
import Image from 'next/image';
import { LinkButton } from '@/components/LinkButton';
import justitia from '../../public/images/justitia-bern.jpg';
import classes from './home.module.css';

export default function HomePage() {
  return (
    <main className={classes.hero}>
      <div className={classes.figure}>
        <Image
          src={justitia}
          alt="Bern Adalet Çeşmesi'ndeki Justitia heykeli: gözleri bağlı, bir elinde kılıç, diğerinde terazi"
          fill
          priority
          placeholder="blur"
          sizes="(max-width: 48em) 100vw, 46vw"
        />
      </div>

      <Container size="lg" className={classes.content}>
        <Stack gap="lg" className={classes.text}>
          <Text ff="monospace" fz="sm" c="bordo">
            HMGS · Anayasa Hukuku
          </Text>
          <Title order={1} fz={{ base: 32, sm: 44 }} lh={1.15}>
            Her cevabın arkasında bir kanun maddesi.
          </Title>
          <Text c="dimmed" fz="lg">
            Hukuk Mesleklerine Giriş Sınavı için editör onaylı soru bankası. Açıklamalar dayandığı
            maddeyi gösterir, panel zayıf olduğun konuları takip eder.
          </Text>
          <Group gap="sm">
            <LinkButton href="/register" size="md">
              Ücretsiz kayıt ol
            </LinkButton>
            <LinkButton href="/login" size="md" variant="default">
              Giriş yap
            </LinkButton>
          </Group>
        </Stack>
      </Container>

      <Text fz={11} c="dimmed" className={classes.credit}>
        Görsel: Justitia, Bern Adalet Çeşmesi (Hans Gieng, 1543). Fotoğraf: Sandstein,{' '}
        <Anchor
          href="https://commons.wikimedia.org/wiki/File:Berner_Iustitia.jpg"
          target="_blank"
          rel="noreferrer"
          fz={11}
          c="dimmed"
          underline="always"
        >
          Wikimedia Commons
        </Anchor>
        , kamu malı.
      </Text>
    </main>
  );
}
