import React, { useEffect, useMemo, useState } from 'react';
import { Link } from '../platform';
import { ar, normalize, surahByNumber, surahs, Surah as SurahType } from '../lib';
import { BackLink } from '../components/Counter';
import { editionTitle, EDITIONS, loadEdition, TafsirEdition } from '../tafsirApi';
import { useSaved } from '../store';
import { AyahListen } from '../components/AyahListen';

const CHUNK = 20;
const BASE = ((import.meta as any).env && (import.meta as any).env.BASE_URL) || '/';

export function Tafsir({ n }: { n?: number }) {
    const surah = n ? surahByNumber(n) : undefined;
    if (n && !surah) {
        return (
            <>
                <p className="nour-empty">مفيش سورة بالرقم ده.</p>
                <BackLink to="/tafsir">ارجع لفهرس التفسير</BackLink>
            </>
        );
    }
    return surah ? <TafsirSurah surah={surah} /> : <TafsirIndex />;
}

function TafsirIndex() {
    const [query, setQuery] = useState('');
    const list = useMemo(() => {
        const q = normalize(query.trim());
        if (!q) return surahs;
        return surahs.filter((s) => normalize(s.name).includes(q) || String(s.n) === q);
    }, [query]);

    return (
        <>
            <BackLink to="/quran">المصحف</BackLink>
            <h2 className="nour-h2">التفسير</h2>
            <p className="nour-sub">الطبري وابن كثير لكل آية، وشرح بالعامية المصرية لما تحتاجه</p>

            <input
                className="nour-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="دوّر على سورة"
                aria-label="دوّر على سورة"
            />

            <div className="nour-list">
                {list.map((s) => (
                    <Link key={s.n} to={`/tafsir/${s.n}`} className="nour-row">
                        <span className="nour-row-n">{ar(s.n)}</span>
                        <span className="nour-row-t">{s.name}</span>
                        <span className="nour-row-meta">{ar(s.count)} آية</span>
                    </Link>
                ))}
            </div>
        </>
    );
}

type Explain = { loading?: boolean; text?: string; error?: string };

