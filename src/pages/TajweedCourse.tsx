import React, { useState } from 'react';
import { BackLink } from '../components/Counter';
import { AyahListen } from '../components/AyahListen';
import { Link, useLocalState } from '../platform';
import { ar, surahByNumber } from '../lib';
import {
    TAJWEED_INTRO,
    TAJWEED_INTRO_LESSONS,
    TAJWEED_INTRO_NOTE,
    TAJWEED_LESSONS,
    TAJWEED_SERIES_NOTE,
    TAJWEED_SOURCE_NOTE,
    TAJWEED_STAGES,
    TajweedLesson,
} from '../data/tajweedCourse';

type Progress = { done: string[] };

function useProgress() {
    const [raw, setRaw] = useLocalState<Progress>('nour.tajweed.v1', { done: [] });
    const done = Array.isArray(raw?.done) ? raw.done : [];
    const has = (id: string) => done.indexOf(id) >= 0;
    const toggle = (id: string) => {
        const next = has(id) ? done.filter((x) => x !== id) : [...done, id];
        setRaw({ done: next });
    };
    const reset = () => setRaw({ done: [] });
    return { done, has, toggle, reset };
}

function LessonRow({
    lesson,
    done,
    onToggle,
    open,
    onOpen,
}: {
    lesson: TajweedLesson;
    done: boolean;
    onToggle: () => void;
    open: boolean;
    onOpen: () => void;
}) {
    return (
        <div className={`nour-lesson${done ? ' is-done' : ''}`}>
            <button type="button" className="nour-lesson-open" onClick={onOpen} aria-expanded={open}>
                <span className="nour-lesson-play" aria-hidden="true">
                    {open ? '×' : '▶'}
                </span>
                <span className="nour-lesson-text">
                    <span className="nour-lesson-t">{lesson.title}</span>
                    <span className="nour-lesson-m">
                        {lesson.channel}
                        {lesson.mins ? ` · ${lesson.mins}` : ''}
                    </span>
                </span>
            </button>
            <button
                type="button"
                className={`nour-lesson-done${done ? ' is-on' : ''}`}
                onClick={onToggle}
                aria-pressed={done}
                aria-label={done ? `شيل علامة ${lesson.title}` : `علّم إنك خلصت ${lesson.title}`}
            >
                {done ? 'خلصته ✓' : 'خلصت'}
            </button>
            {open ? (
                <div className="nour-lesson-frame">
                    <iframe
                        src={`https://www.youtube.com/embed/${lesson.youtube}?autoplay=1&rel=0`}
                        title={lesson.title}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                    />
                </div>
            ) : null}
        </div>
    );
}

