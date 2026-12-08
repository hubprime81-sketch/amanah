import React, { useEffect, useState } from 'react';
import { Link } from '../platform';
import { ar, surahByNumber } from '../lib';
import { SavedItem, setJump, useSaved } from '../store';
import { BackLink } from '../components/Counter';
import { preloadShareFonts, shareAyahImage } from '../shareImage';

const GROUPS: { kind: SavedItem['kind']; title: string }[] = [
    { kind: 'ayah', title: 'آيات' },
    { kind: 'dhikr', title: 'أذكار' },
    { kind: 'istighfar', title: 'استغفار' },
    { kind: 'salawat', title: 'الصلاة على النبي' },
    { kind: 'tafsir', title: 'تفسير' },
    { kind: 'hadith', title: 'أحاديث' },
];

function routeFor(item: SavedItem) {
    if (item.kind === 'ayah') {
        return {
            to: `/quran/${item.n ?? 1}`,
            jump: () => setJump({ kind: 'ayah', n: item.n ?? 1, ayah: item.ayah ?? 1 }),
        };
    }
    if (item.kind === 'dhikr') {
        return {
            to: `/adhkar/${item.cat ?? ''}`,
            jump: () => setJump({ kind: 'dhikr', cat: item.cat ?? '', i: item.i ?? 0 }),
        };
    }
    if (item.kind === 'salawat') {
        return { to: '/salawat', jump: () => setJump({ kind: 'salawat' }) };
    }
    if (item.kind === 'tafsir') {
        return {
            to: `/tafsir/${item.n ?? 1}`,
            jump: () => setJump({ kind: 'tafsir', n: item.n ?? 1, ayah: item.ayah ?? 1 }),
        };
    }
    if (item.kind === 'hadith') {
        return {
            to: `/hadith/${item.cat ?? 'bukhari'}`,
            jump: () => setJump({ kind: 'hadith', c: item.cat ?? 'bukhari', n: item.n ?? 1 }),
        };
    }
    return { to: '/istighfar', jump: () => setJump({ kind: 'ist', idx: item.i ?? 0 }) };
}

export function Saved() {
    const { items, remove, count } = useSaved();
    const [imgNote, setImgNote] = useState('');

    /* خطوط صورة الآية تتحمّل بدري */
    useEffect(() => {
        void preloadShareFonts();
    }, []);

    const shareSaved = (item: SavedItem) => {
        const surah = surahByNumber(item.n ?? 1);
        const ayahNo = item.ayah ?? 1;
        /* النص المحفوظ مقصوص عند ٢٠٠ حرف للعرض، فبنجيب الآية كاملة من المصحف */
        const fullText = surah && surah.v[ayahNo - 1] ? surah.v[ayahNo - 1] : item.text;
        setImgNote('بنجهّز الصورة…');
        void shareAyahImage({
            text: fullText,
            surahName: surah ? surah.name : '',
            ayah: ayahNo,
            bismillah: Boolean(surah && surah.bismillah && ayahNo === 1),
        }).then((result) => {
            setImgNote(
                result === 'saved'
                    ? 'الصورة اتحمّلت على جهازك'
                    : result === 'failed'
                    ? 'معرفناش نعمل الصورة، جرّب تاني'
                    : 'الصورة جاهزة، اختار واتس وابعتها'
            );
            if (result !== 'failed') window.setTimeout(() => setImgNote(''), 4000);
        });
    };

    return (
        <>
            <BackLink to="/">الرئيسية</BackLink>
            <h2 className="nour-h2">المحفوظات</h2>
            <p className="nour-sub">
                {count ? `${ar(count)} حاجة محفوظة على الموبايل` : 'لسه مفيش حاجة محفوظة'}
            </p>

            {imgNote ? (
                <p className="nour-note" aria-live="polite">
                    {imgNote}
                </p>
            ) : null}

            {!count ? (
                <p className="nour-empty">
                    من المصحف: دوس على رقم الآية، وبعدها «حفظ». ومن الأذكار والاستغفار: دوس «حفظ» تحت الذكر. كل اللي
                    تحفظه هتلاقيه هنا، وهيرجع مع النسخة الاحتياطية.
                </p>
            ) : null}

            {GROUPS.map((group) => {
                const list = items.filter((item) => item.kind === group.kind);
                if (!list.length) return null;
                return (
                    <section key={group.kind}>
                        <h3 className="nour-h3">
                            {group.title} · {ar(list.length)}
                        </h3>
                        <div className="nour-saved-list">
                            {list.map((item) => {
                                const go = routeFor(item);
                                return (
                                    <div key={item.id} className="nour-saved">
                                        <Link to={go.to} className="nour-saved-main" onClick={go.jump}>
                                            <span className="nour-saved-label">{item.label}</span>
                                            <span className="nour-saved-text">{item.text}</span>
                                        </Link>
                                        {item.kind === 'ayah' ? (
                                            <button
                                                type="button"
                                                className="nour-saved-img"
                                                onClick={() => shareSaved(item)}
                                                aria-label={`مشاركة ${item.label} كصورة`}
                                            >
                                                صورة
                                            </button>
                                        ) : null}
                                        <button
                                            type="button"
                                            className="nour-saved-x"
                                            onClick={() => remove(item.id)}
                                            aria-label={`إزالة ${item.label}`}
                                        >
                                            ×
                                        </button>
                                    </div>
                                );
                            })}
                        </div>
                    </section>
                );
            })}
        </>
    );
}
