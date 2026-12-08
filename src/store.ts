import { useLocalState } from './platform';
import { reciters, todayKey } from './lib';

export type TasbihState = { date: string; preset: number; counts: number[]; day: number[]; rounds: number; all: number };

const PRESET_COUNT = 7;

function freshState(): TasbihState {
    return {
        date: todayKey(),
        preset: 0,
        counts: new Array(PRESET_COUNT).fill(0),
        day: new Array(PRESET_COUNT).fill(0),
        rounds: 0,
        all: 0,
    };
}

function repair(raw: TasbihState | undefined | null): TasbihState {
    const base = freshState();
    if (!raw || typeof raw !== 'object') return base;
    const counts = Array.isArray(raw.counts) && raw.counts.length === PRESET_COUNT ? raw.counts : base.counts;
    const day = Array.isArray(raw.day) && raw.day.length === PRESET_COUNT ? raw.day : base.day;
    /* يوم جديد: عدّ النهاردة يبدأ من صفر، والإجمالي بيفضل */
    if (raw.date !== base.date) return { ...base, preset: raw.preset ?? 0, all: raw.all ?? 0 };
    return { ...base, preset: raw.preset ?? 0, counts, day, rounds: raw.rounds ?? 0, all: raw.all ?? 0 };
}

export function useTasbih() {
    const [raw, setRaw, saved] = useLocalState<TasbihState>('nour.tasbih.v1', freshState());
    const state = repair(raw);
    const write = (next: TasbihState) => {
        if (saved.ready) setRaw(next);
    };
    const tap = (target: number) => {
        const counts = state.counts.slice();
        const day = state.day.slice();
        let rounds = state.rounds;
        counts[state.preset] = (counts[state.preset] ?? 0) + 1;
        day[state.preset] = (day[state.preset] ?? 0) + 1;
        if (target > 0 && counts[state.preset] >= target) {
            counts[state.preset] = 0;
            rounds += 1;
        }
        write({ ...state, counts, day, rounds, all: state.all + 1 });
    };
    const select = (preset: number) => write({ ...state, preset });
    const resetCount = () => {
        const counts = state.counts.slice();
        counts[state.preset] = 0;
        write({ ...state, counts });
    };
    const resetAll = () => write({ ...freshState(), preset: state.preset });
    return { state, tap, select, resetCount, resetAll, saved };
}

export type Bookmark = { n: number; at: number } | null;

export function useBookmark() {
    const [bookmark, setBookmark, saved] = useLocalState<Bookmark>('nour.bookmark.v1', null);
    const save = (n: number) => {
        if (!saved.ready) return;
        if (bookmark && bookmark.n === n) return;
        setBookmark({ n, at: Date.now() });
    };
    return { bookmark, save };
}

export function useAdhkarCounts() {
    const [stored, setStored, saved] = useLocalState<Record<string, number>>('nour.adhkar.v1', {});
    const map: Record<string, number> = stored && typeof stored === 'object' ? stored : {};
    const tap = (id: number, target: number) => {
        const current = map[String(id)] ?? 0;
        if (current >= target) return;
        if (!saved.ready) return;
        setStored({ ...map, [String(id)]: current + 1 });
    };
    const clear = () => {
        if (saved.ready) setStored({});
    };
    return { map, tap, clear };
}


export function useReciter() {
    const [id, setId, saved] = useLocalState<string>('nour.reciter.v2', reciters[0].id);
    const reciter = reciters.find((item) => item.id === id) ?? reciters[0];
    const choose = (next: string) => {
        if (saved.ready) setId(next);
    };
    return { reciter, choose };
}

/* ---------- المحفوظات ---------- */
export type SavedKind = 'ayah' | 'dhikr' | 'istighfar' | 'salawat' | 'tafsir' | 'hadith';

export type SavedItem = {
    id: string;
    kind: SavedKind;
    at: number;
    label: string;
    text: string;
    n?: number;
    ayah?: number;
    cat?: string;
    i?: number;
};

const SAVED_LIMIT = 500;

function clip(text: string, max = 200): string {
    const clean = text.replace(/\s+/g, ' ').trim();
    return clean.length > max ? `${clean.slice(0, max - 1)}…` : clean;
}

export function useSaved() {
    const [stored, setStored, saved] = useLocalState<SavedItem[]>('nour.saved.v1', []);
    const items = (Array.isArray(stored) ? stored : []).filter(
        (item) => item && typeof item.id === 'string' && typeof item.text === 'string' && typeof item.kind === 'string'
    );
    const has = (id: string) => items.some((item) => item.id === id);
    const add = (item: Omit<SavedItem, 'at'>) => {
        if (!saved.ready || has(item.id)) return;
        setStored([{ ...item, text: clip(item.text), at: Date.now() }, ...items].slice(0, SAVED_LIMIT));
    };
    const remove = (id: string) => {
        if (!saved.ready) return;
        setStored(items.filter((item) => item.id !== id));
    };
    const toggle = (item: Omit<SavedItem, 'at'>) => {
        if (has(item.id)) remove(item.id);
        else add(item);
    };
    const clear = () => {
        if (saved.ready) setStored([]);
    };
    return { items, has, add, remove, toggle, clear, count: items.length };
}

/* ---------- قفزة مؤقتة بعد ما تفتح حاجة من المحفوظات ---------- */
export type Jump =
    | { kind: 'ayah'; n: number; ayah: number }
    | { kind: 'dhikr'; cat: string; i: number }
    | { kind: 'ist'; idx: number }
    | { kind: 'salawat' }
    | { kind: 'tafsir'; n: number; ayah: number }
    | { kind: 'hadith'; c: string; n: number };

let pendingJump: Jump | null = null;

export function setJump(jump: Jump) {
    pendingJump = jump;
}

export function takeJump(): Jump | null {
    const jump = pendingJump;
    pendingJump = null;
    return jump;
}

/* ---------- تنبيه الصلاة على النبي ---------- */
export function readSalawatToday(): number {
    try {
        const raw = JSON.parse(window.localStorage.getItem('nour.tasbih.v1') || 'null');
        if (!raw || raw.date !== todayKey()) return 0;
        return Array.isArray(raw.day) ? Number(raw.day[5] ?? 0) : 0;
    } catch {
        return 0;
    }
}

/* «صلّ» من غير ما تفتح الصفحة: بيزوّد العدّاد ويكتبه على طول */
export function bumpSalawat(): void {
    try {
        const raw = JSON.parse(window.localStorage.getItem('nour.tasbih.v1') || 'null');
        const base: any = raw && typeof raw === 'object' ? raw : {};
        const sameDay = base.date === todayKey();
        const counts = Array.isArray(base.counts) && base.counts.length === PRESET_COUNT && sameDay
            ? base.counts.slice()
            : new Array(PRESET_COUNT).fill(0);
        const day = Array.isArray(base.day) && base.day.length === PRESET_COUNT && sameDay
            ? base.day.slice()
            : new Array(PRESET_COUNT).fill(0);
        counts[5] = (counts[5] ?? 0) + 1;
        if (counts[5] >= 10) counts[5] = 0;
        day[5] = (day[5] ?? 0) + 1;
        const next = {
            date: todayKey(),
            preset: typeof base.preset === 'number' ? base.preset : 0,
            counts,
            day,
            rounds: typeof base.rounds === 'number' ? base.rounds : 0,
            all: (typeof base.all === 'number' ? base.all : 0) + 1,
        };
        window.localStorage.setItem('nour.tasbih.v1', JSON.stringify(next));
    } catch {
        /* التخزين مقفول */
    }
}
