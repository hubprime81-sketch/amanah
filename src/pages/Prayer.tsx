import React, { useEffect, useMemo, useState } from 'react';
import {
    ADHAN_KEYS,
    CITIES,
    City,
    METHODS,
    MethodKey,
    PRAYER_LABEL,
    PrayerKey,
    Settings,
    currentPrayer,
    formatTime,
    humanLeft,
    loadSettings,
    nextPrayer,
    saveSettings,
    sunPosition,
    timesFor,
} from '../prayer';
import { askNotificationPermission, playAdhan, stopAdhan } from '../prayerReminder';
import {
    disablePush,
    enablePush,
    pushConfigured,
    pushEnabledLocally,
    pushSupport,
    PUSH_UI_LIVE,
    sendTestPush,
    syncPushSchedule,
} from '../push';
import { ar, qiblaBearing } from '../lib';
import { PageHeader } from '../components/PageHeader';

type Props = {
    onSettingsChange?: (settings: Settings) => void;
};

export function Prayer({ onSettingsChange }: Props) {
    const [settings, setSettings] = useState<Settings>(() => loadSettings());
    const [now, setNow] = useState(() => new Date());
    const [showCities, setShowCities] = useState(false);
    const [showSettings, setShowSettings] = useState(false);
    const [playing, setPlaying] = useState(false);
    const [picked, setPicked] = useState<PrayerKey>('fajr');
    const [note, setNote] = useState<string | null>(null);
    const [pushOn, setPushOn] = useState(() => pushEnabledLocally());
    const [pushBusy, setPushBusy] = useState(false);
    const [pushNote, setPushNote] = useState<string | null>(null);
    const pushMode = pushSupport();

    /* المواعيد بتترفع من جديد كل ما نفتح الصفحة */
    useEffect(() => {
        if (pushConfigured() && pushEnabledLocally()) void syncPushSchedule(loadSettings());
    }, []);

    const togglePush = async () => {
        setPushBusy(true);
        setPushNote(null);
        if (pushOn) {
            await disablePush();
            setPushOn(false);
            setPushNote('اتوقف. مش هيوصلك تنبيه والموبايل مقفول.');
        } else {
            const result = await enablePush(settings);
            if (result === 'on') {
                setPushOn(true);
                setPushNote('تمام، التنبيه شغال. جرّبه بالزرار اللي تحت.');
            } else if (result === 'denied') {
                setPushNote('المتصفح رافض الإشعارات. افتح إعدادات الموقع في المتصفح واسمح بالإشعارات، وبعدها جرّب تاني.');
            } else if (result === 'ios-install') {
                setPushNote('على الآيفون لازم تضيف أمنة للشاشة الرئيسية الأول، وبعدها تفتحها من الأيقونة.');
            } else {
                setPushNote('معرفناش نفعّل التنبيه دلوقتي. جرّب تاني بعد شوية.');
            }
        }
        setPushBusy(false);
    };

    const testPush = async () => {
        setPushNote('بنبعت تنبيه تجريبي…');
        const ok = await sendTestPush();
        setPushNote(ok ? 'اتبعت. لو مظهرش في خلال دقيقة، شوف إعدادات الإشعارات في الموبايل.' : 'الاختبار مشي، بس الخدمة مردّتش. جرّب تاني.');
    };

    useEffect(() => {
        const id = window.setInterval(() => setNow(new Date()), 1000);
        return () => window.clearInterval(id);
    }, []);

    const update = (patch: Partial<Settings>) => {
        const next = { ...settings, ...patch };
        setSettings(next);
        saveSettings(next);
        onSettingsChange?.(next);
    };

    const slots = useMemo(() => timesFor(now, settings), [now, settings]);
    const next = useMemo(() => nextPrayer(settings, now), [settings, now]);
    const current = useMemo(() => currentPrayer(settings, now), [settings, now]);
    const isFirstTime = settings.citySource === 'default';

    const useMyLocation = () => {
        if (!('geolocation' in navigator)) {
            setNote('المتصفح مش بيسمح بالموقع هنا، فخلّينا على القاهرة. تقدر تختار مدينة بنفسك.');
            return;
        }
        setNote('بندور على موقعك…');
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                const city: City = {
                    name: 'موقعي',
                    lat: Number(pos.coords.latitude.toFixed(4)),
                    lon: Number(pos.coords.longitude.toFixed(4)),
                };
                update({ city, citySource: 'gps' });
                setNote('اتظبط على موقعك.');
            },
            () => {
                update({ city: CITIES[0], citySource: 'default' });
                setNote('مقدرناش نوصل للموقع، فخلّينا على القاهرة. تقدر تغيّر المدينة من تحت.');
            },
            { timeout: 8000, maximumAge: 10 * 60 * 1000 }
        );
    };

    const toggleAdhan = (key: PrayerKey) => {
        update({ adhanFor: { ...settings.adhanFor, [key]: !settings.adhanFor[key] } });
    };

    const toggleRemind = async () => {
        const nextValue = !settings.remind;
        if (nextValue) {
            const granted = await askNotificationPermission();
            if (!granted) {
                setNote('التنبيه هيشتغل جوه التطبيق. لو عايزه يوصلك برضه برّه، لازم تسمح بالإشعارات من إعدادات المتصفح.');
            }
        }
        update({ remind: nextValue });
    };

    const listen = () => {
        if (playing) {
            stopAdhan();
            setPlaying(false);
            return;
        }
        playAdhan();
        setPlaying(true);
        window.setTimeout(() => setPlaying(false), 90000);
    };

    const qibla = qiblaBearing(settings.city.lat, settings.city.lon);
    const sun = sunPosition(now, settings.city.lat, settings.city.lon);
    const shadowTurn = ((qibla - sun.azimuth + 540) % 360) - 180;

    return (
        <>
            <PageHeader image="header-prayer.png" title="مواقيت الصلاة" />
            <p className="nour-sub">
                {settings.citySource === 'gps' ? 'على موقعك' : settings.city.name} ·{' '}
                {METHODS.find((m) => m.key === settings.method)?.label}
                <button type="button" className="nour-link-btn" onClick={() => setShowCities((v) => !v)}>
                    تغيير المدينة
                </button>
            </p>

            {isFirstTime ? (
                <section className="nour-panel nour-prayer-ask">
                    <p className="nour-panel-title">نحدد المواقيت على موقعك؟</p>
                    <p className="nour-note">بنحسبها على الجهاز من غير أي سيرفر، وموقعك مش بيتبعت لحاجة.</p>
                    <p className="nour-note">
                {sun.altitude > 5
                    ? `القبلة من غير بوصلة: ظل أي عصاية واقفة في الشمس دلوقتي بيشاور على ${ar(
                          Math.round(sun.azimuth)
                      )}°، والقبلة على ${ar(Math.round(qibla))}°. يعني لو مشيت في اتجاه الظل ولفّيت ${ar(
                          Math.round(Math.abs(shadowTurn))
                      )}° ${shadowTurn > 0 ? 'يمين' : 'شمال'}، تبقى في اتجاه القبلة.`
                    : 'القبلة من غير بوصلة: الطريقة دي بتشتغل والشمس طالعة. ارجع للصفحة دي في النهار، وهتلاقي الاتجاه محسوب من ظل أي حاجة.'}
            </p>

            <div className="nour-actions">
                        <button type="button" className="nour-btn" onClick={useMyLocation}>استخدم موقعي</button>
                        <button
                            type="button"
                            className="nour-btn ghost"
                            onClick={() => {
                                update({ city: CITIES[0], citySource: 'default' });
                                setNote('تمام، حسبناها على القاهرة.');
                            }}
                        >
                            القاهرة
                        </button>
                    </div>
                </section>
            ) : null}

            {showCities ? (
                <section className="nour-panel">
                    <p className="nour-panel-title">اختار المدينة</p>
                    <div className="nour-chips nour-chips-wrap">
                        <button type="button" className="nour-chip" onClick={useMyLocation}>موقعي</button>
                        {CITIES.map((city) => (
                            <button
                                key={city.name}
                                type="button"
                                className={`nour-chip${settings.city.name === city.name ? ' is-on' : ''}`}
                                onClick={() => {
                                    update({ city, citySource: 'manual' });
                                    setShowCities(false);
                                    setNote(null);
                                }}
                            >
                                {city.name}
                            </button>
                        ))}
                    </div>
                </section>
            ) : null}

            <section className="nour-prayer-next">
                <span className="nour-prayer-next-k">{next.tomorrow ? 'فجر بكرة' : 'الصلاة الجاية'}</span>
                <span className="nour-prayer-next-v">{next.slot.label} · <span className="nour-time">{formatTime(next.slot.time)}</span></span>
                <span className="nour-prayer-next-c">باقي {humanLeft(next.msLeft)}</span>
            </section>

            <div className="nour-prayer-list">
                {slots.map((slot) => {
                    const isCurrent = current?.key === slot.key;
                    const isNext = next.slot.key === slot.key && !next.tomorrow;
                    return (
                        <div
                            key={slot.key}
                            className={`nour-prayer-row${isCurrent ? ' is-current' : ''}${isNext ? ' is-next' : ''}`}
                        >
                            <span className="nour-prayer-name">
                                {slot.label}
                                {isCurrent ? <span className="nour-prayer-tag">دلوقتي</span> : null}
                            </span>
                            <span className="nour-prayer-time">{formatTime(slot.time)}</span>
                            {ADHAN_KEYS.includes(slot.key) ? (
                                <button
                                    type="button"
                                    className={`nour-play${picked === slot.key ? ' is-playing' : ''}`}
                                    onClick={() => {
                                        setPicked(slot.key);
                                        setPlaying(false);
                                        stopAdhan();
                                        window.setTimeout(() => {
                                            playAdhan();
                                            setPlaying(true);
                                        }, 30);
                                    }}
                                    aria-label={`أذان ${slot.label}`}
                                >
                                    أذان
                                </button>
                            ) : (
                                <span className="nour-prayer-dot" aria-hidden="true">·</span>
                            )}
                        </div>
                    );
                })}
            </div>

            <div className="nour-actions">
                <button type="button" className={`nour-btn${playing ? ' ghost' : ''}`} onClick={listen}>
                    {playing ? 'إيقاف الأذان' : 'سماع الأذان'}
                </button>
                <button type="button" className="nour-btn ghost" onClick={() => setShowSettings((v) => !v)}>
                    الإعدادات
                </button>
            </div>

            {pushConfigured() ? (
                <section className="nour-panel">
                    <p className="nour-panel-title">تنبيه الأذان والموبايل مقفول</p>
                    {PUSH_UI_LIVE && pushMode === 'ios-install' ? (
                        <p className="nour-note">
                            على الآيفون التنبيه مبيشتغلش غير لما تضيف أمنة للشاشة الرئيسية: من سفاري دوس زرار
                            المشاركة ← «إضافة إلى الشاشة الرئيسية»، وبعدها افتحها من الأيقونة وارجع هنا.
                        </p>
                    ) : null}
                    {pushMode === 'unsupported' ? (
                        <p className="nour-note">المتصفح ده مش بيدعم تنبيهات في الخلفية.</p>
                    ) : null}
                    {PUSH_UI_LIVE && pushMode === 'ok' ? (
                        <div className="nour-actions">
                            <button
                                type="button"
                                className={`nour-btn${pushOn ? ' ghost' : ''}`}
                                onClick={togglePush}
                                disabled={pushBusy}
                            >
                                {pushBusy ? 'بنجهّز…' : pushOn ? 'التنبيه شغال ✓ — إيقاف' : 'فعّل تنبيه الأذان'}
                            </button>
                            {pushOn ? (
                                <button type="button" className="nour-btn ghost" onClick={testPush}>
                                    جرّب التنبيه
                                </button>
                            ) : null}
                        </div>
                    ) : null}
                    {!PUSH_UI_LIVE ? (
                        <p className="nour-note">
                            التنبيه لسه مش شغال: بنجهّزه ومش هيوصل دلوقتي. أول ما يشتغل هتلاقي الزرار هنا.
                        </p>
                    ) : null}
                    <p className="nour-note">
                        التنبيه بيوصلك والموبايل مقفول، من غير ما التطبيق يبقى مفتوح. مش بنبعت موقعك ولا إحداثياتك:
                        المواقيت بتتحسب على جهازك، واللي بيتسجل عندنا المواعيد بس.
                    </p>
                    {pushNote ? <p className="nour-note">{pushNote}</p> : null}
                </section>
            ) : null}

            {note ? <p className="nour-note">{note}</p> : null}

            {showSettings ? (
                <section className="nour-panel nour-prayer-settings">
                    <p className="nour-panel-title">طريقة الحساب</p>
                    <select
                        className="nour-select"
                        value={settings.method}
                        onChange={(event) => update({ method: event.target.value as MethodKey })}
                    >
                        {METHODS.map((method) => (
                            <option key={method.key} value={method.key}>{method.label}</option>
                        ))}
                    </select>

                    <p className="nour-panel-title">التنبيه</p>
                    <label className="nour-check">
                        <input type="checkbox" checked={settings.remind} onChange={toggleRemind} />
                        <span>نبّهني قبل الصلاة بعشر دقايق ووقت الأذان</span>
                    </label>
                    <p className="nour-note">
                        {pushConfigured()
                            ? 'ده تنبيه جوه التطبيق وبيشتغل وهو مفتوح. عايزه يوصلك والموبايل مقفول؟ فعّل «تنبيه الأذان» من الكارت اللي فوق.'
                            : 'التنبيه بيشتغل والتطبيق مفتوح، وعلى أندرويد لو التطبيق متثبت.'}
                    </p>

                    <p className="nour-panel-title">الصلوات اللي بيتشغّل لها الأذان</p>
                    <div className="nour-chips nour-chips-wrap">
                        {ADHAN_KEYS.map((key) => (
                            <button
                                key={key}
                                type="button"
                                className={`nour-chip${settings.adhanFor[key] ? ' is-on' : ''}`}
                                onClick={() => toggleAdhan(key)}
                            >
                                {PRAYER_LABEL[key]}
                            </button>
                        ))}
                    </div>
                    <p className="nour-note">الأذان اللي في التطبيق تسجيل حرّ الاستخدام (CC0) محفوظ جوّه التطبيق.</p>

                    <div className="nour-actions">
                        <button
                            type="button"
                            className="nour-btn ghost"
                            onClick={() => window.dispatchEvent(new Event('amanah:reminder-test'))}
                        >
                            جرّب التنبيه
                        </button>
                    </div>
                </section>
            ) : null}

            <p className="nour-note">
                المواقيت محسوبة على الجهاز من إحداثيات {settings.city.name} بطريقة{' '}
                {METHODS.find((m) => m.key === settings.method)?.label}، فمحتاجة نت بس المرة الأولى.
                {current ? ` دلوقتي وقت ${current.label}.` : ''}
            </p>
        </>
    );
}
