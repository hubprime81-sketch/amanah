const BASE = ((import.meta as any).env && (import.meta as any).env.BASE_URL) || '/';

export type TafsirAyah = { aya: number; arabic_text?: string; translation: string; footnotes?: string };
export type TafsirSurah = { meta?: { title?: string; version?: string; source?: string }; ayat: TafsirAyah[] };

export type TafsirEntry = { text: string; footnotes: string };

const cache = new Map<number, TafsirEntry[]>();

/** التفسير بيتحمّل مرة واحدة لكل سورة، وبعد كده بيتقرا من الكاش بتاع المتصفح. */
export async function loadTafsir(surah: number): Promise<TafsirEntry[]> {
    const ready = cache.get(surah);
    if (ready) return ready;
    const response = await fetch(`${BASE}tafsir/${surah}.json`);
    if (!response.ok) throw new Error('tafsir-missing');
    const data = (await response.json()) as TafsirSurah;
    const list: TafsirEntry[] = [];
    for (const item of data.ayat || []) {
        list[item.aya] = { text: item.translation, footnotes: item.footnotes || '' };
    }
    cache.set(surah, list);
    return list;
}
