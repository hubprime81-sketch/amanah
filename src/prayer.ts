import { CalculationMethod, Coordinates, PrayerTimes } from 'adhan';

/** طرق الحساب المعروفة، والمصرية هي الافتراضية. */
export type MethodKey = 'egyptian' | 'mwl' | 'ummAlQura' | 'karachi' | 'isna' | 'dubai';

export const METHODS: { key: MethodKey; label: string }[] = [
    { key: 'egyptian', label: 'الهيئة المصرية العامة للمساحة' },
    { key: 'mwl', label: 'رابطة العالم الإسلامي' },
    { key: 'ummAlQura', label: 'أم القرى — مكة المكرمة' },
    { key: 'karachi', label: 'جامعة العلوم الإسلامية — كراتشي' },
    { key: 'isna', label: 'الجمعية الإسلامية لأمريكا الشمالية' },
    { key: 'dubai', label: 'دبي' },
];

export type City = { name: string; lat: number; lon: number };

export const CAIRO: City = { name: 'القاهرة', lat: 30.0444, lon: 31.2357 };

export const CITIES: City[] = [
    CAIRO,
    { name: 'الجيزة', lat: 30.0131, lon: 31.2089 },
    { name: 'الإسكندرية', lat: 31.2001, lon: 29.9187 },
    { name: 'المنصورة', lat: 31.0409, lon: 31.3785 },
    { name: 'أسيوط', lat: 27.1809, lon: 31.1837 },
    { name: 'أسوان', lat: 24.0889, lon: 32.8998 },
    { name: 'الغردقة', lat: 27.2579, lon: 33.8116 },
    { name: 'شرم الشيخ', lat: 27.9158, lon: 34.3299 },
    { name: 'مكة المكرمة', lat: 21.3891, lon: 39.8579 },
    { name: 'المدينة المنورة', lat: 24.5247, lon: 39.5692 },
    { name: 'الرياض', lat: 24.7136, lon: 46.6753 },
    { name: 'جدة', lat: 21.4858, lon: 39.1925 },
    { name: 'دبي', lat: 25.2048, lon: 55.2708 },
    { name: 'الدوحة', lat: 25.2854, lon: 51.531 },
    { name: 'الكويت', lat: 29.3759, lon: 47.9774 },
    { name: 'المنامة', lat: 26.2285, lon: 50.586 },
    { name: 'مسقط', lat: 23.588, lon: 58.3829 },
    { name: 'عمّان', lat: 31.9454, lon: 35.9284 },
    { name: 'بيروت', lat: 33.8938, lon: 35.5018 },
    { name: 'دمشق', lat: 33.5138, lon: 36.2765 },
    { name: 'بغداد', lat: 33.3152, lon: 44.3661 },
    { name: 'الخرطوم', lat: 15.5007, lon: 32.5599 },
    { name: 'طرابلس', lat: 32.8872, lon: 13.1913 },
    { name: 'تونس', lat: 36.8065, lon: 10.1815 },
    { name: 'الجزائر', lat: 36.7538, lon: 3.0588 },
    { name: 'الدار البيضاء', lat: 33.5731, lon: -7.5898 },
    { name: 'إستانبول', lat: 41.0082, lon: 28.9784 },
    { name: 'لندن', lat: 51.5072, lon: -0.1276 },
    { name: 'باريس', lat: 48.8566, lon: 2.3522 },
    { name: 'برلين', lat: 52.52, lon: 13.405 },
    { name: 'نيويورك', lat: 40.7128, lon: -74.006 },
    { name: 'تورونتو', lat: 43.6532, lon: -79.3832 },
    { name: 'كوالالمبور', lat: 3.139, lon: 101.6869 },
    { name: 'جاكرتا', lat: -6.2088, lon: 106.8456 },
];

export type PrayerKey = 'fajr' | 'sunrise' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';

export const PRAYER_KEYS: PrayerKey[] = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];
export const ADHAN_KEYS: PrayerKey[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];

export const PRAYER_LABEL: Record<PrayerKey, string> = {
    fajr: 'الفجر',
    sunrise: 'الشروق',
    dhuhr: 'الظهر',
    asr: 'العصر',
    maghrib: 'المغرب',
    isha: 'العشاء',
};

export type Settings = {
    city: City;
    /** المدينة اتحددت من موقع الجهاز، ولا يدوي، ولا الافتراضي. */
    citySource: 'gps' | 'manual' | 'default';
    method: MethodKey;
    remind: boolean;
    /** الصلوات اللي بيتشغّل لها الأذان. */
    adhanFor: Record<string, boolean>;
};

const STORAGE_KEY = 'amanah.prayer.v1';

export const DEFAULT_SETTINGS: Settings = {
    city: CAIRO,
    citySource: 'default',
    method: 'egyptian',
    remind: true,
    adhanFor: { fajr: true, dhuhr: true, asr: true, maghrib: true, isha: true },
};

export function loadSettings(): Settings {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return { ...DEFAULT_SETTINGS };
        const parsed = JSON.parse(raw) as Partial<Settings>;
        const city = parsed.city && typeof parsed.city.lat === 'number' ? parsed.city : CAIRO;
        return {
            city,
            citySource: parsed.citySource ?? 'manual',
            method: (parsed.method as MethodKey) ?? 'egyptian',
            remind: parsed.remind !== false,
            adhanFor: { ...DEFAULT_SETTINGS.adhanFor, ...(parsed.adhanFor ?? {}) },
        };
    } catch {
        return { ...DEFAULT_SETTINGS };
    }
}

