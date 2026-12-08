/* تفسير الطبري وابن كثير: بيتحمّل سورة سورة، وبيتخزّن على الموبايل بعد أول قراءة. */
const BASE = ((import.meta as any).env && (import.meta as any).env.BASE_URL) || '/';

export type TafsirEdition = 'tabari' | 'ibnkathir';

export const EDITIONS: { id: TafsirEdition; title: string; slug: string }[] = [
    { id: 'tabari', title: 'الطبري', slug: 'ar-tafsir-al-tabari' },
    { id: 'ibnkathir', title: 'ابن كثير', slug: 'ar-tafsir-ibn-kathir' },
];

export function editionTitle(id: TafsirEdition): string {
    return EDITIONS.find((item) => item.id === id)?.title ?? '';
}

const memory = new Map<string, string[]>();

export type EditionSurah = { ayat: string[]; source: 'edge' | 'cdn' };

/** بيرجّع نص التفسير لكل آية، الفهرس فيه رقم الآية. */
export async function loadEdition(edition: TafsirEdition, surah: number): Promise<EditionSurah> {
    const key = `${edition}:${surah}`;
    const ready = memory.get(key);
    if (ready) return { ayat: ready, source: 'edge' };

    const slug = EDITIONS.find((item) => item.id === edition)?.slug ?? 'ar-tafsir-al-tabari';
    const tries: { url: string; source: 'edge' | 'cdn' }[] = [
        { url: `${BASE}api/tafsir?edition=${edition}&surah=${surah}`, source: 'edge' },
        { url: `https://cdn.jsdelivr.net/gh/spa5k/tafsir_api@main/tafsir/${slug}/${surah}.json`, source: 'cdn' },
    ];

    let lastError = '';
    for (const attempt of tries) {
        try {
            const response = await fetch(attempt.url);
            if (!response.ok) {
                lastError = `http-${response.status}`;
                continue;
            }
            const raw = await response.json();
            const list = Array.isArray(raw) ? raw : [];
            const ayat: string[] = [];
            list.forEach((item: any, index: number) => {
                const text = String((item && (item.text || item.translation)) || '').trim();
                if (text) ayat[index + 1] = text;
            });
            if (!ayat.filter(Boolean).length) {
                lastError = 'empty';
                continue;
            }
            memory.set(key, ayat);
            return { ayat, source: attempt.source };
        } catch (error) {
            lastError = String((error as any)?.message || error);
        }
    }
    throw new Error(lastError || 'tafsir-failed');
}
