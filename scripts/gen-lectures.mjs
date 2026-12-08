// يبني src/data/lectures.ts من يوتيوب نفسه: العنوان والمالك بيتقروا من oEmbed، والمعرّفات متأكدين منها.
import fs from 'node:fs';

const SHAARAWI = [
    'O84qzzW08dw',
    'gV9c83-ZURg',
    'F4ALLvYsWbw',
    'kcUjCSJXCnI',
    'mqODaIdP4lM',
    'xu3RLBnEfQw',
    'DfqC9WVHmNY',
    'Bn4t0TQ65Ak',
    'f7PgRBHW_vs',
    '-kKh3iMyhU0',
    'GezMFITe8_w',
    'U1hBTCgiR2M',
    't2IG_eDUqxE',
];

const TAJWEED = [
    'FyM59ynA4xs',
    'g6iEhiz40uc',
    'vXH2SLuBxZQ',
    'bLsDj7l60SQ',
    'dG9Ubcg3OTQ',
    'ihsWeQC78iQ',
    'C0K7lRmMvos',
    'QmmKm_r8u1E',
    'FEgXSnQFU9s',
    'QCJk6NgDqEw',
    'Gwe3-xpLgmM',
];

async function meta(id) {
    const url = `https://www.youtube.com/oembed?url=${encodeURIComponent(`https://www.youtube.com/watch?v=${id}`)}&format=json`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`${id} oembed ${res.status}`);
    const data = await res.json();
    return { id, title: data.title, author: data.author_name };
}

const shaarawi = [];
for (const id of SHAARAWI) shaarawi.push(await meta(id));
const tajweed = [];
for (const id of TAJWEED) tajweed.push(await meta(id));

const shaAuthor = shaarawi[0].author;
const tajAuthor = tajweed[0].author;
for (const item of shaarawi) if (item.author !== shaAuthor) throw new Error(`channel mismatch ${item.id}`);
for (const item of tajweed) if (item.author !== tajAuthor) throw new Error(`channel mismatch ${item.id}`);

const fmt = (rows, author) =>
    rows
        .map(
            (row, index) => `    {
        id: 'v${index + 1}',
        youtube: '${row.id}',
        title: ${JSON.stringify(row.title)},
        note: ${JSON.stringify(author)},
    },`
        )
        .join('\n');

const out = `// ملف مولَّد من scripts/gen-lectures.mjs — المعرّفات والعناوين متأكدين من يوتيوب نفسه (oEmbed).
export type Lecture = {
    id: string;
    youtube: string;
    title: string;
    note: string;
};

export const SHAARAWI_CHANNEL = ${JSON.stringify(shaAuthor)};

export const SHAARAWI: Lecture[] = [
${fmt(shaarawi, shaAuthor)}
];

export const TAJWEED_CHANNEL = ${JSON.stringify(tajAuthor)};

export const TAJWEED: Lecture[] = [
${fmt(tajweed, tajAuthor)}
];
`;

fs.writeFileSync('/downloads/app-wird/src/data/lectures.ts', out, 'utf8');
console.log(out.slice(0, 1200));
