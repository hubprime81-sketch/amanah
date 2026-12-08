import { useEffect, useRef, useState } from 'react';
import { ar, ayahSources, AudioSource, markSourceDead, Reciter, Surah } from './lib';
import { inlineReady, preloadInline, surahFullyInline } from './inlineIndex';
import { stopUiSound } from './sound';

/**
 * Plays a surah ayah by ayah so the reader can follow the verse being recited.
 *
 * Three things matter for phones here:
 *  - the first play() call happens synchronously inside the tap, because iPhone
 *    Safari refuses playback that starts from an effect or a promise chain;
 *  - every ayah has several https sources, best first, so one blocked host does
 *    not kill the recitation;
 *  - when everything fails, the reason for each source is kept in `diag` so the
 *    reader can send us the exact failure instead of "it does not work".
 */
const MEDIA_ERRORS: Record<number, string> = {
    1: 'ABORTED',
    2: 'NETWORK',
    3: 'DECODE',
    4: 'SRC_NOT_SUPPORTED',
};

export function useQuranAudio(surah: Surah, reciter: Reciter) {
    const [index, setIndex] = useState(0);
    const [playing, setPlaying] = useState(false);
    const [busy, setBusy] = useState(false);
    const [problem, setProblem] = useState('');
    const [diag, setDiag] = useState<string[]>([]);
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const indexRef = useRef(0);
    const playingRef = useRef(false);
    const reciterRef = useRef(reciter);
    const sourceRef = useRef(0);
    const errorsRef = useRef(0);
    const loadRef = useRef<(i: number) => void>(() => {});
    const len = surah.v.length;

    indexRef.current = index;
    playingRef.current = playing;
    reciterRef.current = reciter;

    const log = (line: string) => {
        setDiag((prev) => [...prev.slice(-6), line]);
    };

    const sourcesFor = (i: number): AudioSource[] => ayahSources(reciterRef.current, surah.n, i + 1);

    const el = () => {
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

    const advanceSource = (i: number): boolean => {
        const a = audioRef.current;
        if (!a) return false;
        const sources = sourcesFor(i);
        const failing = sources[sourceRef.current];
        if (failing) markSourceDead(failing.label);
        sourceRef.current += 1;
        const next = sources[sourceRef.current];
        if (!next) return false;
        a.src = next.url;
        log(`← ${next.label}`);
        stopUiSound();
        const retry = a.play();
        if (retry && typeof retry.then === 'function') {
            retry.then(() => setProblem('')).catch((error: any) => {
                log(`${next.label}: ${error && error.name ? error.name : 'خطأ'}`);
            });
        }
        return true;
    };

    const fail = (line: string) => {
        setPlaying(false);
        setProblem('الصوت مش راضي يتحمّل من الشبكة. جرّب تاني أو شغّل التلاوة على نت أقوى.');
        log(line);
    };

    const load = (i: number) => {
        if (surahFullyInline(surah.n) && !inlineReady(surah.n)) {
            setBusy(true);
            setProblem('');
            log('بنحمّل التلاوة المحفوظة جوه التطبيق…');
            preloadInline(surah.n).then(() => {
                if (playingRef.current) loadRef.current(i);
            });
            return;
        }
        const a = el();
        const sources = sourcesFor(i);
        sourceRef.current = 0;
        setBusy(true);
        setProblem('');
        const first = sources[0];
        if (!first) {
            fail('مفيش أي مصدر للآية دي');
            return;
        }
        a.src = first.url;
        log(`▶ آية ${i + 1}: ${first.label}`);
        window.setTimeout(() => {
            const current = audioRef.current;
            if (!current || playingRef.current !== true) return;
            if (current.paused && current.currentTime === 0) {
                log(`${first.label}: مفيش استجابة (3 ثواني)`);
                if (!advanceSource(i)) fail('كل المصادر فشلت');
            }
        }, 3500);
        stopUiSound();
        const started = a.play();
        if (started && typeof started.then === 'function') {
            started
                .then(() => {
                    setBusy(false);
                    setProblem('');
                })
                .catch((error: any) => {
                    setBusy(false);
                    if (error && error.name === 'NotAllowedError') {
                        setPlaying(false);
                        setProblem('المتصفح منع التشغيل. دوس على زرار التشغيل تاني.');
                        return;
                    }
                    log(`${first.label}: ${error && error.name ? error.name : 'خطأ'}`);
                    if (!advanceSource(i)) fail('كل المصادر فشلت');
                });
        } else {
            setBusy(false);
        }
        if (i + 1 < len) {
            const ahead = sourcesFor(i + 1)[0];
            if (ahead) {
                const pre = new Audio();
                pre.preload = 'auto';
                pre.src = ahead.url;
            }
        }
    };
    loadRef.current = load;

    /* a long bundled surah starts downloading as soon as its page opens */
    useEffect(() => {
        preloadInline(surah.n);
    }, [surah.n]);

    useEffect(
        () => () => {
            const a = audioRef.current;
            if (a) {
                a.pause();
                a.removeAttribute('src');
            }
        },
        []
    );

    useEffect(() => {
        const a = el();
        const onEnded = () => {
            const next = indexRef.current + 1;
            if (next < len) {
                errorsRef.current = 0;
                setIndex(next);
                loadRef.current(next);
            } else {
                setPlaying(false);
            }
        };
        const onError = () => {
            if (!playingRef.current) return;
            const i = indexRef.current;
            const sources = sourcesFor(i);
            const failing = sources[sourceRef.current];
            const code = a.error ? a.error.code : 0;
            log(`${failing ? failing.label : 'المصدر'}: ${MEDIA_ERRORS[code] || 'خطأ ' + code}`);
            if (advanceSource(i)) return;
            errorsRef.current += 1;
            if (errorsRef.current > 3) {
                fail('كل المصادر فشلت');
                return;
            }
            const next = i + 1;
            if (next < len) {
                setIndex(next);
                loadRef.current(next);
            } else {
                setPlaying(false);
            }
        };
        a.addEventListener('ended', onEnded);
        a.addEventListener('error', onError);
        return () => {
            a.removeEventListener('ended', onEnded);
            a.removeEventListener('error', onError);
        };
    }, [len]);

    useEffect(() => {
        if (!playing) {
            const a = audioRef.current;
            if (a) a.pause();
        }
    }, [playing]);

    /* switching reciter while listening continues in the new voice */
    useEffect(() => {
        if (playingRef.current) loadRef.current(indexRef.current);
    }, [reciter.id]);

    useEffect(() => {
        if (!('mediaSession' in navigator)) return;
        try {
            const session = (navigator as any).mediaSession;
            const Meta = (window as any).MediaMetadata;
            if (Meta) {
                session.metadata = new Meta({
                    title: `سورة ${surah.name} · آية ${ar(index + 1)}`,
                    artist: reciter.name,
                    album: 'أمنة',
                });
            }
            session.setActionHandler('play', () => {
                setPlaying(true);
                loadRef.current(indexRef.current);
            });
            session.setActionHandler('pause', () => setPlaying(false));
            session.setActionHandler('nexttrack', () => {
                const next = Math.min(indexRef.current + 1, len - 1);
                setIndex(next);
                loadRef.current(next);
            });
            session.setActionHandler('previoustrack', () => {
                const prev = Math.max(indexRef.current - 1, 0);
                setIndex(prev);
                loadRef.current(prev);
            });
            session.setActionHandler('stop', () => setPlaying(false));
            session.playbackState = playing ? 'playing' : 'paused';
        } catch {
            /* browsers without media session */
        }
    }, [index, playing, surah.name, reciter.name, len]);

    return {
        index,
        len,
        playing,
        busy,
        problem,
        diag,
        toggle: () => {
            if (playingRef.current) {
                setPlaying(false);
                return;
            }
            setPlaying(true);
            load(indexRef.current);
        },
        playFrom: (i: number) => {
            setIndex(i);
            setPlaying(true);
            load(i);
        },
    };
}
