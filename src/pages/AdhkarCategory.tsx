import React from 'react';
import { ar, categoryById } from '../lib';
import { takeJump, useAdhkarCounts, useSaved } from '../store';
import { BackLink } from '../components/Counter';
import { DhikrAudio } from '../components/DhikrAudio';
import { hasDhikrAudio } from '../dhikrAudio';
import { shareText } from '../prefs';

const APP_URL = 'https://amna-quran.pages.dev';

export function AdhkarCategory({ id }: { id: string }) {
    const category = categoryById(id);
    const { map, tap, clear } = useAdhkarCounts();
    const saved = useSaved();

    /* جاي من المحفوظات: اقف على الذكر المحفوظ */
    React.useEffect(() => {
        const jump = takeJump();
        if (!jump || jump.kind !== 'dhikr' || jump.cat !== id) return;
        const node = document.getElementById(`d${jump.i}`);
        if (!node) return;
        node.classList.add('is-jump');
        window.setTimeout(() => node.scrollIntoView({ block: 'center' }), 380);
        window.setTimeout(() => node.classList.remove('is-jump'), 2600);
    }, [id]);

    if (!category) {
        return (
            <>
                <p className="nour-empty">مفيش باب بالاسم ده.</p>
                <BackLink to="/adhkar">ارجع لكل الأذكار</BackLink>
            </>
        );
    }

    const done = category.items.filter((item) => (map[String(item.i)] ?? 0) >= item.r).length;

    return (
        <>
            <BackLink to="/adhkar">كل الأذكار</BackLink>
            <h2 className="nour-h2">{category.title}</h2>
            <p className="nour-sub">
                {ar(category.items.length)} ذكر · خلصت {ar(done)}
            </p>

            <div className="nour-dhikr-list">
                {category.items.map((item) => {
                    const current = map[String(item.i)] ?? 0;
                    const isDone = current >= item.r;
                    return (
                        <div key={item.i} id={`d${item.i}`} className={`nour-dhikr${isDone ? ' is-done' : ''}`}>
                            <button
                                type="button"
                                className="nour-dhikr-main"
                                onClick={() => tap(item.i, item.r)}
                                aria-label={isDone ? 'تم' : 'دوس لتزيد العدد'}
                            >
                                <span className="nour-dhikr-text">{item.t}</span>
                            </button>
                            <span className="nour-dhikr-foot">
                                <span className="nour-pill">
                                    {isDone
                                        ? 'تم ✓'
                                        : current === 0
                                          ? item.r === 1
                                              ? 'مرة واحدة'
                                              : `${ar(item.r)} مرات`
                                          : `${ar(current)} من ${ar(item.r)}`}
                                </span>
                                <span className="nour-dhikr-side">
                                    {!isDone && item.r > 1 ? <span className="nour-hint">دوس على الذكر لحد ما تخلص</span> : null}
                                    <button
                                        type="button"
                                        className="nour-share"
                                        onClick={() => shareText(`${item.t}\n\nمن أذكار «${category.title}» — تطبيق أمنة`, APP_URL)}
                                        aria-label="مشاركة الذكر"
                                    >
                                        مشاركة
                                    </button>
                                    <button
                                        type="button"
                                        className={`nour-save${saved.has(`dhikr:${category.id}:${item.i}`) ? ' is-on' : ''}`}
                                        aria-pressed={saved.has(`dhikr:${category.id}:${item.i}`)}
                                        onClick={() =>
                                            saved.toggle({
                                                id: `dhikr:${category.id}:${item.i}`,
                                                kind: 'dhikr',
                                                label: category.title,
                                                text: item.t,
                                                cat: category.id,
                                                i: item.i,
                                            })
                                        }
                                    >
                                        {saved.has(`dhikr:${category.id}:${item.i}`) ? 'محفوظ ✓' : 'حفظ'}
                                    </button>
                                    <DhikrAudio id={item.i} />
                                    {hasDhikrAudio(`${item.i}b`) ? <DhikrAudio id={`${item.i}b`} /> : null}
                                </span>
                            </span>
                        </div>
                    );
                })}
            </div>

            <div className="nour-actions">
                <button type="button" className="nour-btn ghost" onClick={clear}>تصفير عدادات الباب</button>
            </div>
            <p className="nour-note">المصدر: «حصن المسلم» للشيخ سعيد بن علي بن وهف القحطاني، بالنص كما ورد فيه.</p>
        </>
    );
}
