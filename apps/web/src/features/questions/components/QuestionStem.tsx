import { Fragment } from 'react';

/** Question text with the negative term underlined, as printed exam questions do. */
export function QuestionStem({ stem, negativeTerm }: { stem: string; negativeTerm: string }) {
  if (!negativeTerm) return <>{stem}</>;
  const parts = stem.split(negativeTerm);
  return (
    <>
      {parts.map((part, index) => (
        <Fragment key={index}>
          {part}
          {index < parts.length - 1 && <u>{negativeTerm}</u>}
        </Fragment>
      ))}
    </>
  );
}
