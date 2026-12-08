import React, { useEffect, useMemo, useState } from 'react';
import { BackLink } from '../components/Counter';
import { ar, normalize } from '../lib';
import { Collection, COLLECTIONS, collectionTitle, Hadith as HadithRow, HadithCollection, loadHadiths } from '../hadithApi';
import { takeJump, useSaved } from '../store';

const CHUNK = 30;
const SEARCH_LIMIT = 60;

export function Hadith({ c }: { c?: string }) {
    const known = COLLECTIONS.some((item) => item.id === c);
    if (c && !known) {
        return (
            <>
                <p className="nour-empty">مفيش كتاب بالاسم ده.</p>
                <BackLink to="/hadith">ارجع للأحاديث</BackLink>
            </>
        );
    }
    return c ? <HadithList c={c as HadithCollection} /> : <HadithIndex />;
}

function HadithIndex() {
    return (
        <>
            <BackLink to="/">الرئيسية</BackLink>
            <h2 className="nour-h2">الأحاديث</h2>
            <p className="nour-sub">القدسية، وصحيح البخاري، وصحيح مسلم</p>

            <div className="nour-list">
                {COLLECTIONS.map((item) => (
                    <a key={item.id} href={`#/hadith/${item.id}`} className="nour-row">
                        <span className="nour-row-t">{item.title}</span>
                        <span className="nour-row-meta">{item.meta}</span>
                    </a>
                ))}
            </div>

            <p className="nour-note">
                كل كتاب بيتحمّل أول مرة بس، وبعد كده بيفضل على الموبايل ويشتغل من غير نت. البخاري ومسلم حجمهم أكبر،
                فاستنى ثانية أول ما تفتحهم.
            </p>
        </>
    );
}

