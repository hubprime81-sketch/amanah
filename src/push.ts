import { ADHAN_KEYS, PRAYER_LABEL, Settings, timesFor } from './prayer';

/**
 * تنبيه الأذان والموبايل مقفول.
 * التطبيق بيحسب المواقيت على الجهاز، وبيرفع للمخدم المواعيد بس (توقيت UTC)
 * مع بيانات الاشتراك. مفيش إحداثيات ولا موقع بيتبعت.
 */

/* عنوان العامل اللي بيبعت التنبيهات. لو فاضي، الشاشة مش بتظهر خالص. */
export const PUSH_WORKER = 'https://amnah-push.hubprime81.workers.dev';
export const VAPID_PUBLIC_KEY =
    'BPPbnYXevoQZP0ptwCP765P4guApF8Bibo_bgl-XlMrjexfy02cafS3w0BNo6JdrVZ7qttIbFDVhBsW5EBDRH5I';

/* الزرار مش بيتعرض غير لما المؤقت يبقى مجرّب بيبعت إشعار مجدول بجد. */
export const PUSH_UI_LIVE = true;

const FLAG = 'nour.push.v1';

export type PushItem = { at: number; title: string; body: string; tag: string; url: string };

export function pushConfigured(): boolean {
    return Boolean(PUSH_WORKER && VAPID_PUBLIC_KEY);
}

export type PushSupport = 'ok' | 'ios-install' | 'unsupported';

export function pushSupport(): PushSupport {
    if (typeof window === 'undefined') return 'unsupported';
    const hasSW = 'serviceWorker' in navigator;
    const hasPush = 'PushManager' in window;
    const hasNotif = 'Notification' in window;
    if (!hasSW || !hasPush || !hasNotif) return 'unsupported';
    const nav: any = navigator;
    const ios = /iPad|iPhone|iPod/.test(nav.userAgent) || (nav.platform === 'MacIntel' && nav.maxTouchPoints > 1);
    const standalone = nav.standalone === true || window.matchMedia('(display-mode: standalone)').matches;
    if (ios && !standalone) return 'ios-install';
    return 'ok';
}

function urlB64ToBytes(base64: string): Uint8Array {
    const pad = '='.repeat((4 - (base64.length % 4)) % 4);
    const raw = atob((base64 + pad).replace(/-/g, '+').replace(/_/g, '/'));
    const out = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i += 1) out[i] = raw.charCodeAt(i);
    return out;
}

/** مواعيد التلات أيام الجاية، عشرة دقايق قبل ووقت الأذان. */
export function buildSchedule(settings: Settings, days = 5): PushItem[] {
    const now = Date.now();
    const items: PushItem[] = [];
    for (let day = 0; day < days; day += 1) {
        const date = new Date(now + day * 86400000);
        for (const slot of timesFor(date, settings)) {
            if (!ADHAN_KEYS.includes(slot.key)) continue;
            if (!settings.adhanFor[slot.key]) continue;
            const label = PRAYER_LABEL[slot.key];
            const at = slot.time.getTime();
            if (at - 10 * 60000 > now + 60000) {
                items.push({
                    at: at - 10 * 60000,
                    title: `فاضل ١٠ دقايق على ${label}`,
                    body: `أمنة · ${settings.city.name}`,
                    tag: `prayer-${slot.key}-soon`,
                    url: './#/prayer',
                });
            }
            if (at > now + 60000) {
                items.push({
                    at,
                    title: `حان وقت ${label}`,
                    body: `أمنة · ${settings.city.name}`,
                    tag: `prayer-${slot.key}`,
                    url: './#/prayer',
                });
            }
        }
    }
    return items.sort((a, b) => a.at - b.at);
}

async function registration(): Promise<ServiceWorkerRegistration | null> {
    try {
        return await navigator.serviceWorker.ready;
    } catch {
        return null;
    }
}

async function currentSubscription(): Promise<PushSubscription | null> {
    const reg = await registration();
    if (!reg || !reg.pushManager) return null;
    try {
        return await reg.pushManager.getSubscription();
    } catch {
        return null;
    }
}

export function pushEnabledLocally(): boolean {
    try {
        return Boolean(localStorage.getItem(FLAG));
    } catch {
        return false;
    }
}

async function upload(subscription: PushSubscription, settings: Settings): Promise<void> {
    const payload = {
        subscription: subscription.toJSON(),
        items: buildSchedule(settings),
        tz: Intl.DateTimeFormat().resolvedOptions().timeZone,
    };
    const response = await fetch(`${PUSH_WORKER}/subscribe`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
    });
    if (!response.ok) throw new Error('upload');
}

export async function enablePush(
    settings: Settings
): Promise<'on' | 'denied' | 'error' | 'ios-install' | 'unsupported'> {
    const support = pushSupport();
    if (support !== 'ok') return support;
    if (!pushConfigured()) return 'error';

    let permission: NotificationPermission = Notification.permission;
    if (permission === 'default') {
        try {
            permission = await Notification.requestPermission();
        } catch {
            permission = 'denied';
        }
    }
    if (permission !== 'granted') return 'denied';

    try {
        const reg = await registration();
        if (!reg) return 'error';
        let subscription = await reg.pushManager.getSubscription();
        if (!subscription) {
            subscription = await reg.pushManager.subscribe({
                userVisibleOnly: true,
                applicationServerKey: urlB64ToBytes(VAPID_PUBLIC_KEY) as any,
            });
        }
        await upload(subscription, settings);
        try {
            localStorage.setItem(FLAG, subscription.endpoint);
        } catch {
            /* مش مشكلة، الاشتراك نفسه موجود */
        }
        return 'on';
    } catch {
        return 'error';
    }
}

export async function disablePush(): Promise<void> {
    const subscription = await currentSubscription();
    if (subscription) {
        try {
            await fetch(`${PUSH_WORKER}/unsubscribe`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ endpoint: subscription.endpoint }),
            });
        } catch {
            /* لو الشبكة واقعة، الاشتراك هيتشال من الجهاز برضه */
        }
        try {
            await subscription.unsubscribe();
        } catch {
            /* ignore */
        }
    }
    try {
        localStorage.removeItem(FLAG);
    } catch {
        /* ignore */
    }
}

/** بيرفع المواعيد من جديد كل مرة التطبيق يتفتح، عشان متبقاش قديمة. */
export async function syncPushSchedule(settings: Settings): Promise<void> {
    if (!pushConfigured() || !pushEnabledLocally()) return;
    if (pushSupport() !== 'ok') return;
    if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
    try {
        const subscription = await currentSubscription();
        if (!subscription) return;
        await upload(subscription, settings);
    } catch {
        /* نحاول تاني المرة الجاية */
    }
}

export async function sendTestPush(): Promise<boolean> {
    try {
        const subscription = await currentSubscription();
        if (!subscription) return false;
        const response = await fetch(`${PUSH_WORKER}/test`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ subscription: subscription.toJSON() }),
        });
        return response.ok;
    } catch {
        return false;
    }
}
