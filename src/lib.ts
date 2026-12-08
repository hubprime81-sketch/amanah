import { hasHostedFile, inlineUrlFor } from './inlineIndex';
import { QURAN } from './data/quran';
import { ADHKAR } from './data/adhkar';
import { DHIKR } from './data/dhikr';

export type Surah = { n: number; name: string; place: string; count: number; bismillah: boolean; v: string[] };
export type DhikrItem = { i: number; t: string; r: number };
export type AdhkarCategory = { id: string; title: string; items: DhikrItem[] };
export type DhikrText = { label: string; text: string; target: number };

export const surahs: Surah[] = QURAN.surahs;
export const categories: AdhkarCategory[] = ADHKAR.categories;
export const dhikr: { istighfar: DhikrText[]; salawat: DhikrText[]; tasbih: DhikrText[] } = DHIKR;

const AR = '٠١٢٣٤٥٦٧٨٩';

export function ar(value: number | string): string {
    return String(value).replace(/[0-9]/g, (d) => AR[Number(d)]);
}

const DIACRITICS = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640\u200e\u200f]/g;

export function normalize(value: string): string {
    return value
        .replace(DIACRITICS, '')
        .replace(/[أإآٱ]/g, 'ا')
        .replace(/ى/g, 'ي')
        .replace(/ة/g, 'ه')
        .replace(/[ؤئء]/g, '')
        .replace(/[^\u0621-\u064A0-9a-zA-Z ]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

export function todayKey(): string {
    const now = new Date();
    return `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
}

export function dateLine(): string {
    const now = new Date();
    let gregorian = '';
    let hijri = '';
    try {
        gregorian = new Intl.DateTimeFormat('ar-EG', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(now);
    } catch {
        gregorian = '';
    }
    try {
        hijri = new Intl.DateTimeFormat('ar-EG-u-ca-islamic-umalqura', { day: 'numeric', month: 'long', year: 'numeric' }).format(now);
    } catch {
        hijri = '';
    }
    if (hijri && !/هـ/.test(hijri)) hijri = `${hijri} هـ`;
    return [gregorian, hijri].filter(Boolean).join(' · ');
}

/** اتجاه القبلة من أي نقطة على الأرض، بالدرجات من الشمال. */
const KAABA = { lat: 21.422487, lon: 39.826206 };

export function qiblaBearing(lat: number, lon: number): number {
    const toRad = (value: number) => (value * Math.PI) / 180;
    const p1 = toRad(lat);
    const p2 = toRad(KAABA.lat);
    const dl = toRad(KAABA.lon - lon);
    const y = Math.sin(dl) * Math.cos(p2);
    const x = Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl);
    const deg = (Math.atan2(y, x) * 180) / Math.PI;
    return (deg + 360) % 360;
}

export function surahByNumber(n: number): Surah | undefined {
    return surahs.find((surah) => surah.n === n);
}

export function categoryById(id: string): AdhkarCategory | undefined {
    return categories.find((category) => category.id === id);
}

export type VerseHit = { surah: Surah; ayah: number; text: string };

export function searchVerses(query: string, limit: number): VerseHit[] {
    const needle = normalize(query);
    if (needle.length < 3) return [];
    const hits: VerseHit[] = [];
    for (const surah of surahs) {
        for (let i = 0; i < surah.v.length; i += 1) {
            if (normalize(surah.v[i]).includes(needle)) {
                hits.push({ surah, ayah: i + 1, text: surah.v[i] });
                if (hits.length >= limit) return hits;
            }
        }
    }
    return hits;
}

export const totalVerses = surahs.reduce((sum, surah) => sum + surah.count, 0);
export const totalAdhkar = categories.reduce((sum, category) => sum + category.items.length, 0);
export const basmala = QURAN.surahs[0].v[0];

export type Reciter = { id: string; name: string; folder: string; note?: string; cdn?: string; cdnRate?: number; net?: boolean };

export const reciters: Reciter[] = [
    { id: 'alafasy', name: 'مشاري العفاسي', folder: 'Alafasy_128kbps', cdn: 'ar.alafasy' },
    { id: 'basit', name: 'عبد الباسط عبد الصمد', folder: 'Abdul_Basit_Murattal_192kbps', note: 'مرتّل', cdn: 'ar.abdulbasitmurattal', cdnRate: 64, net: true },
    { id: 'basit-mujawwad', name: 'عبد الباسط عبد الصمد', folder: 'Abdul_Basit_Mujawwad_128kbps', note: 'مجوّد', net: true },
    { id: 'minshawi', name: 'محمد صديق المنشاوي', folder: 'Minshawy_Murattal_128kbps', note: 'مرتّل', cdn: 'ar.minshawi', net: true },
    { id: 'husary', name: 'محمود خليل الحصري', folder: 'Husary_128kbps', cdn: 'ar.husary', net: true },
    { id: 'sudais', name: 'عبد الرحمن السديس', folder: 'Abdurrahmaan_As-Sudais_192kbps', cdn: 'ar.abdurrahmaansudais', cdnRate: 64, net: true },
    { id: 'yasser', name: 'ياسر الدوسري', folder: 'Yasser_Ad-Dussary_128kbps', net: true },
    { id: 'maher', name: 'ماهر المعيقلي', folder: 'MaherAlMuaiqly128kbps', cdn: 'ar.mahermuaiqly', net: true },
];

const pad3 = (n: number) => String(n).padStart(3, '0');

/** Global ayah number 1..6236, the numbering the islamic.network CDN uses. */
export function globalAyah(surah: number, ayah: number): number {
    let total = 0;
    for (const item of surahs) {
        if (item.n === surah) break;
        total += item.count;
    }
    return total + ayah;
}

export function ayahAudio(folder: string, surah: number, ayah: number): string {
    return `https://everyayah.com/data/${folder}/${pad3(surah)}${pad3(ayah)}.mp3`;
}

const BUNDLED_SURAHS = new Set<number>([1, 18, 36, 55, 67, ...Array.from({ length: 37 }, (_, i) => 78 + i)]);

/** Single ayahs that ship inside the app outside their surah. */
const BUNDLED_AYAHS = new Set<string>(['2:255']);

/** Surahs whose recitation ships inside the app (voice: مشاري العفاسي). */
export function isBundled(surah: number): boolean {
    return BUNDLED_SURAHS.has(surah);
}

/** True when this exact ayah's audio file is inside the app. */
export function hasLocalAudio(surah: number, ayah: number): boolean {
    return BUNDLED_SURAHS.has(surah) || BUNDLED_AYAHS.has(`${surah}:${ayah}`);
}

export type AudioSource = { label: string; url: string };

/**
 * Every URL we may try for one ayah, best first.
 * Bundled surahs play from the app's own host, so they never depend on a
 * third-party CDN; everything else falls back to the islamic.network CDN and
 * then everyayah.
 */
let localAudioBroken = false;

/** The viewer hands the app a short-lived lease token; static files need it too. */
export function leaseToken(): string {
    try {
        return new URLSearchParams(window.location.search).get('lease') || '';
    } catch {
        return '';
    }
}

export function localAudioUrl(surah: number, ayah: number): string {
    const token = leaseToken();
    const base = `/audio/s${pad3(surah)}/${pad3(ayah)}.mp3`;
    return token ? `${base}?lease=${encodeURIComponent(token)}` : base;
}

export function markLocalAudioBroken(): void {
    localAudioBroken = true;
}

const deadSources = new Set<string>();

/** A source that already failed is not tried again for the rest of the session. */
export function markSourceDead(label: string): void {
    deadSources.add(label);
}

const BASE_URL = ((import.meta as any).env && (import.meta as any).env.BASE_URL) || '/';
/** Outside the File runtime the mp3s are ordinary files next to the page. */
const HOSTED = typeof window !== 'undefined' && !window.location.hostname.includes('instinct');

export function ayahSources(reciter: Reciter, surah: number, ayah: number): AudioSource[] {
    const list: AudioSource[] = [];
    if (HOSTED && hasHostedFile(surah, ayah)) {
        list.push({ label: 'ملف الموقع', url: `${BASE_URL}audio/s${pad3(surah)}/${pad3(ayah)}.mp3` });
    }
    // The copy inside the app comes first: it needs no network at all, so the
    // bundled surahs always play, whatever the connection does.
    const inline = inlineUrlFor(surah, ayah);
    if (inline) {
        list.push({ label: 'مدمج في التطبيق', url: inline });
    }
    if (reciter.cdn) {
        const rate = reciter.cdnRate ?? 128;
        list.push({
            label: 'cdn.islamic.network',
            url: `https://cdn.islamic.network/quran/audio/${rate}/${reciter.cdn}/${globalAyah(surah, ayah)}.mp3`,
        });
    }
    list.push({ label: 'everyayah.com', url: ayahAudio(reciter.folder, surah, ayah) });
    const alive = list.filter((item) => !deadSources.has(item.label));
    return alive.length ? alive : list;
}

export function ayahUrls(reciter: Reciter, surah: number, ayah: number): string[] {
    return ayahSources(reciter, surah, ayah).map((item) => item.url);
}

export const salawatCategory = categoryById('c23');
