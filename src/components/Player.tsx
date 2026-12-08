import React from 'react';
import { ar, Reciter, reciters } from '../lib';

type Props = {
    playing: boolean;
    busy: boolean;
    index: number;
    len: number;
    reciter: Reciter;
    problem?: string;
    diag?: string[];
    needsNet?: boolean;
    voiceNote?: boolean;
    onToggle: () => void;
    onReciter: (id: string) => void;
};

function PlayIcon() {
    return (
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
            <path d="M8 5.5v13l11-6.5z" fill="currentColor" />
        </svg>
    );
}

function PauseIcon() {
    return (
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
            <rect x="7" y="5" width="3.6" height="14" rx="1.2" fill="currentColor" />
            <rect x="13.4" y="5" width="3.6" height="14" rx="1.2" fill="currentColor" />
        </svg>
    );
}

export function Player({ playing, busy, index, len, reciter, problem, diag, needsNet, voiceNote, onToggle, onReciter }: Props) {
    return (
        <>
            <div className="nour-player">
                <button
                    type="button"
                    className="nour-play"
                    onClick={onToggle}
                    aria-label={playing ? 'إيقاف التلاوة' : 'تشغيل التلاوة'}
                >
                    {busy ? <span className="nour-spin" aria-hidden="true" /> : playing ? <PauseIcon /> : <PlayIcon />}
                </button>
                <div className="nour-player-txt">
                    <span className="nour-player-title">
                        {playing ? `آية ${ar(index + 1)} من ${ar(len)}` : 'اسمع السورة'}
                    </span>
                    <span className="nour-player-sub">
                        {reciter.name}
                        {reciter.note ? ` · ${reciter.note}` : ''}
                    </span>
                </div>
                <select
                    className="nour-select"
                    value={reciter.id}
                    onChange={(event) => onReciter(event.target.value)}
                    aria-label="اختيار القارئ"
                >
                    {reciters.map((item) => (
                        <option key={item.id} value={item.id}>
                            {item.name}
                            {item.note ? ` (${item.note})` : ''}
                            {item.net ? ' · يحتاج نت' : ''}
                        </option>
                    ))}
                </select>
            </div>
            {problem ? <p className="nour-player-problem">{problem}</p> : null}
            {problem && diag && diag.length ? (
                <details className="nour-diag">
                    <summary>تفاصيل المحاولة</summary>
                    <pre>{diag.join('\n')}</pre>
                </details>
            ) : null}
            {voiceNote ? <p className="nour-player-hint">التلاوة دي بصوت مشاري العفاسي.</p> : null}
            {needsNet ? <p className="nour-player-hint">التلاوة دي محتاجة نت.</p> : null}
            <p className="nour-player-hint">
                الفاتحة والإخلاص والفلق والناس والكوثر والعصر والكهف ويس والرحمن والواقعة والملك
                وآية الكرسي بصوت مشاري العفاسي متسجلين جوه التطبيق ويشتغلوا من غير نت.
                باقي السور والقراء محتاجين اتصال بالنت.
            </p>
        </>
    );
}