function HadithList({ c }: { c: HadithCollection }) {
    const [data, setData] = useState<Collection | null>(null);
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(true);
    const [query, setQuery] = useState('');
    const [shown, setShown] = useState(CHUNK);
    const [target, setTarget] = useState('');
    const [openRows, setOpenRows] = useState<Record<number, boolean>>({});
    const saved = useSaved();

    useEffect(() => {
        let alive = true;
        setBusy(true);
        setError('');
        setData(null);
        loadHadiths(c)
            .then((collection) => {
                if (alive) setData(collection);
            })
            .catch(() => {
                if (alive) setError('معرفناش نحمّل الكتاب. اتأكد من النت وجرّب تاني.');
            })
            .finally(() => {
                if (alive) setBusy(false);
            });
        return () => {
            alive = false;
        };
    }, [c]);

    const jump = takeJump();
    useEffect(() => {
        if (!data || !jump || jump.kind !== 'hadith' || jump.c !== c) return;
        const index = data.list.findIndex((row) => row.n === jump.n);
        if (index >= 0) {
            setShown(Math.ceil((index + 1) / CHUNK) * CHUNK);
            setQuery('');
            window.setTimeout(() => {
                const node = document.getElementById(`hd-${jump.n}`);
                if (node) node.scrollIntoView({ block: 'center' });
            }, 120);
        }
    }, [data, c]);

    const found = useMemo(() => {
        if (!data) return [];
        const q = normalize(query.trim());
        if (q.length < 3) return data.list;
        return data.list.filter((row) => normalize(row.text).includes(q));
    }, [data, query]);

    const searchMode = normalize(query.trim()).length >= 3;
    const visible = searchMode ? found.slice(0, SEARCH_LIMIT) : found.slice(0, shown);

    const gotoNumber = () => {
        if (!data) return;
        const wanted = Number(target.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))));
        if (!Number.isFinite(wanted)) return;
        const index = data.list.findIndex((row) => row.n === wanted);
        if (index < 0) {
            setError(`مفيش حديث برقم ${ar(wanted)} في ${collectionTitle(c)}.`);
            return;
        }
        setError('');
        setQuery('');
        setShown(Math.ceil((index + 1) / CHUNK) * CHUNK);
        window.setTimeout(() => {
            const node = document.getElementById(`hd-${wanted}`);
            if (node) node.scrollIntoView({ block: 'center' });
        }, 120);
    };

    const gotoChapter = (chapterId: number, last: number) => {
        if (!data) return;
        const index = data.list.findIndex((row) => row.n === last);
        setQuery('');
        setShown(Math.max(CHUNK, index + 1));
        window.setTimeout(() => {
            const node = document.getElementById(`ch-${chapterId}`);
            if (node) node.scrollIntoView({ block: 'start' });
        }, 120);
    };

    const chapterTitle = (chapterId: number) => data?.chapters.find((chapter) => chapter.id === chapterId)?.title || '';

    return (
        <>
            <BackLink to="/hadith">الأحاديث</BackLink>
            <h2 className="nour-h2">{collectionTitle(c)}</h2>
            <p className="nour-sub">
                {data
                    ? `${ar(data.list.length)} حديث${data.chapters.length ? ` · ${ar(data.chapters.length)} كتاب` : ''}`
                    : busy
                      ? 'بنحمّل الكتاب…'
                      : 'مش محمّل'}
            </p>

            {busy ? <p className="nour-note">بنجيب الكتاب أول مرة. لو النت بطيء خد وقتك.</p> : null}
            {error ? <p className="nour-note">{error}</p> : null}

            {data ? (
                <>
                    <input
                        className="nour-search"
                        type="search"
                        value={query}
                        onChange={(event) => {
                            setQuery(event.target.value);
                            setShown(CHUNK);
                        }}
                        placeholder="دوّر في نص الحديث"
                        aria-label="دوّر في نص الحديث"
                    />
                    <div className="nour-tf-tools">
                        <input
                            className="nour-search nour-hd-jump"
                            type="search"
                            value={target}
                            onChange={(event) => setTarget(event.target.value)}
                            placeholder="رقم الحديث"
                            aria-label="رقم الحديث"
                            inputMode="numeric"
                        />
                        <button type="button" className="nour-btn ghost" onClick={gotoNumber}>
                            روح للرقم
                        </button>
                    </div>

                    {data.chapters.length ? (
                        <details className="nour-hd-books">
                            <summary>فهرس الكتب ({ar(data.chapters.length)})</summary>
                            <div className="nour-hd-books-list">
                                {data.chapters.map((chapter) => (
                                    <button
                                        key={chapter.id}
                                        type="button"
                                        className="nour-hd-bookrow"
                                        onClick={() => gotoChapter(chapter.id, chapter.to)}
                                    >
                                        <span>{chapter.title}</span>
                                        <span className="nour-hd-bookrow-n">{ar(chapter.from)}</span>
                                    </button>
                                ))}
                            </div>
                        </details>
                    ) : null}

                    {searchMode ? (
                        <p className="nour-note">
                            {found.length ? `${ar(found.length)} نتيجة` : 'مفيش نتيجة للكلمة دي في الكتاب ده.'}
                        </p>
                    ) : null}
                </>
            ) : null}

            {visible.map((row, index) => {
                const id = `hadith:${c}:${row.n}`;
                const savedThis = saved.has(id);
                const previous = index > 0 ? visible[index - 1] : null;
                const showChapter = !searchMode && row.ch && (!previous || previous.ch !== row.ch);
                const expanded = Boolean(openRows[row.n]);
                return (
                    <React.Fragment key={row.n}>
                        {showChapter ? (
                            <h3 className="nour-hd-chapter" id={`ch-${row.ch}`}>
                                {chapterTitle(row.ch)}
                            </h3>
                        ) : null}
                        <section className={`nour-hd${expanded ? ' is-open' : ''}`} id={`hd-${row.n}`}>
                            <button
                                type="button"
                                className="nour-hd-open"
                                onClick={() =>
                                    setOpenRows((current) => ({ ...current, [row.n]: !current[row.n] }))
                                }
                                aria-expanded={expanded}
                            >
                                <span className="nour-tf-top">
                                    <span className="nour-tf-num">{ar(row.n)}</span>
                                    {searchMode ? <span className="nour-hd-ch">{chapterTitle(row.ch)}</span> : null}
                                    <span className="nour-tf-cta">
                                        {expanded ? 'اقفل' : 'اقرأ الحديث'}
                                        <span className="nour-tf-chev" aria-hidden="true">
                                            {expanded ? '▴' : '▾'}
                                        </span>
                                    </span>
                                </span>
                                <span className={`nour-hd-text${expanded ? '' : ' is-clamped'}`}>{row.text}</span>
                            </button>
                            <div className="nour-tf-tools">
                                <button
                                    type="button"
                                    className={`nour-save${savedThis ? ' is-on' : ''}`}
                                    onClick={() =>
                                        saved.toggle({
                                            id,
                                            kind: 'hadith',
                                            label: `${collectionTitle(c)} · حديث ${ar(row.n)}`,
                                            text: row.text,
                                            n: row.n,
                                            cat: c,
                                        })
                                    }
                                >
                                    {savedThis ? 'محفوظ ✓' : 'حفظ'}
                                </button>
                            </div>
                        </section>
                    </React.Fragment>
                );
            })}

            {data && !searchMode && shown < data.list.length ? (
                <div className="nour-actions">
                    <button type="button" className="nour-btn" onClick={() => setShown(shown + CHUNK)}>
                        المزيد
                    </button>
                </div>
            ) : null}

            {data && data.chapters.length ? (
                <p className="nour-note">
                    أسماء الكتب من نفس مصدر النص العربي، والترقيم متسلسل على الكتاب كله وممكن يختلف عن ترقيم الطبعة اللي
                    معاك، فلو الرقم مش مظبوط دوّر بالكلمة.
                </p>
            ) : null}
        </>
    );
}
