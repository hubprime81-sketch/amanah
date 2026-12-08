import React, { useState } from 'react';
import { BackLink } from '../components/Counter';
import { AyahListen } from '../components/AyahListen';
import { ar, surahByNumber } from '../lib';
import { RUQYAH_DUAS, RUQYAH_NOTES } from '../data/ruqyah';

type AyatRef = { s: number; from: number; to: number };
type AyatGroup = { id: string; title: string; source: string; ayat: AyatRef[] };

const AYAT: AyatGroup[] = [
    {
        id: 'fatiha',
        title: 'سورة الفاتحة',
        source: 'صحيح البخاري · كتاب الطب',
        ayat: [{ s: 1, from: 1, to: 7 }],
    },
    {
        id: 'kursi',
        title: 'آية الكرسي',
        source: 'صحيح البخاري · كتاب فضائل القرآن',
        ayat: [{ s: 2, from: 255, to: 255 }],
    },
    {
        id: 'baqara',
        title: 'آخر آيتين من سورة البقرة',
        source: 'صحيح البخاري · كتاب فضائل القرآن',
        ayat: [{ s: 2, from: 285, to: 286 }],
    },
    {
        id: 'muawwidhat',
        title: 'المعوذات: الإخلاص والفلق والناس',
        source: 'صحيح البخاري · كتاب فضائل القرآن وكتاب الطب',
        ayat: [
            { s: 112, from: 1, to: 4 },
            { s: 113, from: 1, to: 5 },
            { s: 114, from: 1, to: 6 },
        ],
    },
];

type AyahRow = { key: string; surah: number; n: number; text: string };

function ayatOf(refs: AyatRef[]): AyahRow[] {
    const out: AyahRow[] = [];
    for (const ref of refs) {
        const surah = surahByNumber(ref.s);
        if (!surah) continue;
        for (let n = ref.from; n <= ref.to; n += 1) {
            const text = surah.v[n - 1];
            if (text) out.push({ key: `${ref.s}:${n}`, surah: ref.s, n, text });
        }
    }
    return out;
}

export function Ruqyah() {
    const [open, setOpen] = useState<Record<string, boolean>>({});
    const toggle = (id: string) => setOpen((current) => ({ ...current, [id]: !current[id] }));

    return (
        <>
            <BackLink to="/">الرئيسية</BackLink>
            <h2 className="nour-h2">الرقية الشرعية</h2>
            <p className="nour-sub">آيات وأدعية من القرآن والصحيحين، وكل واحدة مكتوب مصدرها</p>

            <p className="nour-note">
                مفيش هنا أي صيغة مخترعة، ولا وعد بالشفاء مش موجود في السنة. اللي مش من القرآن أو من الصحيحين مش
                موجود في الصفحة. الآيات ليها زرار سماع بصوت قارئ، والدعاء تقراه بنفسك.
            </p>

            <h3 className="nour-hd-chapter">آيات الرقية</h3>
            {AYAT.map((group, index) => {
                const isOpen = Boolean(open[group.id]);
                const ayat = ayatOf(group.ayat);
                return (
                    <section key={group.id} className={`nour-hd${isOpen ? ' is-open' : ''}`}>
                        <button
                            type="button"
                            className="nour-hd-open"
                            onClick={() => toggle(group.id)}
                            aria-expanded={isOpen}
                        >
                            <span className="nour-tf-top">
                                <span className="nour-tf-num">{ar(index + 1)}</span>
                                <span className="nour-tf-cta">
                                    {isOpen ? 'اقفل' : 'اقرأ واسمع'}
                                    <span className="nour-tf-chev" aria-hidden="true">
                                        {isOpen ? '▴' : '▾'}
                                    </span>
                                </span>
                            </span>
                            <span className="nour-ruq-title">{group.title}</span>
                            <span className="nour-ruq-src">{group.source}</span>
                            {!isOpen ? (
                                <span className="nour-hd-text is-clamped">{ayat[0] ? ayat[0].text : ''}</span>
                            ) : null}
                        </button>

                        {isOpen ? (
                            <div className="nour-ruq-body">
                                {ayat.map((ayah) => (
                                    <div key={ayah.key} className="nour-ruq-ayah">
                                        <span className="nour-tf-ayah-text">{ayah.text}</span>
                                        <div className="nour-tf-tools">
                                            <span className="nour-ruq-num">{ar(ayah.n)}</span>
                                            <AyahListen surah={ayah.surah} ayah={ayah.n} />
                                        </div>
                                    </div>
                                ))}
                                {RUQYAH_NOTES[group.id] ? (
                                    <p className="nour-ruq-note">{RUQYAH_NOTES[group.id]}</p>
                                ) : null}
                            </div>
                        ) : null}
                    </section>
                );
            })}

            <h3 className="nour-hd-chapter">أدعية الرقية</h3>
            {RUQYAH_DUAS.map((dua, index) => {
                const isOpen = Boolean(open[dua.id]);
                return (
                    <section key={dua.id} className={`nour-hd${isOpen ? ' is-open' : ''}`}>
                        <button
                            type="button"
                            className="nour-hd-open"
                            onClick={() => toggle(dua.id)}
                            aria-expanded={isOpen}
                        >
                            <span className="nour-tf-top">
                                <span className="nour-tf-num">{ar(index + 1)}</span>
                                <span className="nour-tf-cta">
                                    {isOpen ? 'اقفل' : 'اقرأ'}
                                    <span className="nour-tf-chev" aria-hidden="true">
                                        {isOpen ? '▴' : '▾'}
                                    </span>
                                </span>
                            </span>
                            <span className="nour-ruq-title">{dua.title}</span>
                            <span className="nour-ruq-src">{dua.source}</span>
                            {!isOpen ? <span className="nour-hd-text is-clamped">{dua.lines[0]}</span> : null}
                        </button>

                        {isOpen ? (
                            <div className="nour-ruq-body">
                                {dua.lines.map((line) => (
                                    <p key={line} className="nour-hd-text">
                                        {line}
                                    </p>
                                ))}
                                <p className="nour-ruq-note">{dua.note}</p>
                            </div>
                        ) : null}
                    </section>
                );
            })}

            <h3 className="nour-hd-chapter">إزاي ترقي</h3>
            <section className="nour-panel">
                <div className="nour-ruq-steps">
                    <p className="nour-ruq-step">
                        <b>١.</b> انفث في كفيك، واقرأ الإخلاص والفلق والناس، وامسح بيهم على وشك وجسمك. النبي ﷺ كان
                        يعملها كل ليلة، ولما مرض كان يأمر عائشة تعملها له.
                    </p>
                    <p className="nour-ruq-step">
                        <b>٢.</b> لو عندك وجع في مكان معين، حط إيدك عليه، وقل «باسم الله» ثلاث مرات، وبعدها «أعوذ
                        بالله وقدرته من شر ما أجد وأحاذر» سبع مرات.
                    </p>
                    <p className="nour-ruq-step">
                        <b>٣.</b> مش لازم حد يرقي لك. تقدر ترقي نفسك، وتقدر ترقي غيرك بالآيات والأدعية اللي فوق.
                    </p>
                </div>
            </section>

            <p className="nour-note">
                المصادر مكتوبة باسم الكتاب زي ما بيذكرها أهل العلم، من غير أرقام، لأن ترقيم نسخ البخاري ومسلم
                بيختلف من طبعة لطبعة.
            </p>
        </>
    );
}
