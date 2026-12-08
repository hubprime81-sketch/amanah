import React from 'react';
import { NO_AUDIO, hasDhikrAudio, toggleDhikrAudio, usePlayingDhikr } from '../dhikrAudio';

/**
 * The listen control for one dhikr.
 * Recordings are added one by one, so an id with no file yet shows «قريبًا»
 * instead of a button that would do nothing.
 */
export function DhikrAudio({ id }: { id: string | number }) {
    const state = usePlayingDhikr();
    if (NO_AUDIO.has(String(id))) return null;
    if (!hasDhikrAudio(id)) {
        return <span className="nour-soon">قريبًا</span>;
    }
    const key = String(id);
    const playing = state.playingId === key;
    return (
        <button
            type="button"
            className={`nour-play${playing ? ' is-playing' : ''}`}
            onClick={(event) => {
                event.stopPropagation();
                toggleDhikrAudio(id);
            }}
            aria-label={playing ? 'إيقاف التسجيل' : 'اسمع الذكر'}
        >
            {playing ? 'إيقاف' : 'سماع'}
        </button>
    );
}
