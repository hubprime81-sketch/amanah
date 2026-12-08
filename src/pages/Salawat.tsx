import React, { useEffect } from 'react';
import { ar, dhikr } from '../lib';
import { takeJump, useSaved, useTasbih } from '../store';
import { BackLink, Counter } from '../components/Counter';

const PRESET = 5;

export function Salawat() {
    const { state, tap, select, resetCount } = useTasbih();
    const saved = useSaved();
    const main = dhikr.salawat[0];
    const count = state.counts[PRESET] ?? 0;
    const today = state.day[PRESET] ?? 0;

    useEffect(() => {
        if (state.preset !== PRESET) select(PRESET);
    }, []);

    /* جاي من المحفوظات */
    useEffect(() => {
        const jump = takeJump();
        if (!jump || jump.kind !== 'salawat') return;
        const node = document.getElementById('salawat-card');
        if (!node) return;
        node.classList.add('is-jump');
        window.setTimeout(() => node.scrollIntoView({ block: 'center' }), 380);
        window.setTimeout(() => node.classList.remove('is-jump'), 2600);
    }, []);

    return (
        <>
            <BackLink to="/">الرئيسية</BackLink>
            <h2 className="nour-h2">الصلاة على النبي</h2>
            <p className="nour-sub">عدّاد بيتصفّر كل يوم لوحده، والإجمالي بيفضل</p>

            <section className="nour-card" id="salawat-card">
                <p className="nour-dhikr-line">{main.text}</p>
                <Counter
                    value={count}
                    target={main.target}
                    onTap={() => {
                        tap(main.target);
                        try {
                            navigator.vibrate?.(10);
                        } catch {
                            /* vibration is a nicety */
                        }
                    }}
                />
                <div className="nour-count-meta">
                    <span>النهاردة {today ? ar(today) : '—'}</span>
                    <span>الإجمالي {state.all ? ar(state.all) : '—'}</span>
                </div>
                <div className="nour-actions">
                    <button
                        type="button"
                        className={`nour-btn${saved.has('salawat:0') ? '' : ' ghost'}`}
                        aria-pressed={saved.has('salawat:0')}
                        onClick={() =>
                            saved.toggle({
                                id: 'salawat:0',
                                kind: 'salawat',
                                label: 'الصلاة على النبي',
                                text: main.text,
                                i: 0,
                            })
                        }
                    >
                        {saved.has('salawat:0') ? 'محفوظ ✓' : 'حفظ'}
                    </button>
                    <button type="button" className="nour-btn ghost" onClick={resetCount}>
                        تصفير العدّاد
                    </button>
                </div>
            </section>

            <p className="nour-note">
                «من صلّى عليّ صلاةً صلّى الله عليه بها عشرًا» — رواه مسلم. عدّ النهاردة بيبدأ من جديد مع كل يوم،
                والإجمالي بيفضل زي ما هو.
            </p>
        </>
    );
}
