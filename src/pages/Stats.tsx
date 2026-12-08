import React, { useEffect, useState } from 'react';
import { BackLink } from '../components/Counter';
import { ar } from '../lib';
import { TAJWEED_LESSONS } from '../data/tajweedCourse';
import { SECTION_NAMES, Stats as StatsData, isInstalled, readStats, resetStats } from '../stats';

function tajweedDone(): number {
    try {
        const raw = window.localStorage.getItem('nour.tajweed.v1');
        if (!raw) return 0;
        const data = JSON.parse(raw) as { done?: string[] };
        const done = Array.isArray(data.done) ? data.done : [];
        return TAJWEED_LESSONS.filter((lesson) => done.indexOf(lesson.id) >= 0).length;
    } catch {
        return 0;
    }
}

function when(value: string): string {
    if (!value) return '—';
    try {
        const date = new Date(value);
        if (Number.isNaN(date.getTime())) return '—';
        return date.toLocaleString('ar-EG', { day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' });
    } catch {
        return '—';
    }
}

export function Stats() {
    const [stats, setStats] = useState<StatsData>(() => readStats());
    const [done, setDone] = useState(0);
    const [askReset, setAskReset] = useState(false);

    useEffect(() => {
        setStats(readStats());
        setDone(tajweedDone());
        const refresh = () => {
            setStats(readStats());
            setDone(tajweedDone());
        };
        window.addEventListener('appinstalled', refresh);
        /* قراءة تانية بعد ما الصفحة نفسها تتسجل، عشان الرقم يبقى مطابق للحظة اللي بتشوفها */
        const late = window.setTimeout(refresh, 80);
        return () => {
            window.clearTimeout(late);
            window.removeEventListener('appinstalled', refresh);
        };
    }, []);

    const sections = Object.entries(stats.sections).sort((a, b) => b[1] - a[1]);
    const top = sections.length ? sections[0][1] : 0;
    const installed = isInstalled();

    return (
        <>
            <BackLink to="/">الرئيسية</BackLink>
            <h2 className="nour-h2">الإحصائيات</h2>
            <p className="nour-sub">أرقام الجهاز ده بس، من غير أي تتبّع لشخصك</p>

            <p className="nour-note">
                كل اللي تحت بيتحسب على الموبايل ده وبيتخزن فيه لوحده. مفيش كوكيز، ومفيش أي حاجة بتتبعت لأي سيرفر،
                ومفيش تسجيل لمين إنت. عشان كده مفيش هنا عدد زوار الموقع كله.
            </p>

            <div className="nour-stat-grid">
                <div className="nour-stat-card">
                    <span className="nour-stat-num">{ar(stats.visits)}</span>
                    <span className="nour-stat-label">مرة فتحت التطبيق على الجهاز ده</span>
                </div>
                <div className="nour-stat-card">
                    <span className="nour-stat-num">{ar(done)}</span>
                    <span className="nour-stat-label">درس تجويد خلصته من {ar(TAJWEED_LESSONS.length)}</span>
                </div>
                <div className="nour-stat-card">
                    <span className="nour-stat-num">{installed ? 'أيوه' : 'لأ'}</span>
                    <span className="nour-stat-label">التطبيق مثبّت على الشاشة الرئيسية</span>
                </div>
                <div className="nour-stat-card">
                    <span className="nour-stat-num">{ar(stats.installs)}</span>
                    <span className="nour-stat-label">مرة اتثبّت من المتصفح ده</span>
                </div>
            </div>

            <p className="nour-note">
                أول فتح: {when(stats.first)} · آخر فتح: {when(stats.last)}
            </p>

            <h3 className="nour-hd-chapter">الأقسام اللي فتحتها</h3>
            {sections.length === 0 ? (
                <p className="nour-note">لسه مفيش أقسام متسجلة على الجهاز ده.</p>
            ) : (
                <div className="nour-stat-list">
                    {sections.map(([key, count]) => (
                        <div key={key} className="nour-stat-row">
                            <span className="nour-stat-name">{SECTION_NAMES[key] ?? key}</span>
                            <span className="nour-stat-bar">
                                <span
                                    className="nour-stat-bar-fill"
                                    style={{ width: `${top ? Math.round((count / top) * 100) : 0}%` }}
                                />
                            </span>
                            <span className="nour-stat-count">{ar(count)}</span>
                        </div>
                    ))}
                </div>
            )}

            <h3 className="nour-hd-chapter">اللي مش بنعدّه</h3>
            <p className="nour-note">
                زيارات كل الناس: الموقع ثابت على كلاودفلير من غير سيرفر بيحفظ عدّاد، فمفيش رقم حقيقي نقدر نقوله.
                التنزيلات: التطبيق مفيهوش تنزيل ملفات، فالرقم ده مالوش وجود. عدد مرات تشغيل الصوت: مش بنسجله.
                لو حبينا نعدّ زوار الموقع كله بعدّاد حقيقي، ده محتاج خدمة تخزين على حساب كلاودفلير بتاعك.
            </p>

            {stats.visits > 0 ? (
                askReset ? (
                    <div className="nour-course-reset-ask">
                        <span>تمسح أرقام الجهاز ده؟</span>
                        <button
                            type="button"
                            className="nour-course-reset"
                            onClick={() => {
                                resetStats();
                                setStats(readStats());
                                setDone(tajweedDone());
                                setAskReset(false);
                            }}
                        >
                            أيوه امسح
                        </button>
                        <button type="button" className="nour-course-reset is-quiet" onClick={() => setAskReset(false)}>
                            لا
                        </button>
                    </div>
                ) : (
                    <button type="button" className="nour-course-reset is-quiet" onClick={() => setAskReset(true)}>
                        امسح الأرقام
                    </button>
                )
            ) : null}
        </>
    );
}
