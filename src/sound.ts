/**
 * صوت الأزرار: نطق اسم القسم عند اللمس.
 * ملف واحد بيشتغل في المرة، ومفيش تراكب مع أي صوت تاني (آية، ذكر، أذان).
 */

const FLAG = 'nour.sound.v1';
const WELCOME = 'nour.sound.welcome';
const GAP_MS = 500;

export type UiSound =
    | 'welcome'
    | 'ic_quran'
    | 'ic_adhkar'
    | 'ic_istighfar'
    | 'ic_subha'
    | 'ic_tafsir'
    | 'ic_hadith'
    | 'ic_ruqyah'
    | 'ic_sharawi'
    | 'ic_tajweed'
    | 'ic_amer'
    | 'ic_salat_nabi'
    | 'tab_home'
    | 'tab_times'
    | 'tab_video';

let el: HTMLAudioElement | null = null;
let lastAt = 0;
let welcomeOn = false;
let welcomeTimer = 0;

/* مفتوح افتراضيًا، ومحفوظ على الجهاز */
export function soundEnabled(): boolean {
    try {
        return localStorage.getItem(FLAG) !== '0';
    } catch {
        return true;
    }
}

export function setSoundEnabled(on: boolean): void {
    try {
        localStorage.setItem(FLAG, on ? '1' : '0');
    } catch {
        /* التخزين مش متاح — بنكمل بالافتراضي */
    }
    if (!on) stopUiSound();
}

function element(): HTMLAudioElement {
    if (!el) {
        el = new Audio();
        el.preload = 'auto';
        el.setAttribute('playsinline', '');
        el.style.display = 'none';
        try {
            document.body.appendChild(el);
        } catch {
            /* لو الصفحة لسه مش جاهزة، بنكمل بالعنصر من غير DOM */
        }
    }
    return el;
}

/* فيه صوت تاني شغال؟ (آية، ذكر، أذان) */
function othersSpeaking(): boolean {
    const all = document.querySelectorAll('audio');
    for (let i = 0; i < all.length; i += 1) {
        const a = all[i];
        if (a === el) continue;
        if (!a.paused && !a.ended && a.currentTime > 0) return true;
    }
    return false;
}

export function stopUiSound(): void {
    welcomeOn = false;
    if (welcomeTimer) {
        window.clearTimeout(welcomeTimer);
        welcomeTimer = 0;
    }
    try {
        el?.pause();
    } catch {
        /* مفيش صوت شغال */
    }
}

export function isUiSpeaking(): boolean {
    return Boolean(el && !el.paused && !el.ended);
}

function start(name: UiSound): void {
    const a = element();
    a.src = `sounds/${name}.mp3`;
    try {
        a.currentTime = 0;
    } catch {
        /* ملف جديد */
    }
    const started = a.play();
    if (started && typeof started.catch === 'function') started.catch(() => undefined);
}

/* نطق زرار. مرتين ورا بعض في أقل من نص ثانية = مرة واحدة بس. */
export function playUi(name: UiSound): void {
    if (!soundEnabled()) return;
    if (welcomeOn) return;
    if (othersSpeaking()) return;
    const now = Date.now();
    if (now - lastAt < GAP_MS) return;
    lastAt = now;
    start(name);
}

/* الترحيب: أول تفاعل في الجلسة بس */
export function playWelcomeOnce(): void {
    if (!soundEnabled()) return;
    try {
        if (sessionStorage.getItem(WELCOME) === '1') return;
        sessionStorage.setItem(WELCOME, '1');
    } catch {
        /* لو التخزين مقفول، بنشغّله مرة واحدة في التحميل ده */
    }
    if (othersSpeaking()) return;
    welcomeOn = true;
    lastAt = Date.now();
    start('welcome');
    const a = element();
    const clear = () => {
        welcomeOn = false;
        if (welcomeTimer) {
            window.clearTimeout(welcomeTimer);
            welcomeTimer = 0;
        }
    };
    a.addEventListener('ended', clear, { once: true });
    a.addEventListener('error', clear, { once: true });
    welcomeTimer = window.setTimeout(clear, 5000);
}
