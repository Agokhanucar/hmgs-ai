import { createTheme, type MantineColorsTuple } from '@mantine/core';

// 10 shades each: 0 = lightest, 9 = darkest
const navy: MantineColorsTuple = [
  '#edf0f7',
  '#d8deec',
  '#b0bcd9',
  '#8598c5',
  '#6179b4',
  '#4a65a9',
  '#3d5aa4',
  '#2a4180',
  '#1c2e5a',
  '#121f3f',
];

const bordo: MantineColorsTuple = [
  '#fbeef0',
  '#f3d9dd',
  '#e6b0b9',
  '#d98593',
  '#cd6273',
  '#c24b5e',
  '#a83a4c',
  '#8f2c3d',
  '#7b1e2c',
  '#5c1521',
];

// Dark mode surfaces, tinted toward navy instead of Mantine's neutral grey.
// 0 = text, 2 = dimmed text, 4 = borders, 6 = cards, 7 = body
const dark: MantineColorsTuple = [
  '#e7eaf1',
  '#c4cad8',
  '#a9b0c2',
  '#7d869b',
  '#2a3348',
  '#232b40',
  '#1b2337',
  '#151c2d',
  '#0e1320',
  '#090d17',
];

export const theme = createTheme({
  colors: { navy, bordo, dark },
  primaryColor: 'navy',
  primaryShade: { light: 8, dark: 5 },
  defaultRadius: 'md',

  // CSS variables are defined by next/font in app/layout.tsx
  fontFamily: 'var(--font-plex-sans), system-ui, sans-serif',
  fontFamilyMonospace: 'var(--font-plex-mono), ui-monospace, monospace',
  headings: {
    fontFamily: 'var(--font-source-serif), Georgia, serif',
  },
});
