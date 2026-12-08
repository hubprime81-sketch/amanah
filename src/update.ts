import React from 'react';

/* ============================================================
   تحديث النسخة
   لما يبقى فيه نسخة جديدة جاهزة على الموبايل، بنطلّع شريط صغير
   فوق شريط التنقل، والمستخدم هو اللي يقرر يحدّث امتى.
   ============================================================ */

type Listener = (visible: boolean) => void;

const listeners = new Set<Listener>();

let waiting: ServiceWorker | null = null;
let registration: ServiceWorkerRegistration | null = null;
let applying = false;
/* «بعدين» بتخفي الشريط لحد ما الصفحة تفتح من جديد، مش لكل فتحة في نفس الجلسة */
let dismissed = false;

function isDismissed(): boolean {
    return dismissed;
}

function publish() {
    const visible = Boolean(waiting) && !isDismissed();
    listeners.forEach((fn) => fn(visible));
}

/* الواجهة بتسمع من هنا */
export function subscribeUpdate(fn: Listener): () => void {
    listeners.add(fn);
    fn(Boolean(waiting) && !isDismissed());
    return () => {
        listeners.delete(fn);
    };
}

/* «بعدين»: الشريط يختفي للجلسة دي ويرجع في أول فتح جديد */
export function dismissUpdate() {
    dismissed = true;
    publish();
}

/* «تحديث»: العامل الجديد ياخد مكان القديم، وبعدها الصفحة تتعمل لها تحديث مرة واحدة */
export function applyUpdate() {
    if (!waiting) {
        window.location.reload();
        return;
    }
    applying = true;
    waiting.postMessage({ type: 'SKIP_WAITING' });
}

function markWaiting(worker: ServiceWorker | null | undefined) {
    if (!worker) return;
    waiting = worker;
    publish();
}

export function watchUpdates() {
    if (!('serviceWorker' in navigator)) return;
    if (window.location.hostname.includes('instinct')) return;

    navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (!applying) return;
        applying = false;
        window.location.reload();
    });

    window.addEventListener('load', () => {
        navigator.serviceWorker
            .register('./sw.js', { updateViaCache: 'none' })
            .then((reg) => {
                registration = reg;
                markWaiting(reg.waiting);
                reg.addEventListener('updatefound', () => {
                    const fresh = reg.installing;
                    if (!fresh) return;
                    fresh.addEventListener('statechange', () => {
                        /* «installed» ومعانا صفحة شغالة بالفعل = نسخة جديدة مستنية */
                        if (fresh.state === 'installed' && navigator.serviceWorker.controller) {
                            markWaiting(fresh);
                        }
                    });
                });
                reg.update().catch(() => undefined);
            })
            .catch(() => {
                /* مفيش نسخة أوفلاين، والتطبيق شغال عادي */
            });
    });

    /* التطبيق ممكن يفضل مفتوح أيام: بنسأل عن نسخة جديدة كل ما يرجع للشاشة */
    let lastCheck = 0;
    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState !== 'visible') return;
        const now = Date.now();
        if (now - lastCheck < 60000) return;
        lastCheck = now;
        if (!registration) return;
        registration.update().catch(() => undefined);
        markWaiting(registration.waiting);
        publish();
    });
}

/* الهوك اللي الواجهة بتستخدمه */
export function useUpdateReady(): boolean {
    const [visible, setVisible] = React.useState(false);
    React.useEffect(() => subscribeUpdate(setVisible), []);
    return visible;
}
