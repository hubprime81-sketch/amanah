import React, { useEffect, useRef, useState } from 'react';
import { ayahSources, markSourceDead } from '../lib';
import { useReciter } from '../store';
import { stopUiSound } from '../sound';
import { inlineReady, preloadInline, surahFullyInline } from '../inlineIndex';

type State = 'idle' | 'loading' | 'playing' | 'error';

/** بيوقّف أي آية شغالة قبل ما يشغّل اللي بعدها. */
let stopCurrent: null | (() => void) = null;

/**
 * سماع آية واحدة من صفحة التفسير، بنفس محرّك المصحف ونفس المصادر المجانية:
 * ملف الموقع لو موجود، بعدين النسخة المدمجة اللي مش محتاجة نت، بعدين
 * cdn.islamic.network، وبعدها everyayah.com.
 */
export function AyahListen({ surah, ayah }: { surah: number; ayah: number }) {
    const { reciter } = useReciter();
    const [state, setState] = useState<State>('idle');
    const [problem, setProblem] = useState('');
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const sourceRef = useRef(0);
    const wantRef = useRef(false);
    const aliveRef = useRef(true);

    useEffect(
        () => () => {
            aliveRef.current = false;
            wantRef.current = false;
            const a = audioRef.current;
            if (a) {
                a.pause();
                a.removeAttribute('src');
            }
        },
        []
    );

    const element = () => {
        if (!audioRef.current) {
            const a = new Audio();
            a.preload = 'auto';
            a.setAttribute('playsinline', '');
            a.style.display = 'none';
            document.body.appendChild(a);
            audioRef.current = a;
        }
        return audioRef.current;
    };

    const stop = () => {
        wantRef.current = false;
        const a = audioRef.current;
        if (a) a.pause();
        if (aliveRef.current) setState('idle');
        if (stopCurrent === stop) stopCurrent = null;
    };

    const sources = () => ayahSources(reciter, surah, ayah);

    const nextSource = (): boolean => {
        const a = audioRef.current;
        if (!a) return false;
        const list = sources();
        const failing = list[sourceRef.current];
        if (failing) markSourceDead(failing.label);
        sourceRef.current += 1;
        const next = list[sourceRef.current];
        if (!next) return false;
        a.src = next.url;
        stopUiSound();
        const retry = a.play();
        if (retry && typeof retry.then === 'function') retry.catch(() => undefined);
        return true;
    };

    const giveUp = () => {
        wantRef.current = false;
        setState('error');
        setProblem('الصوت مش راضي يتحمّل، جرّب تاني.');
        if (stopCurrent === stop) stopCurrent = null;
    };

    const play = () => {
        if (stopCurrent && stopCurrent !== stop) stopCurrent();
        stopCurrent = stop;
        wantRef.current = true;
        setProblem('');
        setState('loading');

        const run = () => {
            const a = element();
            const list = sources();
            sourceRef.current = 0;
            const first = list[0];
            if (!first) {
                giveUp();
                return;
            }
            a.src = first.url;
            a.onerror = () => {
                if (!wantRef.current) return;
                if (!nextSource()) giveUp();
            };
            stopUiSound();
        const started = a.play();
            if (started && typeof started.then === 'function') {
                started
                    .then(() => {
                        if (!aliveRef.current) return;
                        setState('playing');
                    })
                    .catch((error: any) => {
                        if (error && error.name === 'NotAllowedError') {
                            wantRef.current = false;
                            setState('error');
                            setProblem('المتصفح منع التشغيل، دوس سماع تاني.');
                            return;
                        }
                        if (!nextSource()) giveUp();
                    });
            } else {
                setState('playing');
            }
            window.setTimeout(() => {
                const current = audioRef.current;
                if (!current || !wantRef.current) return;
                if (current.paused && current.currentTime === 0 && !nextSource()) giveUp();
            }, 4000);
        };

        if (surahFullyInline(surah) && !inlineReady(surah)) {
            preloadInline(surah).then(() => {
                if (wantRef.current) run();
            });
            return;
        }
        run();
    };

    const toggle = () => {
        if (state === 'playing' || state === 'loading') stop();
        else play();
    };

    useEffect(() => {
        const a = audioRef.current;
        if (!a) return;
        const onEnd = () => {
            if (wantRef.current) stop();
        };
        a.addEventListener('ended', onEnd);
        return () => a.removeEventListener('ended', onEnd);
    }, [state]);

    return (
        <>
            <div className="nour-listen">
                <button
                    type="button"
                    className={`nour-play${state === 'playing' ? ' is-playing' : ''}`}
                    onClick={toggle}
                    aria-label={state === 'playing' ? 'إيقاف التلاوة' : 'اسمع الآية'}
                >
                    {state === 'playing' ? 'إيقاف' : state === 'loading' ? 'بنجهّز…' : state === 'error' ? 'تاني' : 'سماع'}
                </button>
                <span className="nour-listen-who">
                    {state === 'playing' || state === 'loading'
                        ? `بيقرا: ${reciter.name}`
                        : 'دوس سماع تسمع الآية بصوت القارئ'}
                </span>
            </div>
            {problem ? <p className="nour-listen-err">{problem}</p> : null}
        </>
    );
}
