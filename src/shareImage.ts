import { ar } from './lib';

/**
 * صورة الآية: بنرسمها على canvas بنفس هوية التطبيق،
 * ونرجّعها ملف جاهز للمشاركة على واتس وغيرها.
 * كل الرسم بيحصل بشكل متزامن جوه دوسة المستخدم،
 * عشان سفاري على الآيفون ميرفضش المشاركة.
 */

const W = 1080;
const H = 1080;

const PAGE = '#0c120f';
const GOLD = '#ddb273';
const GOLD_SOFT = 'rgba(221, 178, 115, 0.30)';
const GOLD_FAINT = 'rgba(221, 178, 115, 0.14)';
const INK = '#f4f0e4';
const INK_3 = 'rgba(244, 240, 228, 0.40)';

const QURAN = '"Amiri Quran", serif';
const SANS = '"Nour Sans", system-ui, sans-serif';

const SITE = 'amna-quran.pages.dev';

export type AyahImageInput = {
    /** نص الآية من المصحف (عثماني) */
    text: string;
    /** اسم السورة من غير كلمة «سورة» */
    surahName: string;
    /** رقم الآية */
    ayah: number;
    /** هل نكتب البسملة فوق الآية (أول آية في سورة غير التوبة والفاتحة) */
    bismillah?: boolean;
};

/** نحمّل خطوط الصورة بدري، عشان أول دوسة تلاقيها جاهزة. */
export async function preloadShareFonts(): Promise<void> {
    const fonts: any = (document as any).fonts;
    if (!fonts || !fonts.load) return;
    try {
        await Promise.all([
            fonts.load(`48px ${QURAN}`),
            fonts.load(`600 40px ${SANS}`),
            fonts.load(`400 32px ${SANS}`),
        ]);
    } catch {
        /* لو المتصفح مش مدعم، بنرسم بالخط البديل */
    }
}

function fontsReady(): boolean {
    const fonts: any = (document as any).fonts;
    if (!fonts || !fonts.check) return true;
    try {
        return fonts.check(`48px ${QURAN}`) && fonts.check(`600 40px ${SANS}`);
    } catch {
        return true;
    }
}

/** تقسيم النص لسطور بعرض أقصى، من غير ما نقطع كلمة. */
function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
    const words = text.split(/\s+/).filter(Boolean);
    const lines: string[] = [];
    let line = '';
    for (const word of words) {
        const attempt = line ? `${line} ${word}` : word;
        if (ctx.measureText(attempt).width <= maxWidth || !line) {
            line = attempt;
        } else {
            lines.push(line);
            line = word;
        }
    }
    if (line) lines.push(line);
    return lines;
}

function rounded(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
}

function ornament(ctx: CanvasRenderingContext2D, cx: number, cy: number) {
    ctx.save();
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 2;
    ctx.globalAlpha = 0.75;

    /* خطين رقيقين على جنب المعين */
    ctx.beginPath();
    ctx.moveTo(cx - 150, cy);
    ctx.lineTo(cx - 34, cy);
    ctx.moveTo(cx + 34, cy);
    ctx.lineTo(cx + 150, cy);
    ctx.stroke();

    /* معين صغير في النص */
    ctx.beginPath();
    ctx.moveTo(cx, cy - 15);
    ctx.lineTo(cx + 15, cy);
    ctx.lineTo(cx, cy + 15);
    ctx.lineTo(cx - 15, cy);
    ctx.closePath();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx - 178, cy, 3.5, 0, Math.PI * 2);
    ctx.arc(cx + 178, cy, 3.5, 0, Math.PI * 2);
    ctx.fillStyle = GOLD;
    ctx.fill();
    ctx.restore();
}

