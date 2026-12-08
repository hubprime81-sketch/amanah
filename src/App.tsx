import React from 'react';
import { FileCard, Link, NavLink, useLocation } from './platform';
import { Home } from './pages/Home';
import { Quran } from './pages/Quran';
import { Surah } from './pages/Surah';
import { Adhkar } from './pages/Adhkar';
import { AdhkarCategory } from './pages/AdhkarCategory';
import { Istighfar } from './pages/Istighfar';
import { Tasbih } from './pages/Tasbih';
import { About } from './pages/About';
import { Videos } from './pages/Videos';
import { Prayer } from './pages/Prayer';
import { Ruqyah } from './pages/Ruqyah';
import { Shaarawi } from './pages/Lectures';
import { TajweedCourse } from './pages/TajweedCourse';
import { SwaidVideos } from './pages/SwaidVideos';
import { Amer } from './pages/Amer';
import { Stats } from './pages/Stats';
import { trackInstall, trackSection, trackVisit } from './stats';
import { Settings } from './pages/Settings';
import { Saved } from './pages/Saved';
import { Salawat } from './pages/Salawat';
import { Tafsir } from './pages/Tafsir';
import { Hadith } from './pages/Hadith';
import { SalawatNudge } from './components/SalawatNudge';
import { IconBeads, IconBook, IconGear, IconHome, IconList, IconPrayer, IconStar, IconVideo } from './Icons';
import { loadSettings } from './prayer';
import { syncPushSchedule } from './push';
import { useFontStep } from './prefs';
import { applyUpdate, dismissUpdate, useUpdateReady } from './update';
import { playUi, playWelcomeOnce } from './sound';
import { ReminderEvent, playChime, reminderText, showNotification, startReminders } from './prayerReminder';

const TABS = [
    { to: '/', label: 'الرئيسية', sound: 'tab_home' as const, icon: <IconHome /> },
    { to: '/prayer', label: 'المواقيت', sound: 'tab_times' as const, icon: <IconPrayer /> },
    { to: '/quran', label: 'المصحف', sound: 'ic_quran' as const, icon: <IconBook /> },
    { to: '/adhkar', label: 'الأذكار', sound: 'ic_adhkar' as const, icon: <IconList /> },
    { to: '/videos', label: 'فيديو', sound: 'tab_video' as const, icon: <IconVideo /> },
    { to: '/istighfar', label: 'استغفار', sound: 'ic_istighfar' as const, icon: <IconStar /> },
    { to: '/tasbih', label: 'السبحة', sound: 'ic_subha' as const, icon: <IconBeads /> },
];

const TITLES: Record<string, string> = {
    '': 'أمنة · مصحف وأذكار',
    prayer: 'مواقيت الصلاة · أمنة',
    ruqyah: 'الرقية الشرعية · أمنة',
    shaarawi: 'تفسير الشعراوي · أمنة',
    tajweed: 'دورة التجويد · أمنة',
    swaid: 'فيديوهات أيمن سويد · أمنة',
    amer: 'الشيخ أحمد عامر · أمنة',
    stats: 'الإحصائيات · أمنة',
    quran: 'المصحف · أمنة',
    adhkar: 'الأذكار والأدعية · أمنة',
    videos: 'فيديوهات · أمنة',
    istighfar: 'الاستغفار · أمنة',
    tasbih: 'السبحة · أمنة',
    saved: 'المحفوظات · أمنة',
    salawat: 'الصلاة على النبي · أمنة',
    tafsir: 'التفسير · أمنة',
    hadith: 'الأحاديث · أمنة',
    settings: 'الإعدادات · أمنة',
    about: 'عن التطبيق · أمنة',
};

