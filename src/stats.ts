// إحصائيات محلية على الجهاز ده بس. مفيش أي تتبّع لشخص الزائر، ومفيش كوكيز،
// ومفيش إرسال لأي سيرفر. لو التخزين مش متاح، كل حاجة بتفشل في صمت والتطبيق بيكمل عادي.

export type Stats = {
    visits: number;
    first: string;
    last: string;
    sections: Record<string, number>;
    installs: number;
};

export const SECTION_NAMES: Record<string, string> = {
    home: 'الرئيسية',
    prayer: 'المواقيت',
    quran: 'المصحف',
    adhkar: 'الأذكار',
    videos: 'فيديو',
    istighfar: 'الاستغفار',
    tasbih: 'السبحة',
    ruqyah: 'الرقية الشرعية',
    shaarawi: 'تفسير الشعراوي',
    tajweed: 'دورة التجويد',
    swaid: 'فيديوهات أيمن سويد',
    amer: 'الشيخ أحمد عامر',
    saved: 'المحفوظات',
    salawat: 'الصلاة على النبي',
    tafsir: 'التفسير',
    hadith: 'الأحاديث',
    settings: 'الإعدادات',
    stats: 'الإحصائيات',
    about: 'عن التطبيق',
};

const KEY = 'nour.stats.v1';

const empty = (): Stats => ({ visits: 0, first: '', last: '', sections: {}, installs: 0 });

export function readStats(): Stats {
    try {
        const raw = window.localStorage.getItem(KEY);
        if (!raw) return empty();
        const data = JSON.parse(raw) as Partial<Stats>;
        const sections: Record<string, number> = {};
        if (data.sections && typeof data.sections === 'object') {
            for (const [key, value] of Object.entries(data.sections)) {
                const n = Number(value);
                if (Number.isFinite(n) && n > 0) sections[key] = n;
            }
        }
        return {
            visits: Number(data.visits) || 0,
            first: typeof data.first === 'string' ? data.first : '',
            last: typeof data.last === 'string' ? data.last : '',
            sections,
            installs: Number(data.installs) || 0,
        };
    } catch {
        return empty();
    }
}

function save(next: Stats) {
    try {
        window.localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
        /* التخزين مقفول أو المتصفح في وضع خاص: بنكمل من غير إحصائيات */
    }
}

let visitCounted = false;
let lastSection = '';

export function trackVisit() {
    if (visitCounted) return;
    visitCounted = true;
    try {
        const stats = readStats();
        const now = new Date().toISOString();
        save({ ...stats, visits: stats.visits + 1, first: stats.first || now, last: now });
    } catch {
        /* صامت */
    }
}

export function trackSection(section: string) {
    const key = section || 'home';
    if (key === lastSection) return;
    lastSection = key;
    try {
        const stats = readStats();
        save({ ...stats, sections: { ...stats.sections, [key]: (stats.sections[key] || 0) + 1 } });
    } catch {
        /* صامت */
    }
}

export function trackInstall() {
    try {
        const stats = readStats();
        save({ ...stats, installs: stats.installs + 1 });
    } catch {
        /* صامت */
    }
}

export function isInstalled(): boolean {
    try {
        const standalone = window.matchMedia('(display-mode: standalone)').matches;
        const ios = (window.navigator as unknown as { standalone?: boolean }).standalone === true;
        return standalone || ios;
    } catch {
        return false;
    }
}

export function resetStats() {
    try {
        window.localStorage.removeItem(KEY);
    } catch {
        /* صامت */
    }
}
