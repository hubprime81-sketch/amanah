import { ADHAN_KEYS, PRAYER_LABEL, PrayerKey, Settings, Slot, timesFor } from './prayer';
import { stopUiSound } from './sound';

export type ReminderKind = 'soon' | 'now';
export type ReminderEvent = { kind: ReminderKind; slot: Slot; minutes: number };

/** نغمة تنبيه قصيرة من غير أي ملف صوتي. */
export function playChime(): void {
    try {
        const Ctx = (window as any).AudioContext || (window as any).webkitAudioContext;
        if (!Ctx) return;
        const ctx = new Ctx();
        const now = ctx.currentTime;
        [880, 1174].forEach((freq, index) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.value = freq;
            const start = now + index * 0.35;
            gain.gain.setValueAtTime(0.0001, start);
            gain.gain.exponentialRampToValueAtTime(0.25, start + 0.04);
            gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.32);
            osc.connect(gain).connect(ctx.destination);
            osc.start(start);
            osc.stop(start + 0.34);
        });
        setTimeout(() => ctx.close?.(), 1400);
    } catch {
        /* لو المتصفح رافض الصوت، التنبيه المكتوب بيظهر برضه */
    }
}

let adhanElement: HTMLAudioElement | null = null;

/** يشغّل ملف الأذان المحفوظ جوّه التطبيق. */
export function playAdhan(): void {
    try {
        if (!adhanElement) {
            adhanElement = new Audio('audio/adhan.mp3');
            adhanElement.preload = 'auto';
        }
        adhanElement.currentTime = 0;
        stopUiSound();
        void adhanElement.play();
    } catch {
        /* المستخدم يقدر يدوس زرار السماع بنفسه */
    }
}

export function stopAdhan(): void {
    try {
        adhanElement?.pause();
        if (adhanElement) adhanElement.currentTime = 0;
    } catch {
        /* مفيش حاجة شغالة */
    }
}

/** يبني كل مواعيد النهاردة وبكرة اللي لسه جاية، ١٠ دقايق قبل ووقت الأذان. */
function upcoming(settings: Settings, now: Date): { at: number; event: ReminderEvent }[] {
    const out: { at: number; event: ReminderEvent }[] = [];
    const days = [now, new Date(now.getTime() + 24 * 3600 * 1000)];
    for (const day of days) {
        const slots = timesFor(day, settings);
        for (const slot of slots) {
            if (!ADHAN_KEYS.includes(slot.key)) continue;
            const at = slot.time.getTime();
            if (at - 10 * 60 * 1000 > now.getTime()) {
                out.push({ at: at - 10 * 60 * 1000, event: { kind: 'soon', slot, minutes: 10 } });
            }
            if (at > now.getTime()) {
                out.push({ at, event: { kind: 'now', slot, minutes: 0 } });
            }
        }
    }
    return out.sort((a, b) => a.at - b.at);
}

export type ReminderHandle = { stop: () => void };

/**
 * تنبيه المواقيت. بيشتغل والتطبيق مفتوح (أو متثبت وبيشتغل في الخلفية على أندرويد).
 * بيرجّع دالة توقف كل المؤقتات.
 */
export function startReminders(
    getSettings: () => Settings,
    onEvent: (event: ReminderEvent) => void
): ReminderHandle {
    let timers: number[] = [];
    let stopped = false;

    const arm = () => {
        const settings = getSettings();
        timers.forEach((id) => window.clearTimeout(id));
        timers = [];
        if (stopped || !settings.remind) return;
        const now = new Date();
        const queue = upcoming(settings, now).slice(0, 8);
        for (const item of queue) {
            const delay = item.at - now.getTime();
            if (delay <= 0 || delay > 12 * 3600 * 1000) continue;
            timers.push(
                window.setTimeout(() => {
                    onEvent(item.event);
                    if (item.event.kind === 'now' && settings.adhanFor[item.event.slot.key]) {
                        playAdhan();
                    } else {
                        playChime();
                    }
                }, delay)
            );
        }
    };

    arm();
    // إعادة الحساب كل ربع ساعة عشان تغيير التوقيت أو النوم والقيام ميبوّظش الجدول.
    const refresher = window.setInterval(arm, 15 * 60 * 1000);

    return {
        stop: () => {
            stopped = true;
            timers.forEach((id) => window.clearTimeout(id));
            window.clearInterval(refresher);
        },
    };
}

/** رسالة التنبيه اللي بتظهر في التطبيق. */
export function reminderText(event: ReminderEvent): string {
    const name = PRAYER_LABEL[event.slot.key as PrayerKey] ?? event.slot.label;
    if (event.kind === 'soon') return `فاضل ١٠ دقايق على ${name}`;
    return `حان وقت ${name}`;
}

export async function askNotificationPermission(): Promise<boolean> {
    try {
        if (!('Notification' in window)) return false;
        if (Notification.permission === 'granted') return true;
        if (Notification.permission === 'denied') return false;
        const answer = await Notification.requestPermission();
        return answer === 'granted';
    } catch {
        return false;
    }
}

export function showNotification(title: string, body: string): void {
    try {
        if ('Notification' in window && Notification.permission === 'granted') {
            new Notification(title, { body, icon: 'icons/icon-192.png', tag: 'amanah-prayer' });
        }
    } catch {
        /* في التطبيق بس */
    }
}
