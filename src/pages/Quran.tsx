import React, { useState } from 'react';
import { Link } from '../platform';
import { ar, normalize, searchVerses, surahs, totalVerses } from '../lib';
import { PageHeader } from '../components/PageHeader';
import { useSaved } from '../store';

export function Quran() {
    const [query, setQuery] = useState('');
    const needle = normalize(query);
    const trimmed = query.trim();
    const surahMatches = needle
        ? surahs.filter((surah) => normalize(surah.name).includes(needle) || String(surah.n) === trimmed || ar(surah.n) === trimmed)
        : surahs;
    const verses = needle.length >= 3 ? searchVerses(needle, 30) : [];
    const { count } = useSaved();

    return (
        <>
            <PageHeader image="header-mushaf.png" title="المصحف" />
            <div className="nour-list nour-saved-entry">
                <Link to="/saved" className="nour-row">
                    <span className="nour-row-n">★</span>
                    <span className="nour-row-t">
                        <span className="nour-row-name">المحفوظات</span>
                        <span className="nour-row-meta">
                            {count ? `${ar(count)} حاجة محفوظة` : 'الآيات والأذكار اللي حفظتها'}
                        </span>
                    </span>
                    <span className="nour-row-arrow">←</span>
                </Link>
            </div>
            <input
                className="nour-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="دوّر على سورة بالاسم أو رقمها، أو على كلمة في الآيات"
                aria-label="بحث في المصحف"
                dir="rtl"
            />

            <p className="nour-sub">
                {needle
                    ? `${ar(surahMatches.length)} سورة · ${ar(verses.length)} آية`
                    : `${ar(surahs.length)} سورة · ${ar(totalVerses)} آية`}
            </p>

            <div className="nour-list">
                {surahMatches.map((surah) => (
                    <Link key={surah.n} to={`/quran/${surah.n}`} className="nour-row">
                        <span className="nour-row-n">{ar(surah.n)}</span>
                        <span className="nour-row-t">
                            <span className="nour-row-name">سورة {surah.name}</span>
                            <span className="nour-row-meta">{surah.place} · {ar(surah.count)} آية</span>
                        </span>
                        <span className="nour-row-arrow">←</span>
                    </Link>
                ))}
                {needle && !surahMatches.length && !verses.length ? (
                    <p className="nour-empty">مفيش سورة ولا آية بالكلمة دي. جرّب كلمة تانية أو الاسم من غير «سورة».</p>
                ) : null}
            </div>

            {needle.length >= 3 && verses.length ? (
                (
                    <>
                        <h3 className="nour-h3">في الآيات</h3>
                        <div className="nour-hits">
                            {verses.map((hit) => (
                                <Link key={`${hit.surah.n}-${hit.ayah}`} to={`/quran/${hit.surah.n}`} className="nour-hit">
                                    <span className="nour-hit-meta">سورة {hit.surah.name} · آية {ar(hit.ayah)}</span>
                                    <span className="nour-hit-text">{hit.text}</span>
                                </Link>
                            ))}
                        </div>
                    </>
                )
            ) : null}
        </>
    );
}
