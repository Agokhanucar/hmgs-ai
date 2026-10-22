import { questionInputSchema } from './content.js';

const valid = {
  topicId: '7d0f6a43-5f6e-4f53-9d3a-1c2b3a4d5e6f',
  difficulty: 'easy',
  stem: "Anayasa'ya göre Anayasa Mahkemesi kaç üyeden kurulur?",
  negativeTerm: '',
  options: [
    { key: 'A', text: '11' },
    { key: 'B', text: '13' },
    { key: 'C', text: '15' },
    { key: 'D', text: '17' },
  ],
  correctKey: 'C',
  explanation: "Anayasa m. 146'ya göre Anayasa Mahkemesi on beş üyeden kurulur.",
  citations: [{ law: 'AY', article: 146, quote: 'Anayasa Mahkemesi onbeş üyeden kurulur.' }],
};

const messages = (input: unknown) =>
  questionInputSchema.safeParse(input).error?.issues.map((issue) => issue.message) ?? [];

describe('questionInputSchema', () => {
  it('accepts a complete question', () => {
    expect(questionInputSchema.safeParse(valid).success).toBe(true);
  });

  it('requires exactly four options (HMGS format)', () => {
    expect(messages({ ...valid, options: valid.options.slice(0, 3) })).toContain(
      'Tam 4 şık olmalı.',
    );
  });

  it('requires at least one cited article', () => {
    expect(messages({ ...valid, citations: [] })).toContain('En az bir dayanak madde ekle.');
  });

  it('rejects an article number outside the Constitution', () => {
    const citations = [{ ...valid.citations[0], article: 178 }];
    expect(messages({ ...valid, citations })).toContain(
      'Madde numarası 1 ile 177 arasında olmalı.',
    );
  });

  it('requires the negative term to appear in the stem', () => {
    expect(messages({ ...valid, negativeTerm: 'yer almaz' })).toContain(
      'Bu ifade soru metninde aynen geçmeli.',
    );
  });

  it('rejects duplicate options', () => {
    const options = valid.options.map((option) => ({ ...option, text: '15' }));
    expect(messages({ ...valid, options })).toContain('İki şık aynı olamaz.');
  });
});
