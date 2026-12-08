/* كتب الحديث: بتتحمّل مرة واحدة لكل كتاب، ومعاها أسماء الكتب (الأبواب) بالعربي. */
const BASE = ((import.meta as any).env && (import.meta as any).env.BASE_URL) || '/';

export type HadithCollection = 'qudsi' | 'bukhari' | 'muslim';

export type Hadith = { n: number; text: string; ch: number };

export type Chapter = { id: number; title: string; from: number; to: number };

export type Collection = { list: Hadith[]; chapters: Chapter[]; numbered: boolean };

export const COLLECTIONS: { id: HadithCollection; title: string; meta: string }[] = [
    { id: 'qudsi', title: 'الأحاديث القدسية', meta: '٤٠ حديثًا قدسيًا' },
    { id: 'bukhari', title: 'صحيح البخاري', meta: '٩٧ كتابًا' },
    { id: 'muslim', title: 'صحيح مسلم', meta: '٥٦ كتابًا' },
];

export function collectionTitle(id: HadithCollection): string {
    return COLLECTIONS.find((item) => item.id === id)?.title ?? '';
}

const memory = new Map<HadithCollection, Collection>();

const FILES: Record<HadithCollection, string> = {
    qudsi: 'https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/ara-qudsi.min.json',
    bukhari: 'https://cdn.jsdelivr.net/gh/AhmedBaset/hadith-json@main/db/by_book/the_9_books/bukhari.json',
    muslim: 'https://cdn.jsdelivr.net/gh/AhmedBaset/hadith-json@main/db/by_book/the_9_books/muslim.json',
};

function clean(text: string): string {
    return String(text || '')
        .replace(/[ \t]+/g, ' ')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
}

/** بيقرا الشكلين: اللي فيه أبواب بالعربي، والقدسية اللي جاية بترقيم بس. */
function parse(raw: any): Collection {
    const rows = Array.isArray(raw?.hadiths) ? raw.hadiths : [];
    const chaptersRaw = Array.isArray(raw?.chapters) ? raw.chapters : [];
    const titles = new Map<number, string>();
    for (const chapter of chaptersRaw) {
        const id = Number(chapter?.id);
        const title = String(chapter?.arabic || '').trim();
        if (Number.isFinite(id) && title) titles.set(id, title);
    }

    const list: Hadith[] = [];
    for (const row of rows) {
        const text = clean(row?.arabic ?? row?.text ?? '');
        if (!text) continue;
        const n = Number(row?.id ?? row?.hadithnumber);
        if (!Number.isFinite(n)) continue;
        const ch = Number(row?.chapterId ?? 0) || 0;
        list.push({ n, text, ch });
    }
    list.sort((a, b) => a.n - b.n);

    const chapters: Chapter[] = [];
    if (titles.size) {
        for (const item of list) {
            const title = titles.get(item.ch);
            if (!title) continue;
            const last = chapters[chapters.length - 1];
            if (last && last.id === item.ch) {
                last.to = item.n;
            } else {
                chapters.push({ id: item.ch, title, from: item.n, to: item.n });
            }
        }
    }

    return { list, chapters, numbered: chapters.length > 0 };
}

export async function loadHadiths(id: HadithCollection): Promise<Collection> {
    const ready = memory.get(id);
    if (ready) return ready;

    const tries = [`${BASE}api/hadith?c=${id}`, FILES[id]];

    let lastError = '';
    for (const url of tries) {
        try {
            const response = await fetch(url);
            if (!response.ok) {
                lastError = `http-${response.status}`;
                continue;
            }
            const parsed = parse(await response.json());
            if (!parsed.list.length) {
                lastError = 'empty';
                continue;
            }
            memory.set(id, parsed);
            return parsed;
        } catch (error) {
            lastError = String((error as any)?.message || error);
        }
    }
    throw new Error(lastError || 'hadith-failed');
}

/** الباب اللي الحديث بيتاعه. */
export function chapterOf(collection: Collection, hadith: Hadith): Chapter | undefined {
    return collection.chapters.find((chapter) => chapter.id === hadith.ch);
}