export function App() {
    const { pathname } = useLocation();
    const { step } = useFontStep();
    const [toast, setToast] = React.useState<ReminderEvent | null>(null);
    const updateReady = useUpdateReady();

    React.useEffect(() => {
        const handle = startReminders(
            () => loadSettings(),
            (event) => {
                setToast(event);
                showNotification('أمنة', reminderText(event));
                if (event.kind === 'soon') playChime();
                window.setTimeout(() => setToast(null), 60000);
            }
        );
        const test = () => {
            const event: ReminderEvent = { kind: 'soon', slot: { key: 'asr', label: 'العصر', time: new Date() }, minutes: 10 };
            setToast(event);
            showNotification('أمنة', reminderText(event));
            playChime();
            window.setTimeout(() => setToast(null), 60000);
        };
        window.addEventListener('amanah:reminder-test', test);
        return () => {
            handle.stop();
            window.removeEventListener('amanah:reminder-test', test);
        };
    }, []);

    const parts = pathname.split('/').filter(Boolean);
    const section = parts[0] ?? '';
    const param = parts[1] ?? '';

    /* عنوان الصفحة للقارئ الصوتي ولتاب المتصفح */
    React.useEffect(() => {
        document.title = TITLES[section] ?? 'أمنة';
        trackSection(section);
    }, [section]);

    /* لو تنبيه الأذان مفعّل، بنرفع مواعيد التلات أيام الجاية كل مرة التطبيق يتفتح */
    React.useEffect(() => {
        void syncPushSchedule(loadSettings());
        const onVisible = () => {
            if (document.visibilityState === 'visible') void syncPushSchedule(loadSettings());
        };
        document.addEventListener('visibilitychange', onVisible);
        return () => document.removeEventListener('visibilitychange', onVisible);
    }, []);

    /* الترحيب الصوتي: أول تفاعل في الجلسة بس، مش عند التحميل */
    React.useEffect(() => {
        const onFirst = () => playWelcomeOnce();
        window.addEventListener('pointerdown', onFirst, { once: true, passive: true });
        window.addEventListener('keydown', onFirst, { once: true });
        window.addEventListener('touchstart', onFirst, { once: true, passive: true });
        return () => {
            window.removeEventListener('pointerdown', onFirst);
            window.removeEventListener('keydown', onFirst);
            window.removeEventListener('touchstart', onFirst);
        };
    }, []);

    /* عدّ محلي على الجهاز بس، صامت لو التخزين مش متاح */
    React.useEffect(() => {
        trackVisit();
        const onInstall = () => trackInstall();
        window.addEventListener('appinstalled', onInstall);
        return () => window.removeEventListener('appinstalled', onInstall);
    }, []);

    let page: React.ReactNode;
    if (section === 'quran') page = param ? <Surah n={parseInt(param, 10)} /> : <Quran />;
    else if (section === 'adhkar') page = param ? <AdhkarCategory id={param} /> : <Adhkar />;
    else if (section === 'istighfar') page = <Istighfar />;
    else if (section === 'tasbih') page = <Tasbih />;
    else if (section === 'videos') page = <Videos />;
    else if (section === 'prayer') page = <Prayer />;
    else if (section === 'ruqyah') page = <Ruqyah />;
    else if (section === 'shaarawi') page = <Shaarawi />;
    else if (section === 'tajweed') page = <TajweedCourse />;
    else if (section === 'swaid') page = <SwaidVideos />;
    else if (section === 'amer') page = <Amer />;
    else if (section === 'stats') page = <Stats />;
    else if (section === 'saved') page = <Saved />;
    else if (section === 'salawat') page = <Salawat />;
    else if (section === 'tafsir') page = <Tafsir n={param ? parseInt(param, 10) : undefined} />;
    else if (section === 'hadith') page = <Hadith c={param || undefined} />;
    else if (section === 'settings') page = <Settings />;
    else if (section === 'about') page = <About />;
    else page = <Home />;

    return (
        <FileCard lang="ar" dir="rtl">
            <div className="nour-app" data-font={step} data-update={updateReady ? '1' : undefined}>
                <a className="nour-skip" href="#nour-main">
                    تخطَّ إلى المحتوى
                </a>
                <header className="nour-bar">
                    <Link to="/" className="nour-brand">
                        أمنة
                    </Link>
                    <span className="nour-bar-sub">مصحف · أذكار · سبحة</span>
                    <NavLink to="/settings" className="nour-gear" ariaLabel="الإعدادات" title="الإعدادات">
                        <IconGear />
                    </NavLink>
                </header>

                <main className="nour-main" id="nour-main">
                    {page}
                </main>

                <nav className="nour-tabs" aria-label="أقسام التطبيق">
                    {TABS.map((tab) => (
                        <NavLink
                            key={tab.to}
                            to={tab.to}
                            end={tab.to === '/'}
                            ariaLabel={tab.label}
                            onClick={() => playUi(tab.sound)}
                        >
                            {tab.icon}
                            <span className="nour-tab-l">{tab.label}</span>
                        </NavLink>
                    ))}
                </nav>

                {section !== 'salawat' ? <SalawatNudge suppress={updateReady} /> : null}

                {updateReady ? (
                    <div className="nour-update" role="status">
                        <span className="nour-update-t">فيه نسخة جديدة</span>
                        <button type="button" className="nour-update-go" onClick={applyUpdate}>
                            تحديث
                        </button>
                        <button
                            type="button"
                            className="nour-update-x"
                            onClick={dismissUpdate}
                            aria-label="إغلاق"
                        >
                            ×
                        </button>
                    </div>
                ) : null}

                {toast ? (
                    <div className="nour-toast" role="status">
                        <span>{reminderText(toast)}</span>
                        <button type="button" className="nour-toast-x" onClick={() => setToast(null)} aria-label="إغلاق">
                            ×
                        </button>
                    </div>
                ) : null}

                <footer className="nour-foot">
                    <span>أمنة · نسخة ٥</span>
                    <Link to="/about">عن التطبيق والمصادر</Link>
                </footer>
            </div>
        </FileCard>
    );
}
