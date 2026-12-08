import React, { useState } from 'react';
import { ar, dhikr } from '../lib';
import { useTasbih } from '../store';
import { Counter } from '../components/Counter';
import { DhikrAudio } from '../components/DhikrAudio';

const TARGETS = [33, 100, 1000];

export function Tasbih() {
    const { state, tap, select, resetCount, resetAll } = useTasbih();
    const presets = dhikr.tasbih;
    const preset = presets[state.preset] ?? presets[0];
    const [target, setTarget] = useState(preset.target);
    const [confirming, setConfirming] = useState(false);

    const choose = (index: number) => {
        select(index);
        setTarget(presets[index].target);
        setConfirming(false);
    };

    const count = state.counts[state.preset] ?? 0;
    const today = state.day.reduce((sum, value) => sum + value, 0);

    const bump = () => {
        tap(target);
        try {
            navigator.vibrate?.(10);
        } catch {
            /* vibration is a nicety */
        }
    };

    return (
        <>
            <h2 className="nour-h2">السبحة</h2>
            <p className="nour-sub">دوس على الدايرة لكل تسبيحة. العدّاد بيتحفظ لوحده.</p>

            <div className="nour-chips nour-chips-wrap">
                {presets.map((item, index) => (
                    <button
                        key={item.label}
                        type="button"
                        className={`nour-chip${index === state.preset ? ' is-on' : ''}`}
                        onClick={() => choose(index)}
                    >
                        {item.label}
                    </button>
                ))}
            </div>

            <div className="nour-tasbih-listen">
                <DhikrAudio id={`tasbih-${state.preset + 1}`} />
            </div>

            <Counter value={count} target={target} onTap={bump} />

            <div className="nour-targets">
                {TARGETS.map((value) => (
                    <button
                        key={value}
                        type="button"
                        className={`nour-chip small${value === target ? ' is-on' : ''}`}
                        onClick={() => setTarget(value)}
                    >
                        {ar(value)}
                    </button>
                ))}
            </div>

            <div className="nour-count-meta">
                <span>دورات {state.rounds ? ar(state.rounds) : '—'}</span>
                <span>النهاردة {today ? ar(today) : '—'}</span>
                <span>الإجمالي {state.all ? ar(state.all) : '—'}</span>
            </div>

            <div className="nour-actions">
                <button type="button" className="nour-btn ghost" onClick={resetCount}>تصفير العدّ</button>
                <button
                    type="button"
                    className="nour-btn ghost"
                    onClick={() => {
                        if (!confirming) {
                            setConfirming(true);
                            return;
                        }
                        resetAll();
                        setConfirming(false);
                    }}
                >
                    {confirming ? 'متأكد؟ دوس تاني' : 'تصفير الإجمالي'}
                </button>
            </div>
            <p className="nour-note">التصفير التاني بيمسح الإجمالي كله. الأول بيصفّر العدّ الحالي بس ويسيب الإجمالي.</p>
        </>
    );
}