export function TajweedCourse() {
    const { has, toggle, reset } = useProgress();
    const [openStage, setOpenStage] = useState<string | null>(TAJWEED_STAGES[0].id);
    const [openVideo, setOpenVideo] = useState<string | null>(null);
    const [askReset, setAskReset] = useState(false);

    const total = TAJWEED_LESSONS.length;
    const doneCount = TAJWEED_LESSONS.filter((lesson) => has(lesson.id)).length;
    const pct = total ? Math.round((doneCount / total) * 100) : 0;

    const stageDone = (id: string) => {
        const stage = TAJWEED_STAGES.find((item) => item.id === id);
        if (!stage) return { done: 0, all: 0 };
        return { done: stage.lessons.filter((lesson) => has(lesson.id)).length, all: stage.lessons.length };
    };

    return (
        <>
            <BackLink to="/">الرئيسية</BackLink>
            <h2 className="nour-h2">دورة التجويد</h2>
            <p className="nour-sub">ست مراحل من مخارج الحروف لحد الوقف والابتداء</p>
            <p className="nour-note">{TAJWEED_INTRO}</p>

            <Link to="/swaid" className="nour-course-link">
                <span className="nour-course-link-t">فيديوهات الشيخ أيمن سويد — القائمة الكاملة</span>
                <span className="nour-course-link-s">٣٩ حلقة بالترتيب، من غير تقسيم مراحل</span>
            </Link>

            <section className="nour-course-prog">
                <div className="nour-course-prog-top">
                    <span className="nour-course-prog-l">
                        خلصت {ar(doneCount)} من {ar(total)} درس
                    </span>
                    <span className="nour-course-prog-p">{ar(pct)}٪</span>
                </div>
                <div className="nour-course-bar" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
                    <span className="nour-course-fill" style={{ width: `${pct}%` }} />
                </div>
                {doneCount > 0 ? (
                    askReset ? (
                        <div className="nour-course-reset-ask">
                            <span>تسيب التقدم كله؟</span>
                            <button type="button" className="nour-course-reset" onClick={() => { reset(); setAskReset(false); }}>
                                أيوه امسح
                            </button>
                            <button type="button" className="nour-course-reset is-quiet" onClick={() => setAskReset(false)}>
                                لا
                            </button>
                        </div>
                    ) : (
                        <button type="button" className="nour-course-reset is-quiet" onClick={() => setAskReset(true)}>
                            امسح التقدم
                        </button>
                    )
                ) : null}
            </section>

            <h3 className="nour-hd-chapter">قبل ما تبدأ</h3>
            <p className="nour-note">{TAJWEED_INTRO_NOTE}</p>
            {TAJWEED_INTRO_LESSONS.map((lesson) => (
                <LessonRow
                    key={lesson.id}
                    lesson={lesson}
                    done={has(lesson.id)}
                    onToggle={() => toggle(lesson.id)}
                    open={openVideo === lesson.id}
                    onOpen={() => setOpenVideo(openVideo === lesson.id ? null : lesson.id)}
                />
            ))}

            {TAJWEED_STAGES.map((stage, index) => {
                const isOpen = openStage === stage.id;
                const counts = stageDone(stage.id);
                const finished = counts.all > 0 && counts.done === counts.all;
                return (
                    <section key={stage.id} className={`nour-hd${isOpen ? ' is-open' : ''}`}>
                        <button
                            type="button"
                            className="nour-hd-open"
                            onClick={() => setOpenStage(isOpen ? null : stage.id)}
                            aria-expanded={isOpen}
                        >
                            <span className="nour-tf-top">
                                <span className={`nour-tf-num${finished ? ' is-done' : ''}`}>
                                    {finished ? '✓' : ar(index + 1)}
                                </span>
                                <span className="nour-tf-cta">
                                    {isOpen ? 'اقفل' : 'افتح'}
                                    <span className="nour-tf-chev" aria-hidden="true">
                                        {isOpen ? '▴' : '▾'}
                                    </span>
                                </span>
                            </span>
                            <span className="nour-ruq-title">{stage.title}</span>
                            <span className="nour-ruq-src">
                                {ar(counts.done)} من {ar(counts.all)} درس
                            </span>
                            {!isOpen ? <span className="nour-hd-text is-clamped">{stage.goal}</span> : null}
                        </button>

                        {isOpen ? (
                            <div className="nour-course-body">
                                <p className="nour-course-goal">{stage.goal}</p>

                                {stage.lessons.map((lesson) => (
                                    <LessonRow
                                        key={lesson.id}
                                        lesson={lesson}
                                        done={has(lesson.id)}
                                        onToggle={() => toggle(lesson.id)}
                                        open={openVideo === lesson.id}
                                        onOpen={() => setOpenVideo(openVideo === lesson.id ? null : lesson.id)}
                                    />
                                ))}

                                {stage.gap ? <p className="nour-course-gap">{stage.gap}</p> : null}

                                <p className="nour-course-ex-h">أمثلة من القرآن تسمعها</p>
                                {stage.examples.map((example) => {
                                    const surah = surahByNumber(example.surah);
                                    const text = surah ? surah.v[example.ayah - 1] : '';
                                    return (
                                        <div key={`${stage.id}-${example.surah}-${example.ayah}`} className="nour-course-ex">
                                            <span className="nour-course-ex-rule">{example.rule}</span>
                                            <span className="nour-course-ex-ref">
                                                {surah ? surah.name : ''} · آية {ar(example.ayah)}
                                            </span>
                                            {text ? <span className="nour-tf-ayah-text">{text}</span> : null}
                                            <AyahListen surah={example.surah} ayah={example.ayah} />
                                        </div>
                                    );
                                })}
                            </div>
                        ) : null}
                    </section>
                );
            })}

            <p className="nour-note">{TAJWEED_SERIES_NOTE}</p>
            <p className="nour-note">{TAJWEED_SOURCE_NOTE}</p>
        </>
    );
}