function TafsirSurah({ surah }: { surah: SurahType }) {
    const [edition, setEdition] = useState<TafsirEdition>('tabari');
    const [ayat, setAyat] = useState<string[] | null>(null);
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);
    const [attempt, setAttempt] = useState(0);
    const [shown, setShown] = useState(CHUNK);
    const [open, setOpen] = useState(0);
    const [explains, setExplains] = useState<Record<number, Explain>>({});
    const saved = useSaved();

    useEffect(() => {
        let alive = true;
        setBusy(true);
        setError('');
        setAyat(null);
        loadEdition(edition, surah.n)
            .then((result) => {
                if (alive) setAyat(result.ayat);
            })
            .catch(() => {
                if (alive) setError('معرفناش نجيب التفسير دلوقتي. اتأكد من النت وجرّب تاني.');
            })
            .finally(() => {
                if (alive) setBusy(false);
            });
        return () => {
            alive = false;
        };
    }, [edition, surah.n, attempt]);

    const explain = async (ayah: number) => {
        if (!ayat) return;
        setExplains((current) => ({ ...current, [ayah]: { loading: true } }));
        try {
            const response = await fetch(`${BASE}api/explain`, {
                method: 'POST',
                headers: { 'content-type': 'application/json' },
                body: JSON.stringify({
                    ayah: surah.v[ayah - 1] || '',
                    tafsir: (ayat[ayah] || '').slice(0, 3500),
                    edition: editionTitle(edition),
                }),
            });
            const body = await response.json().catch(() => ({}));
            if (!response.ok || !body.text) {
                const quota = body && body.error === 'quota';
                throw new Error(
                    quota
                        ? 'رصيد الشرح المجاني خلص النهاردة. هيرجع بكرة، والتفسير نفسه شغال عادي.'
                        : 'الشرح مش شغال دلوقتي. جرّب تاني بعد شوية.'
                );
            }
            setExplains((current) => ({ ...current, [ayah]: { text: String(body.text) } }));
        } catch (problem) {
            setExplains((current) => ({
                ...current,
                [ayah]: { error: String((problem as any)?.message || 'الشرح مش شغال دلوقتي.') },
            }));
        }
    };

    const ayahSaveId = (ayah: number) => `tafsir:${surah.n}:${ayah}`;
    const visible = Math.min(shown, surah.count);

    return (
        <>
            <BackLink to="/tafsir">فهرس التفسير</BackLink>
            <h2 className="nour-h2">تفسير {surah.name}</h2>
            <p className="nour-sub">{ar(surah.count)} آية · الطبري وابن كثير</p>

            <div className="nour-chips">
                {EDITIONS.map((item) => (
                    <button
                        key={item.id}
                        type="button"
                        className={`nour-chip${edition === item.id ? ' is-on' : ''}`}
                        onClick={() => setEdition(item.id)}
                    >
                        تفسير {item.title}
                    </button>
                ))}
            </div>

            <p className="nour-note">دوس على الآية نفسها عشان يفتحلك تفسيرها.</p>

            {Array.from({ length: visible }, (_, index) => index + 1).map((ayah) => {
                const isOpen = open === ayah;
                const body = ayat ? ayat[ayah] || '' : '';
                const eg = explains[ayah];
                const savedThis = saved.has(ayahSaveId(ayah));
                return (
                    <section key={ayah} className={`nour-tf-ayah${isOpen ? ' is-open' : ''}`}>
                        <button
                            type="button"
                            className="nour-tf-open"
                            onClick={() => setOpen(isOpen ? 0 : ayah)}
                            aria-expanded={isOpen}
                        >
                            <span className="nour-tf-top">
                                <span className="nour-tf-num">{ar(ayah)}</span>
                                <span className="nour-tf-cta">
                                    {isOpen ? 'اقفل التفسير' : `اعرض تفسير ${editionTitle(edition)}`}
                                    <span className="nour-tf-chev" aria-hidden="true">
                                        {isOpen ? '▴' : '▾'}
                                    </span>
                                </span>
                            </span>
                            <span className="nour-tf-ayah-text">{surah.v[ayah - 1]}</span>
                        </button>

                        <div className="nour-tf-tools">
                            <AyahListen surah={surah.n} ayah={ayah} />
                            <button
                                type="button"
                                className={`nour-save${savedThis ? ' is-on' : ''}`}
                                onClick={() =>
                                    saved.toggle({
                                        id: ayahSaveId(ayah),
                                        kind: 'tafsir',
                                        label: `${surah.name} · آية ${ar(ayah)}`,
                                        text: body || surah.v[ayah - 1] || '',
                                        n: surah.n,
                                        ayah,
                                    })
                                }
                            >
                                {savedThis ? 'محفوظ ✓' : 'حفظ'}
                            </button>
                        </div>

                        {isOpen ? (
                            <div className="nour-tf-body">
                                {busy ? (
                                    <p className="nour-note">بنجيب تفسير {editionTitle(edition)}…</p>
                                ) : error ? (
                                    <>
                                        <p className="nour-note">{error}</p>
                                        <button type="button" className="nour-btn ghost" onClick={() => setAttempt(attempt + 1)}>
                                            جرّب تاني
                                        </button>
                                    </>
                                ) : body ? (
                                    <>
                                        <p className="nour-tf-text">{body}</p>
                                        <div className="nour-tf-tools">
                                            <button
                                                type="button"
                                                className="nour-btn ghost"
                                                disabled={Boolean(eg?.loading)}
                                                onClick={() => explain(ayah)}
                                            >
                                                {eg?.loading ? 'بنكتب الشرح…' : 'شرح بالعامية'}
                                            </button>
                                        </div>
                                        {eg?.text ? <p className="nour-eg">{eg.text}</p> : null}
                                        {eg?.error ? <p className="nour-note">{eg.error}</p> : null}
                                    </>
                                ) : (
                                    <p className="nour-note">مفيش تفسير للآية دي في الطبعة دي.</p>
                                )}
                            </div>
                        ) : null}
                    </section>
                );
            })}

            {shown < surah.count ? (
                <div className="nour-actions">
                    <button type="button" className="nour-btn" onClick={() => setShown(shown + CHUNK)}>
                        المزيد من الآيات
                    </button>
                </div>
            ) : null}
        </>
    );
}