/** بيرسم صورة الآية ويرجّعها data URL (PNG) — متزامن بالكامل. */
export function ayahImageDataUrl(input: AyahImageInput): string {
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('canvas');

    /* الأرضية + وهج أخضر خفيف من فوق */
    ctx.fillStyle = PAGE;
    ctx.fillRect(0, 0, W, H);
    const glow = ctx.createRadialGradient(W / 2, -80, 40, W / 2, -80, 720);
    glow.addColorStop(0, 'rgba(44, 110, 82, 0.34)');
    glow.addColorStop(1, 'rgba(44, 110, 82, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    /* الإطار */
    ctx.save();
    ctx.strokeStyle = GOLD_SOFT;
    ctx.lineWidth = 2;
    rounded(ctx, 40, 40, W - 80, H - 80, 30);
    ctx.stroke();
    ctx.strokeStyle = GOLD_FAINT;
    ctx.lineWidth = 1.5;
    rounded(ctx, 58, 58, W - 116, H - 116, 22);
    ctx.stroke();
    ctx.restore();

    ornament(ctx, W / 2, 132);

    /* المنطقة اللي الآية بتترسم جواها */
    const boxTop = 196;
    const boxBottom = 800;
    const maxWidth = W - 2 * 96;
    const maxHeight = boxBottom - boxTop;

    let bismillahLines: string[] = [];
    if (input.bismillah) {
        ctx.font = `40px ${QURAN}`;
        bismillahLines = ['بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ'];
    }
    const bismillahHeight = bismillahLines.length ? 40 * 1.8 + 34 : 0;

    const body = `﴿ ${input.text} ﴾`;
    const sizes = [112, 102, 94, 86, 78, 70, 64, 58, 52, 46, 40, 34, 29, 24, 21];
    let chosen = { size: 26, lines: [] as string[], lineHeight: 26 * 1.95 };
    for (const size of sizes) {
        const lineHeight = size * 1.95;
        ctx.font = `${size}px ${QURAN}`;
        const lines = wrap(ctx, body, maxWidth);
        if (lines.length * lineHeight <= maxHeight - bismillahHeight) {
            chosen = { size, lines, lineHeight };
            break;
        }
        chosen = { size, lines, lineHeight };
    }

    const blockHeight = bismillahHeight + chosen.lines.length * chosen.lineHeight;
    let y = boxTop + (maxHeight - blockHeight) / 2 + chosen.lineHeight * 0.5;

    ctx.direction = 'rtl';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (bismillahLines.length) {
        ctx.font = `40px ${QURAN}`;
        ctx.fillStyle = 'rgba(244, 240, 228, 0.55)';
        ctx.fillText(bismillahLines[0], W / 2, y);
        y += bismillahHeight;
    }

    ctx.font = `${chosen.size}px ${QURAN}`;
    ctx.fillStyle = INK;
    for (const line of chosen.lines) {
        ctx.fillText(line, W / 2, y);
        y += chosen.lineHeight;
    }

    /* فاصل ذهبي */
    ctx.save();
    const grad = ctx.createLinearGradient(W / 2 - 220, 0, W / 2 + 220, 0);
    grad.addColorStop(0, 'rgba(221, 178, 115, 0)');
    grad.addColorStop(0.5, GOLD_SOFT);
    grad.addColorStop(1, 'rgba(221, 178, 115, 0)');
    ctx.strokeStyle = grad;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 220, 848);
    ctx.lineTo(W / 2 + 220, 848);
    ctx.stroke();
    ctx.restore();

    /* اسم السورة ورقم الآية */
    ctx.font = `600 42px ${SANS}`;
    ctx.fillStyle = GOLD;
    ctx.fillText(`سورة ${input.surahName} · الآية ${ar(input.ayah)}`, W / 2, 908);

    /* السطر الأخير */
    ctx.font = `400 30px ${SANS}`;
    ctx.fillStyle = INK_3;
    ctx.fillText(`أمنة · ${SITE}`, W / 2, 976);

    return canvas.toDataURL('image/png');
}

function dataUrlToFile(dataUrl: string, name: string): File {
    const [head, body] = dataUrl.split(',');
    const mime = /:(.*?);/.exec(head)?.[1] ?? 'image/png';
    const binary = atob(body);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
    return new File([bytes], name, { type: mime });
}

function download(file: File) {
    const url = URL.createObjectURL(file);
    const link = document.createElement('a');
    link.href = url;
    link.download = file.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(url), 6000);
}

/**
 * بتشارك صورة الآية: Web Share لو متاح، وإلا بتنزّلها على الجهاز.
 * لازم تتنادى من غير await قبلها عشان دوسة المستخدم تفضل شغالة.
 */
export async function shareAyahImage(input: AyahImageInput): Promise<'shared' | 'saved' | 'failed'> {
    if (!fontsReady()) {
        await preloadShareFonts();
    }
    let file: File;
    try {
        const dataUrl = ayahImageDataUrl(input);
        const safeName = `amna-${input.surahName}-${input.ayah}`.replace(/[\\/:*?"<>|\s]/g, '-');
        file = dataUrlToFile(dataUrl, `${safeName}.png`);
    } catch {
        return 'failed';
    }

    const nav: any = navigator;
    if (nav.canShare && nav.share) {
        try {
            if (nav.canShare({ files: [file] })) {
                await nav.share({ files: [file], text: `سورة ${input.surahName} · الآية ${ar(input.ayah)}` });
                return 'shared';
            }
        } catch (error: any) {
            if (error && error.name === 'AbortError') return 'shared';
        }
    }

    try {
        download(file);
        return 'saved';
    } catch {
        return 'failed';
    }
}
