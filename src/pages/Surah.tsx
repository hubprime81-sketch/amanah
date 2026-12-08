import React, { useEffect, useMemo, useState } from 'react';
import { Link } from '../platform';
import { ar, basmala, Surah as SurahType, surahByNumber, surahs } from '../lib';
import { takeJump, useBookmark, useReciter, useSaved } from '../store';
import { shareText, useLastRead, useWakeLock } from '../prefs';
import { preloadShareFonts, shareAyahImage } from '../shareImage';
import { BackLink } from '../components/Counter';
import { Player } from '../components/Player';
import { useQuranAudio } from '../audio';
import { loadTafsir, TafsirEntry } from '../tafsir';
import { surahFullyInline } from '../inlineIndex';

const APP_URL = 'https://amna-quran.pages.dev';

export function Surah({ n }: { n: number }) {
    const surah = surahByNumber(n);
    const { save } = useBookmark();

    useEffect(() => {
        if (surah) save(surah.n);
    }, [surah ? surah.n : 0]);

    if (!surah) {
        return (
            <>
                <p className="nour-empty">مفيش سورة بالرقم ده.</p>
                <BackLink to="/quran">ارجع لفهرس المصحف</BackLink>
            </>
        );
    }

    return <SurahBody surah={surah} />;
}

function SurahBody({ surah }: { surah: SurahType }) {
    const { reciter, choose } = useReciter();
    const audio = useQuranAudio(surah, reciter);
    const { last, save: saveLast } = useLastRead();
    const saved = useSaved();
    const [openAyah, setOpenAyah] = useState(0);
    const [tafsir, setTafsir] = useState<TafsirEntry[] | null>(null);
    const [tafsirError, setTafsirError] = useState(false);
    const [shared, setShared] = useState('');
    const [sheetNote, setSheetNote] = useState('');
    const previous = surah.n > 1 ? surahs[surah.n - 2] : undefined;
    const next = surah.n < surahs.length ? surahs[surah.n] : undefined;

    /* الشاشة تفضل صاحية وانت بتقرا */
    useWakeLock(true);

    /* خطوط صورة الآية تتحمّل بدري */
    useEffect(() => {
        void preloadShareFonts();
    }, []);

    /* جاي من المحفوظات: اقف على الآية المحفوظة */
    useEffect(() => {
        const jump = takeJump();
        if (!jump || jump.kind !== 'ayah' || jump.n !== surah.n) return;
        const line = document.getElementById(`a${jump.ayah}`);
        if (!line) return;
        line.classList.add('is-jump');
        window.setTimeout(() => line.scrollIntoView({ block: 'center' }), 380);
        window.setTimeout(() => line.classList.remove('is-jump'), 2600);
    }, [surah.n]);

    /* افتح على آخر آية وقفت عندها في السورة دي */
    useEffect(() => {
        if (!last || last.n !== surah.n || last.ayah <= 1) return;
        const line = document.getElementById(`a${last.ayah}`);
        if (line) window.setTimeout(() => line.scrollIntoView({ block: 'center' }), 220);
    }, [surah.n]);

    /* احفظ آخر آية ظاهرة */
    useEffect(() => {
        let timer = 0;
        const onScroll = () => {
            window.clearTimeout(timer);
            timer = window.setTimeout(() => {
                const nodes = Array.from(document.querySelectorAll('.nour-vs')) as HTMLElement[];
                let best = 1;
                let bestGap = Number.POSITIVE_INFINITY;
                nodes.forEach((node, index) => {
                    const rect = node.getBoundingClientRect();
                    if (rect.bottom < 90 || rect.top > window.innerHeight) return;
                    const gap = Math.abs(rect.top - 140);
                    if (gap < bestGap) {
                        bestGap = gap;
                        best = index + 1;
                    }
                });
                saveLast(surah.n, best);
            }, 600);
        };
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => {
            window.removeEventListener('scroll', onScroll);
            window.clearTimeout(timer);
        };
    }, [surah.n]);

    useEffect(() => {
        if (!audio.playing) return;
        const line = document.getElementById(`a${audio.index + 1}`);
        if (line) line.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }, [audio.index, audio.playing]);

    /* التفسير بيتحمّل أول ما تفتح آية */
    useEffect(() => {
        if (!openAyah || tafsir) return;
        let alive = true;
        loadTafsir(surah.n)
            .then((map) => {
                if (alive) setTafsir(map);
            })
            .catch(() => {
                if (alive) setTafsirError(true);
            });
        return () => {
            alive = false;
        };
    }, [openAyah, tafsir, surah.n]);

    useEffect(() => {
        if (!openAyah) return;
        const onKey = (event: KeyboardEvent) => {
            if (event.key === 'Escape') setOpenAyah(0);
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [openAyah]);

    const shareAyah = async (index: number) => {
        const text = `﴿${surah.v[index]}﴾\nسورة ${surah.name} · آية ${ar(index + 1)}`;
        const result = await shareText(text, `${APP_URL}/#/quran/${surah.n}`);
        setShared(result === 'copied' ? 'اتنسخ، الصقه في أي مكان' : result === 'failed' ? 'معرفناش نشارك' : '');
        if (result !== 'failed') window.setTimeout(() => setShared(''), 2500);
    };

    /* مشاركة الآية كصورة جاهزة للواتس */
    const shareAyahAsImage = (index: number) => {
        setSheetNote('بنجهّز الصورة…');
        void shareAyahImage({
            text: surah.v[index],
            surahName: surah.name,
            ayah: index + 1,
            bismillah: Boolean(surah.bismillah) && index === 0,
        }).then((result) => {
            setSheetNote(
                result === 'saved'
                    ? 'الصورة اتحمّلت على جهازك'
                    : result === 'failed'
                    ? 'معرفناش نعمل الصورة، جرّب تاني'
                    : 'الصورة جاهزة، اختار واتس وابعتها'
            );
            if (result !== 'failed') window.setTimeout(() => setSheetNote(''), 4000);
        });
    };

    const shareSurah = async () => {
        const result = await shareText(`سورة ${surah.name} — من تطبيق أمنة`, `${APP_URL}/#/quran/${surah.n}`);
        setShared(result === 'copied' ? 'اتنسخ، الصقه في أي مكان' : result === 'failed' ? 'معرفناش نشارك' : '');
        if (result !== 'failed') window.setTimeout(() => setShared(''), 2500);
    };

    const ayahText = openAyah ? surah.v[openAyah - 1] : '';
    const ayahTafsir = tafsir && openAyah ? tafsir[openAyah] : undefined;

    return (
        <>
            <BackLink to="/quran">المصحف</BackLink>
            <div className="nour-surah-head">
                <h2 className="nour-surah-title">سورة {surah.name}</h2>
                <p className="nour-surah-meta">
                    {surah.place} · {ar(surah.count)} آية
                </p>
            </div>

            <div className="nour-actions nour-surah-tools">
                <button type="button" className="nour-share" onClick={shareSurah}>
                    مشاركة السورة
                </button>
                <span className="nour-share" aria-live="polite">
                    {shared}
                </span>
            </div>

            <Player
                playing={audio.playing}
                busy={audio.busy}
                index={audio.index}
                len={audio.len}
                reciter={reciter}
                problem={audio.problem}
                diag={audio.diag}
                needsNet={!surahFullyInline(surah.n)}
                voiceNote={reciter.id !== 'alafasy'}
                onToggle={audio.toggle}
                onReciter={choose}
            />

            {surah.bismillah ? <p className="nour-basmala">{basmala}</p> : null}

            <p className="nour-mushaf">
                {surah.v.map((text, index) => (
                    <span
                        key={index}
                        id={`a${index + 1}`}
                        className={`nour-vs${audio.playing && audio.index === index ? ' is-playing' : ''}`}
                        onClick={() => audio.playFrom(index)}
                        title="اضغط تسمع من الآية دي"
                    >
                        {text}
                        <button
                            type="button"
                            className="nour-ayah"
                            aria-label={`خيارات الآية ${ar(index + 1)}: التفسير والمشاركة`}
                            onClick={(event) => {
                                event.stopPropagation();
                                setOpenAyah(index + 1);
                            }}
                        >
                            {ar(index + 1)}
                        </button>{' '}
                    </span>
                ))}
            </p>

            <nav className="nour-surah-nav" aria-label="التنقل بين السور">
                {previous ? (
                    <Link to={`/quran/${previous.n}`} className="nour-surah-link">
                        <span className="nour-surah-link-k">السابقة</span>
                        <span className="nour-surah-link-v">سورة {previous.name}</span>
                    </Link>
                ) : (
                    <span />
                )}
                {next ? (
                    <Link to={`/quran/${next.n}`} className="nour-surah-link is-next">
                        <span className="nour-surah-link-k">التالية</span>
                        <span className="nour-surah-link-v">سورة {next.name}</span>
                    </Link>
                ) : null}
            </nav>

            {openAyah ? (
                <>
                    <button type="button" className="nour-sheet-backdrop" aria-label="إغلاق" onClick={() => setOpenAyah(0)} />
                    <div className="nour-sheet" role="dialog" aria-modal="true" aria-label={`الآية ${ar(openAyah)}`}>
                        <div className="nour-sheet-grip" />
                        <p className="nour-sheet-k">
                            سورة {surah.name} · آية {ar(openAyah)}
                        </p>
                        <p className="nour-sheet-ayah">{ayahText}</p>
                        <div className="nour-actions">
                            <button
                                type="button"
                                className="nour-btn"
                                onClick={() => {
                                    audio.playFrom(openAyah - 1);
                                    setOpenAyah(0);
                                }}
                            >
                                سماع من هنا
                            </button>
                            <button type="button" className="nour-btn" onClick={() => shareAyahAsImage(openAyah - 1)}>
                                مشاركة كصورة
                            </button>
                            <button type="button" className="nour-btn ghost" onClick={() => shareAyah(openAyah - 1)}>
                                مشاركة نص
                            </button>
                            <button
                                type="button"
                                className={`nour-btn${saved.has(`ayah:${surah.n}:${openAyah}`) ? '' : ' ghost'}`}
                                aria-pressed={saved.has(`ayah:${surah.n}:${openAyah}`)}
                                onClick={() =>
                                    saved.toggle({
                                        id: `ayah:${surah.n}:${openAyah}`,
                                        kind: 'ayah',
                                        label: `سورة ${surah.name} · آية ${ar(openAyah)}`,
                                        text: ayahText,
                                        n: surah.n,
                                        ayah: openAyah,
                                    })
                                }
                            >
                                {saved.has(`ayah:${surah.n}:${openAyah}`) ? 'محفوظ ✓' : 'حفظ'}
                            </button>
                        </div>

                        {sheetNote ? (
                            <p className="nour-sheet-src" aria-live="polite">
                                {sheetNote}
                            </p>
                        ) : null}

                        <p className="nour-sheet-k" style={{ marginTop: 18 }}>
                            التفسير
                        </p>
                        {tafsirError ? (
                            <p className="nour-sheet-body">التفسير مش متاح من غير نت. افتح النت مرة واحدة وهيتحفظ.</p>
                        ) : !tafsir ? (
                            <p className="nour-sheet-body">بنجيب التفسير…</p>
                        ) : (
                            <>
                                <p className="nour-sheet-body">{ayahTafsir ? ayahTafsir.text : 'مفيش تفسير للآية دي.'}</p>
                                {ayahTafsir && ayahTafsir.footnotes ? (
                                    <p className="nour-sheet-src">{ayahTafsir.footnotes}</p>
                                ) : null}
                            </>
                        )}
                        <p className="nour-sheet-src">التفسير الميسر — مجمع الملك فهد لطباعة المصحف الشريف، إصدار V1.0.0، عن طريق QuranEnc.com</p>
                    </div>
                </>
            ) : null}
        </>
    );
}
