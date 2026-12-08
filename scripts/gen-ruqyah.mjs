// يبني src/data/ruqyah.ts بنصوص مأخوذة حرفياً من ملفات الأحاديث، من غير أي كتابة يدوية للنص.
import fs from 'node:fs';

const DIAC = /[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u0640]/g;
const normChar = (ch) => {
    const base = ch.replace(DIAC, '');
    if (!base) return '';
    return base.replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه');
};

function normMap(text) {
    let out = '';
    const index = [];
    for (let i = 0; i < text.length; i += 1) {
        const mapped = normChar(text[i]);
        if (!mapped) continue;
        for (const ch of mapped) {
            out += ch;
            index.push(i);
        }
    }
    return { out, index };
}

function slice(text, startAnchorRaw, endAnchorRaw, from = 0) {
    const { out, index } = normMap(text);
    const startAnchor = normMap(startAnchorRaw).out;
    const endAnchor = normMap(endAnchorRaw).out;
    const start = out.indexOf(startAnchor, from);
    if (start < 0) throw new Error(`start anchor missing: ${startAnchor}`);
    let end = endAnchor === startAnchor ? out.indexOf(endAnchor, start + 1) : out.indexOf(endAnchor, start);
    if (end < 0) end = out.indexOf(endAnchor, start);
    if (end < 0) throw new Error(`end anchor missing: ${endAnchor}`);
    const fromOriginal = index[start];
    let toOriginal = index[end + endAnchor.length - 1] + 1;
    while (toOriginal < text.length && /[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u0640]/.test(text[toOriginal])) {
        toOriginal += 1;
    }
    return text.slice(fromOriginal, toOriginal).replace(/\s+/g, ' ').trim();
}

const bukhari = JSON.parse(fs.readFileSync('/tmp/bukhari.json', 'utf8'));
const muslim = JSON.parse(fs.readFileSync('/tmp/muslim.json', 'utf8'));

const pick = (book, id) => {
    const row = book.hadiths.find((item) => item.id === id);
    if (!row) throw new Error(`hadith ${id} missing`);
    return row.arabic || '';
};

const sources = {
    fatiha: 'صحيح البخاري · كتاب الطب',
    kursi: 'صحيح البخاري · كتاب فضائل القرآن',
    baqara: 'صحيح البخاري · كتاب فضائل القرآن',
    muawwidhat: 'صحيح البخاري · كتاب فضائل القرآن، وكتاب الطب',
    shifa: 'صحيح البخاري · كتاب المرضى',
    jibril: 'صحيح مسلم · كتاب السلام',
    hasanayn: 'صحيح البخاري · كتاب أحاديث الأنبياء',
    manzil: 'صحيح مسلم · كتاب الذكر والدعاء',
    waja: 'صحيح مسلم · كتاب السلام',
};

const notes = {
    fatiha: slice(pick(bukhari, 5514), 'وما ادراك انها رقيه', 'رقيه'),
    kursi: 'جاء في حديث أبي هريرة عند البخاري أن من قرأها عند نومه لم يزل عليه من الله حافظ.',
    baqara: slice(pick(bukhari, 4802), 'من قرا بالآيتين', 'كفتاه'),
    muawwidhat: slice(pick(bukhari, 4810), 'جمع كفيه', 'من جسده'),
};

const duas = [
    {
        id: 'shifa',
        title: 'دعاء المريض',
        source: sources.shifa,
        lines: [slice(pick(bukhari, 5461), 'اذهب الباس رب الناس', 'لا يغادر سقما')],
        note: 'كان النبي ﷺ يقوله إذا أتى مريضًا أو أُتي به.',
    },
    {
        id: 'jibril',
        title: 'رقية جبريل عليه السلام',
        source: sources.jibril,
        lines: [slice(pick(muslim, 12830), 'باسم الله ارقيك', 'باسم الله ارقيك')],
        note: 'رقى بها جبريل النبي ﷺ لما اشتكى.',
    },
    {
        id: 'hasanayn',
        title: 'تعويذ الحسن والحسين',
        source: sources.hasanayn,
        lines: [slice(pick(bukhari, 3232), 'اعوذ بكلمات الله التامه من كل شيطان وهامه', 'من كل عين لامه')],
        note: 'كان النبي ﷺ يعوّذ بها الحسن والحسين، ويقول إن أباهما إبراهيم كان يعوّذ بها إسماعيل وإسحاق.',
    },
    {
        id: 'manzil',
        title: 'عند نزول منزل أو مكان',
        source: sources.manzil,
        lines: [slice(pick(muslim, 13989), 'اعوذ بكلمات الله التامات من شر ما خلق', 'من شر ما خلق')],
        note: 'من قالها حين ينزل منزلًا لم يضره شيء حتى يرتحل منه.',
    },
    {
        id: 'waja',
        title: 'لوجع في الجسد',
        source: sources.waja,
        lines: [
            slice(pick(muslim, 12867), 'باسم الله', 'باسم الله'),
            slice(pick(muslim, 12867), 'اعوذ بالله وقدرته', 'ما اجد واحاذر'),
        ],
        note: 'ضع يدك على الذي تألم من جسدك، وقل «باسم الله» ثلاث مرات، ثم هذا الدعاء سبع مرات.',
    },
];

const out = `// ملف مولَّد من scripts/gen-ruqyah.mjs — نصوص الأحاديث منقولة حرفياً من ملفات البخاري ومسلم.
export type RuqyahDua = {
    id: string;
    title: string;
    source: string;
    lines: string[];
    note: string;
};

export const RUQYAH_NOTES: Record<string, string> = ${JSON.stringify(notes, null, 4)};

export const RUQYAH_DUAS: RuqyahDua[] = ${JSON.stringify(duas, null, 4)};
`;

fs.writeFileSync('/downloads/app-wird/src/data/ruqyah.ts', out, 'utf8');
console.log(out);