export function saveSettings(next: Settings): void {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
        /* private mode — يشتغل في الجلسة وبس */
    }
}

function methodOf(key: MethodKey) {
    switch (key) {
        case 'mwl':
            return CalculationMethod.MuslimWorldLeague();
        case 'ummAlQura':
            return CalculationMethod.UmmAlQura();
        case 'karachi':
            return CalculationMethod.Karachi();
        case 'isna':
            return CalculationMethod.NorthAmerica();
        case 'dubai':
            return CalculationMethod.Dubai();
        default:
            return CalculationMethod.Egyptian();
    }
}

export type Slot = { key: PrayerKey; label: string; time: Date };

/** مواقيت اليوم بتوقيت الجهاز. */
export function timesFor(date: Date, settings: Settings): Slot[] {
    const coords = new Coordinates(settings.city.lat, settings.city.lon);
    const params = methodOf(settings.method);
    const pt = new PrayerTimes(coords, date, params);
    return [
        { key: 'fajr', label: PRAYER_LABEL.fajr, time: pt.fajr },
        { key: 'sunrise', label: PRAYER_LABEL.sunrise, time: pt.sunrise },
        { key: 'dhuhr', label: PRAYER_LABEL.dhuhr, time: pt.dhuhr },
        { key: 'asr', label: PRAYER_LABEL.asr, time: pt.asr },
        { key: 'maghrib', label: PRAYER_LABEL.maghrib, time: pt.maghrib },
        { key: 'isha', label: PRAYER_LABEL.isha, time: pt.isha },
    ];
}

export type NextPrayer = { slot: Slot; msLeft: number; tomorrow: boolean };

/** الصلاة الجاية؛ لو خلص اليوم بيرجع فجر بكرة. */
export function nextPrayer(settings: Settings, now = new Date()): NextPrayer {
    const today = timesFor(now, settings);
    for (const slot of today) {
        const ms = slot.time.getTime() - now.getTime();
        if (ms > 0) return { slot, msLeft: ms, tomorrow: false };
    }
    const tomorrowDate = new Date(now.getTime() + 24 * 3600 * 1000);
    const fajr = timesFor(tomorrowDate, settings)[0];
    return { slot: fajr, msLeft: fajr.time.getTime() - now.getTime(), tomorrow: true };
}

/** الصلاة الحالية (اللي وقتها دخل)، والشروق مش صلاة. */
export function currentPrayer(settings: Settings, now = new Date()): Slot | null {
    const slots = timesFor(now, settings);
    let current: Slot | null = null;
    for (const slot of slots) {
        if (slot.time.getTime() <= now.getTime()) current = slot;
    }
    if (!current || current.key === 'sunrise') return null;
    return current;
}

export function formatTime(date: Date): string {
    return date.toLocaleTimeString('ar-EG', { hour: 'numeric', minute: '2-digit' });
}

/** «باقي ساعتين و١٣ دقيقة» */
export function humanLeft(ms: number): string {
    const total = Math.max(0, Math.floor(ms / 1000));
    const hours = Math.floor(total / 3600);
    const minutes = Math.floor((total % 3600) / 60);
    const digit = (value: number) => String(value).replace(/[0-9]/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);
    if (hours <= 0 && minutes <= 0) return 'أقل من دقيقة';
    if (hours <= 0) return `${digit(minutes)} دقيقة`;
    if (minutes === 0) return `${digit(hours)} ساعة`;
    return `${digit(hours)} ساعة و${digit(minutes)} دقيقة`;
}

export const ADHAN_URL = 'audio/adhan.mp3';

/** مكان الشمس في السماء: الزاوية من الشمال، والارتفاع عن الأفق، بالدرجات. */
export function sunPosition(date: Date, lat: number, lon: number): { azimuth: number; altitude: number } {
    const rad = Math.PI / 180;
    const n = date.getTime() / 86400000 + 2440587.5 - 2451545.0;
    const meanLong = (280.46 + 0.9856474 * n) % 360;
    const meanAnom = ((357.528 + 0.9856003 * n) % 360) * rad;
    const ecliptic = (meanLong + 1.915 * Math.sin(meanAnom) + 0.02 * Math.sin(2 * meanAnom)) * rad;
    const obliquity = (23.439 - 0.0000004 * n) * rad;
    const rightAsc = Math.atan2(Math.cos(obliquity) * Math.sin(ecliptic), Math.cos(ecliptic)) / rad;
    const decl = Math.asin(Math.sin(obliquity) * Math.sin(ecliptic)) / rad;
    const gmst = (18.697374558 + 24.06570982441908 * n) % 24;
    const lst = (gmst * 15 + lon + 360) % 360;
    const hourAngle = ((lst - rightAsc + 540) % 360) - 180;
    const H = hourAngle * rad;
    const phi = lat * rad;
    const d = decl * rad;
    const altitude = Math.asin(Math.sin(phi) * Math.sin(d) + Math.cos(phi) * Math.cos(d) * Math.cos(H)) / rad;
    const azSouth = Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(phi) - Math.tan(d) * Math.cos(phi)) / rad;
    return { azimuth: (azSouth + 180 + 360) % 360, altitude };
}
