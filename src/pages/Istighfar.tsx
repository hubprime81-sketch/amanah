import React, { useEffect } from 'react';
import { Link } from '../platform';
import { ar, dhikr } from '../lib';
import { takeJump, useSaved, useTasbih } from '../store';
import { Counter } from '../components/Counter';
import { DhikrAudio } from '../components/DhikrAudio';

export function Istighfar() {
    const { state, tap, select, resetCount } = useTasbih();
    const saved = useSaved();
    const main = dhikr.istighfar[0];
    const count = state.counts[4] ?? 0;
    const today = state.day[4] ?? 0;

    useEffect(() => {
        if (state.preset !== 4) select(4);
    }, []);

    /* جاي من المحفوظات: اقف على الصيغة المحفوظة */
    useEffect(() => {
        const jump = takeJump();
        if (!jump || jump.kind !== 'ist') return;
        const node = document.getElementById(`ist-${jump.idx}`);
        if (!node) return;
        node.classList.add('is-jump');
        window.setTimeout(() => node.scrollIntoView({ block: 'center' }), 380);
        window.setTimeout(() => node.classList.remove('is-jump'), 2600);
    }, []);

    return (
        <>
            <h2 className="nour-h2">الاستغفار</h2>
            <p className="nour-sub">عدّاد الاستغفار وصيغه الثابتة</p>

            <section className="nour-card">
                <p className="nour-dhikr-line">{main.text}</p>
                <Counter value={count} target={main.target} onTap={() => tap(main.target)} />
                <div className="nour-count-meta">
                    <span>النهاردة {today ? ar(today) : '—'}</span>
                    <span>الإجمالي {state.all ? ar(state.all) : '—'}</span>
                </div>
                <div className="nour-actions">
                    <button
                        type="button"
                        className={`nour-btn${saved.has('ist:0') ? '' : ' ghost'}`}
                        aria-pressed={saved.has('ist:0')}
                        onClick={() =>
                            saved.toggle({ id: 'ist:0', kind: 'istighfar', label: main.label, text: main.text, i: 0 })
                        }
                    >
                        {saved.has('ist:0') ? 'محفوظ ✓' : 'حفظ'}
                    </button>
                    <DhikrAudio id="ist-1" />
                    <button type="button" className="nour-btn ghost" onClick={resetCount}>تصفير العدّاد</button>
                </div>
            </section>

            <h3 className="nour-h3">صيغ الاستغفار</h3>
            <div className="nour-dhikr-list">
                {dhikr.istighfar.slice(1).map((item, index) => (
                    <div key={item.label} id={`ist-${index + 1}`} className="nour-dhikr is-static">
                        <span className="nour-dhikr-text">{item.text}</span>
                        <span className="nour-dhikr-foot">
                            <span className="nour-pill">{item.label}</span>
                            <span className="nour-dhikr-side">
                                <button
                                    type="button"
                                    className={`nour-save${saved.has(`ist:${index + 1}`) ? ' is-on' : ''}`}
                                    aria-pressed={saved.has(`ist:${index + 1}`)}
                                    onClick={() =>
                                        saved.toggle({
                                            id: `ist:${index + 1}`,
                                            kind: 'istighfar',
                                            label: item.label,
                                            text: item.text,
                                            i: index + 1,
                                        })
                                    }
                                >
                                    {saved.has(`ist:${index + 1}`) ? 'محفوظ ✓' : 'حفظ'}
                                </button>
                                <DhikrAudio id="ist-2" />
                            </span>
                        </span>
                    </div>
                ))}
            </div>

            <div className="nour-actions">
                <Link to="/adhkar/c129" className="nour-btn ghost">فضل الاستغفار والتوبة</Link>
                <Link to="/adhkar/c27" className="nour-btn ghost">أذكار الصباح والمساء</Link>
            </div>
        </>
    );
}
