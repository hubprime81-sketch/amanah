import { INLINE_AUDIO } from './inlineAudio';

/** Surahs whose whole recitation sits in the main bundle (a few short surahs). */
const FULL_SURAHS = new Set<number>([1, 103, 108, 112, 113, 114]);

/** Long surahs shipped as their own file, loaded only when the surah is opened. */
const loaders: Record<number, () => Promise<Record<number, string>>> = {
    18: () => import('./inlineKahf').then((mod) => mod.SURAH_AUDIO),
    36: () => import('./inlineYasin').then((mod) => mod.SURAH_AUDIO),
    55: () => import('./inlineRahman').then((mod) => mod.SURAH_AUDIO),
    56: () => import('./inlineWaqia').then((mod) => mod.SURAH_AUDIO),
    67: () => import('./inlineMulk').then((mod) => mod.SURAH_AUDIO),
};

/** On a real static host the mp3s are plain files, so nothing is preloaded. */
export const HOSTED_MODE = typeof window !== 'undefined' && !window.location.hostname.includes('instinct');

const cache: Record<number, Record<number, string>> = {};
const pending: Record<number, Promise<void>> = {};

/** True when a real mp3 file for this ayah is published next to the app. */
export function hasHostedFile(surah: number, ayah: number): boolean {
    return surahFullyInline(surah) || (surah === 2 && ayah === 255);
}

/** The recitation data URL for this ayah, when it ships with the app. */
export function inlineUrlFor(surah: number, ayah: number): string | undefined {
    const small = INLINE_AUDIO[`${surah}:${ayah}`];
    if (small) return small;
    const extra = cache[surah];
    return extra ? extra[ayah] : undefined;
}

/** True when the whole surah plays with no network at all. */
export function surahFullyInline(surah: number): boolean {
    return FULL_SURAHS.has(surah) || Boolean(loaders[surah]);
}

export function inlineReady(surah: number): boolean {
    if (HOSTED_MODE) return true;
    return FULL_SURAHS.has(surah) || Boolean(cache[surah]);
}

/** Loads a long surah's recitation once; safe to call on every render. */
export function preloadInline(surah: number): Promise<void> {
    if (HOSTED_MODE) return Promise.resolve();
    if (inlineReady(surah)) return Promise.resolve();
    const load = loaders[surah];
    if (!load) return Promise.resolve();
    if (!pending[surah]) {
        pending[surah] = load()
            .then((data) => {
                cache[surah] = data;
            })
            .catch(() => {
                /* keep the network sources as the fallback */
            });
    }
    return pending[surah];
}
