import { useEffect } from 'react';
import { useLocalState } from './platform';
import { todayKey, totalVerses } from './lib';

/* ---------- حجم الخط ---------- */
export const FONT_STEPS = [
    { step: 1, label: 'عادي' },
    { step: 2, label: 'كبير' },
    { step: 3, label: 'أكبر' },
];

export function useFontStep() {
    const [raw, setRaw] = useLocalState<number>('nour.font.v1', 1);
    const step = raw === 2 || raw === 3 ? raw : 1;
    return { step, setStep: (next: number) => setRaw(next) };
}

/* ---------- آخر موضع قراءة ---------- */
export type LastRead = { n: number; ayah: number; at: number };

export function useLastRead() {
    const [last, setLast] = useLocalState<LastRead | null>('nour.lastread.v1', null);
    const save = (n: number, ayah: number) => {
        if (last && last.n === n && last.ayah === ayah) return;
        setLast({ n, ayah, at: Date.now() });
    };
    return { last, save };
}

/* ---------- ختمة وورد يومي ---------- */
export type Khatma = { days: number; start: string; done: string[] };

function daysBetween(from: string, to: string): number {
    const a = new Date(`${from}T00:00:00`).getTime();
    const b = new Date(`${to}T00:00:00`).getTime();
    if (!isFinite(a) || !isFinite(b)) return 0;
    return Math.max(0, Math.round((b - a) / 86400000));
}

export function useKhatma() {
    const [plan, setPlan] = useLocalState<Khatma | null>('nour.khatma.v1', null);
    const today = todayKey();
    const startPlan = (days: number) => setPlan({ days, start: today, done: [] });
    const stopPlan = () => setPlan(null);
    const markToday = () => {
        if (!plan || plan.done.includes(today)) return;
        setPlan({ ...plan, done: [...plan.done, today] });
    };
    const doneToday = Boolean(plan && plan.done.includes(today));
    const perDay = plan ? Math.ceil(totalVerses / plan.days) : 0;
    const dayIndex = plan ? Math.min(plan.days, daysBetween(plan.start, today) + 1) : 0;
    const doneDays = plan ? plan.done.length : 0;
    return { plan, startPlan, stopPlan, markToday, doneToday, perDay, dayIndex, doneDays };
}

/* ---------- إبقاء الشاشة صاحية ---------- */
export function useWakeLock(active: boolean) {
    useEffect(() => {
        if (!active) return;
        let sentinel: any = null;
        let alive = true;
        const ask = async () => {
            const nav: any = navigator;
            if (!nav.wakeLock || document.visibilityState !== 'visible') return;
            try {
                sentinel = await nav.wakeLock.request('screen');
            } catch {
                sentinel = null;
            }
        };
        void ask();
        const onVisible = () => {
            if (alive && document.visibilityState === 'visible') void ask();
        };
        document.addEventListener('visibilitychange', onVisible);
        return () => {
            alive = false;
            document.removeEventListener('visibilitychange', onVisible);
            try {
                if (sentinel && sentinel.release) void sentinel.release();
            } catch {
                /* المتصفح مش مدعم، مفيش حاجة نعملها */
            }
        };
    }, [active]);
}

/* ---------- مشاركة ---------- */
export async function shareText(text: string, url?: string): Promise<'shared' | 'copied' | 'failed'> {
    const nav: any = navigator;
    const payload = url ? `${text}\n${url}` : text;
    if (nav.share) {
        try {
            await nav.share(url ? { text, url } : { text });
            return 'shared';
        } catch (error: any) {
            if (error && error.name === 'AbortError') return 'shared';
        }
    }
    try {
        await navigator.clipboard.writeText(payload);
        return 'copied';
    } catch {
        /* جرّب الطريقة القديمة */
    }
    try {
        const area = document.createElement('textarea');
        area.value = payload;
        area.setAttribute('readonly', '');
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        document.execCommand('copy');
        document.body.removeChild(area);
        return 'copied';
    } catch {
        return 'failed';
    }
}

/* ---------- نسخة احتياطية ---------- */
export const BACKUP_KEYS = [
    'nour.tasbih.v1',
    'nour.bookmark.v1',
    'nour.adhkar.v1',
    'nour.reciter.v2',
    'nour.font.v1',
    'nour.lastread.v1',
    'nour.khatma.v1',
    'nour.saved.v1',
    'amanah.prayer.v1',
];

export function buildBackup(): string {
    const data: Record<string, string> = {};
    for (const key of BACKUP_KEYS) {
        try {
            const value = window.localStorage.getItem(key);
            if (value) data[key] = value;
        } catch {
            /* ignore */
        }
    }
    return JSON.stringify({ app: 'amna', version: 1, at: new Date().toISOString(), data });
}

export function restoreBackup(raw: string): number {
    let parsed: any;
    try {
        parsed = JSON.parse(raw);
    } catch {
        throw new Error('الملف مش مقروء');
    }
    const data = parsed && parsed.data;
    if (!data || typeof data !== 'object') throw new Error('الملف مش نسخة من أمنة');
    let count = 0;
    for (const key of BACKUP_KEYS) {
        const value = data[key];
        if (typeof value === 'string' && value) {
            try {
                window.localStorage.setItem(key, value);
                count += 1;
            } catch {
                /* ignore */
            }
        }
    }
    return count;
}

export function downloadBackup(): void {
    const text = buildBackup();
    const blob = new Blob([text], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const stamp = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = `amna-backup-${stamp}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}

function toBase64(text: string): string {
    const bytes = new TextEncoder().encode(text);
    let binary = '';
    bytes.forEach((byte) => {
        binary += String.fromCharCode(byte);
    });
    return btoa(binary);
}

function fromBase64(code: string): string {
    const binary = atob(code.replace(/\s+/g, ''));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
    return new TextDecoder().decode(bytes);
}

export function backupCode(): string {
    return `AMNA1.${toBase64(buildBackup())}`;
}

export function restoreFromCode(code: string): number {
    const trimmed = code.trim();
    if (!trimmed.startsWith('AMNA1.')) throw new Error('الكود مش من أمنة');
    return restoreBackup(fromBase64(trimmed.slice(6)));
}
