// Editorial index: one row per objective, one reference per official exam date.
// Each reference was checked against the ASPEFAM exam itself, not the year label
// of a question in the library. Distinct questions may test the same objective.
export const ENAM_FREQUENCY_MIN = 3;

const objectives = [
  {
    objective: 'Reconocer la psoriasis en placas por sus lesiones típicas',
    ids: [
      'enam-60e187e6f184ae80cac3e9062d3cd753',
      'enam-6b99e5b80d2c477031b0d39e7c4b4451',
    ],
    appearances: [
      ['2021-06-05', 56, 'enam2021e/examen_enam05062021.pdf'],
      ['2023-12-03', 180, 'enam2023ord/examen_enam_03122023.pdf'],
      ['2026-07-05', 160, 'enam2026e2/examen_enam_05.07.2026.pdf'],
    ],
  },
  {
    objective: 'Reconocer la endometritis puerperal a partir de su presentación clínica',
    ids: [
      'enam-3a80c25806cc6237fc334969eb768647',
      'enam-3bf7df91c09a28e7a4e0205c3b7643d3',
      'enam-50f3640e670e87fc2a5d60fdbf4ccc39',
    ],
    appearances: [
      ['2021-08-29', 126, 'enam2021e2/examen_enam_29082021.pdf'],
      ['2024-11-17', 71, 'enam2024ord/examen_enam_17112024.pdf'],
      ['2026-07-05', 134, 'enam2026e2/examen_enam_05.07.2026.pdf'],
    ],
  },
  {
    objective: 'Sospechar un hematoma epidural ante deterioro tras un intervalo lúcido postraumático',
    ids: [
      'enam-3235d198b65e69d69e5389185ee3763d',
      'enam-d7eaa59cfd28e63e58bbfd16f5a53f34',
      'enam-9296126162a7b787ed5760802d9009e6',
    ],
    appearances: [
      ['2021-08-29', 119, 'enam2021e2/examen_enam_29082021.pdf'],
      ['2023-12-03', 106, 'enam2023ord/examen_enam_03122023.pdf'],
      ['2026-07-05', 44, 'enam2026e2/examen_enam_05.07.2026.pdf'],
    ],
  },
  {
    objective: 'Reconocer la pancreatitis aguda ante dolor epigástrico intenso irradiado al dorso',
    ids: [
      'enam-bcb976a85e5c7a7bf81d563818569d75',
      'enam-1d1967c3e5918c9085fe0d2348dcb55a',
    ],
    appearances: [
      ['2021-06-05', 174, 'enam2021e/examen_enam05062021.pdf'],
      ['2024-03-17', 172, 'enam2024e/examen_enam_17.03.2024.pdf'],
      ['2026-07-05', 3, 'enam2026e2/examen_enam_05.07.2026.pdf'],
    ],
  },
];

const officialBase = 'https://www.aspefam.org.pe/enam/';
const records = new Map();
for (const { objective, ids, appearances } of objectives) {
  const distinct = new Map();
  for (const [date, question, path] of appearances) {
    if (!distinct.has(date)) {
      distinct.set(date, Object.freeze({ date, question, url: officialBase + path }));
    }
  }
  if (distinct.size < ENAM_FREQUENCY_MIN) continue;
  const entry = Object.freeze({ count: distinct.size, objective, appearances: Object.freeze([...distinct.values()]) });
  for (const id of ids) records.set(id, entry);
}

/** A badge based only on the verified editorial index. Unknown means unverified, not infrequent. */
export function enamFrequencyFor(question) {
  if (question?.book !== 'ENAM 2025' || question?.provenance?.kind !== 'bibliographic') return null;
  return records.get(question.id) ?? null;
}
