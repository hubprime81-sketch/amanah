import React from 'react';
import { Link } from '../platform';
import { IconAmer, IconBeads, IconBook, IconHeart, IconList, IconRuqyah, IconShaarawi, IconStar, IconTajweed } from '../Icons';
import { ar, categories, dateLine, surahByNumber, totalAdhkar } from '../lib';
import { useBookmark, useTasbih } from '../store';
import { useKhatma, useLastRead } from '../prefs';
import { formatTime, humanLeft, loadSettings, nextPrayer } from '../prayer';
import { playUi } from '../sound';

const show = (value: number) => (value ? ar(value) : '—');

export function Home() {
    const { state } = useTasbih();
    const { bookmark } = useBookmark();
    const { last: lastRead } = useLastRead();
    const { plan, startPlan, stopPlan, markToday, doneToday, perDay, dayIndex, doneDays } = useKhatma();
    const lastNumber = lastRead ? lastRead.n : bookmark ? bookmark.n : 0;
    const last = lastNumber ? surahByNumber(lastNumber) : undefined;
    const lastAyah = lastRead && lastRead.n === lastNumber ? lastRead.ayah : 0;
    const todayTotal = state.day.reduce((sum, value) => sum + value, 0);
    const salawatToday = state.day[5] ?? 0;
    const [clock, setClock] = React.useState(() => new Date());
    React.useEffect(() => {
        const id = window.setInterval(() => setClock(new Date()), 30000);
        return () => window.clearInterval(id);
    }, []);
    const settings = loadSettings();
    const next = nextPrayer(settings, clock);

    return (
        <>
            <p className="nour-eyebrow">{dateLine()}</p>

            <Link to="/prayer" className="nour-next-prayer">
                <span className="nour-next-k">{next.tomorrow ? 'فجر بكرة' : 'الصلاة الجاية'}</span>
                <span className="nour-next-v">
                    {next.slot.label} <span className="nour-time">{formatTime(next.slot.time)}</span>
                </span>
                <span className="nour-next-c">باقي {humanLeft(next.msLeft)}</span>
            </Link>

            {last ? (
                <Link to={`/quran/${last.n}`} className="nour-continue">
                    <span className="nour-continue-k">كمّل من حيث وقفت</span>
                    <span className="nour-continue-v">
                        سورة {last.name}
                        {lastAyah > 1 ? <span className="nour-continue-ayah"> · آية {ar(lastAyah)}</span> : null}
                    </span>
                    <span className="nour-continue-a">←</span>
                </Link>
            ) : null}

            {plan ? (
                <section className="nour-panel">
                    <div className="nour-wird-top">
                        <span className="nour-wird-k">ورد النهاردة</span>
                        <span className="nour-wird-big">{ar(perDay)} آية</span>
                    </div>
                    <div className="nour-wird-bar" aria-hidden="true">
                        <div className="nour-wird-fill" style={{ width: `${Math.round((doneDays / plan.days) * 100)}%` }} />
                    </div>
                    <p className="nour-wird-note">
                        ختمة {ar(plan.days)} يوم · يوم {ar(dayIndex)} · خلّصت {ar(doneDays)}
                    </p>
                    <div className="nour-actions">
                        {doneToday ? (
                            <span className="nour-pill">تم ورد النهاردة ✓</span>
                        ) : (
                            <button type="button" className="nour-btn" onClick={markToday}>
                                خلّصت ورد النهاردة
                            </button>
                        )}
                        <button type="button" className="nour-btn ghost" onClick={stopPlan}>
                            إيقاف الختمة
                        </button>
                    </div>
                </section>
            ) : (
                <section className="nour-panel">
                    <p className="nour-panel-title">ختمة القرآن</p>
                    <p className="nour-panel-note">اختار المدة، والتطبيق يقسّم لك ورد كل يوم لوحده.</p>
                    <div className="nour-chips">
                        {[30, 60, 90].map((days) => (
                            <button key={days} type="button" className="nour-chip" onClick={() => startPlan(days)}>
                                {ar(days)} يوم
                            </button>
                        ))}
                    </div>
                </section>
            )}

            <div className="nour-tiles">
                <Link to="/quran" className="nour-tile" ariaLabel="المصحف" onClick={() => playUi('ic_quran')}>
                    <span className="nour-tile-icon"><IconBook /></span>
                    <span className="nour-tile-title">المصحف</span>
                    <span className="nour-tile-meta">{ar(114)} سورة كاملة</span>
                </Link>
                <Link to="/adhkar" className="nour-tile" ariaLabel="الأذكار والأدعية" onClick={() => playUi('ic_adhkar')}>
                    <span className="nour-tile-icon"><IconList /></span>
                    <span className="nour-tile-title">الأذكار والأدعية</span>
                    <span className="nour-tile-meta">{ar(categories.length)} باب · {ar(totalAdhkar)} ذكر</span>
                </Link>
                <Link to="/istighfar" className="nour-tile" ariaLabel="الاستغفار" onClick={() => playUi('ic_istighfar')}>
                    <span className="nour-tile-icon"><IconStar /></span>
                    <span className="nour-tile-title">الاستغفار</span>
                    <span className="nour-tile-meta">صيغ الاستغفار وعدّاده</span>
                </Link>
                <Link to="/tasbih" className="nour-tile" ariaLabel="السبحة" onClick={() => playUi('ic_subha')}>
                    <span className="nour-tile-icon"><IconBeads /></span>
                    <span className="nour-tile-title">السبحة</span>
                    <span className="nour-tile-meta">عدّاد التسبيح والاستغفار</span>
                </Link>
                <Link to="/tafsir" className="nour-tile" ariaLabel="التفسير" onClick={() => playUi('ic_tafsir')}>
                    <span className="nour-tile-icon"><IconBook /></span>
                    <span className="nour-tile-title">التفسير</span>
                    <span className="nour-tile-meta">الطبري وابن كثير · شرح بالعامية</span>
                </Link>
                <Link to="/hadith" className="nour-tile" ariaLabel="الأحاديث" onClick={() => playUi('ic_hadith')}>
                    <span className="nour-tile-icon"><IconList /></span>
                    <span className="nour-tile-title">الأحاديث</span>
                    <span className="nour-tile-meta">قدسية · البخاري · مسلم</span>
                </Link>
                <Link to="/ruqyah" className="nour-tile" ariaLabel="الرقية الشرعية" onClick={() => playUi('ic_ruqyah')}>
                    <span className="nour-tile-icon"><IconRuqyah /></span>
                    <span className="nour-tile-title">الرقية الشرعية</span>
                    <span className="nour-tile-meta">آيات وأدعية من الصحيحين</span>
                </Link>
                <Link to="/shaarawi" className="nour-tile" ariaLabel="تفسير الشعراوي" onClick={() => playUi('ic_sharawi')}>
                    <span className="nour-tile-icon"><IconShaarawi /></span>
                    <span className="nour-tile-title">تفسير الشعراوي</span>
                    <span className="nour-tile-meta">مقاطع من تفسير الشيخ</span>
                </Link>
                <Link to="/tajweed" className="nour-tile" ariaLabel="دورة التجويد" onClick={() => playUi('ic_tajweed')}>
                    <span className="nour-tile-icon"><IconTajweed /></span>
                    <span className="nour-tile-title">دورة التجويد</span>
                    <span className="nour-tile-meta">ست مراحل · د. أيمن سويد</span>
                </Link>
                <Link to="/amer" className="nour-tile" ariaLabel="الشيخ أحمد عامر" onClick={() => playUi('ic_amer')}>
                    <span className="nour-tile-icon"><IconAmer /></span>
                    <span className="nour-tile-title">الشيخ أحمد عامر</span>
                    <span className="nour-tile-meta">أحكام التلاوة · اقرأ كتابك</span>
                </Link>
                <Link
                    to="/salawat"
                    className="nour-tile nour-tile-wide"
                    ariaLabel="الصلاة على النبي"
                    onClick={() => playUi('ic_salat_nabi')}
                >
                    <span className="nour-tile-icon"><IconHeart /></span>
                    <span className="nour-tile-body">
                        <span className="nour-tile-title">الصلاة على النبي</span>
                        <span className="nour-tile-meta">
                            {salawatToday ? `${ar(salawatToday)} مرة النهاردة` : 'عدّاد وفضل الصلاة على النبي'}
                        </span>
                    </span>
                    <span className="nour-tile-go" aria-hidden="true">←</span>
                </Link>
            </div>

            {todayTotal || state.rounds ? (
            <section className="nour-panel">
                <p className="nour-panel-title">النهاردة</p>
                <div className="nour-stats">
                    <div className="nour-stat">
                        <span className="nour-stat-n">{show(state.day[4] ?? 0)}</span>
                        <span className="nour-stat-l">استغفار</span>
                    </div>
                    <div className="nour-stat">
                        <span className="nour-stat-n">{show(state.day[5] ?? 0)}</span>
                        <span className="nour-stat-l">صلاة على النبي</span>
                    </div>
                    <div className="nour-stat">
                        <span className="nour-stat-n">{show(todayTotal)}</span>
                        <span className="nour-stat-l">إجمالي النهاردة</span>
                    </div>
                    <div className="nour-stat">
                        <span className="nour-stat-n">{show(state.rounds)}</span>
                        <span className="nour-stat-l">دورات مكتملة</span>
                    </div>
                </div>
            </section>
            ) : (
                <p className="nour-day-empty">لسه مفيش عدّ النهاردة. افتح السبحة أو الاستغفار وابدأ.</p>
            )}

            <section className="nour-dedication">
                <p className="nour-dedication-text">هذا الموقع صدقة جارية عن عبدالله عزت ووالدته، رحمة الله عليها</p>
            </section>

            <section className="nour-panel nour-home-contact">
                <p className="nour-panel-title">تواصل معنا</p>
                <p className="nour-contact-line">لو عندك سؤال أو ملاحظة، أو حابب تطبيق زي ده لمشروعك، كلمنا.</p>
                <div className="nour-actions">
                    <a className="nour-btn" href="https://wa.me/201026823510" target="_blank" rel="noreferrer">
                        واتساب
                    </a>
                    <a className="nour-btn ghost nour-home-tel" href="tel:+201026823510" dir="ltr">
                        01026823510
                    </a>
                </div>
            </section>

            <section className="nour-quiet">
                <p className="nour-quiet-title">ابدأ من هنا</p>
                <p className="nour-quiet-text">
                    افتح المصحف واقرأ من السورة اللي وقفت عندها، أو خد باب أذكار واحد من أذكار الصباح والمساء،
                    أو افتح السبحة وعدّ على راحتك. كل اللي بتعمله بيتحفظ لوحده.
                </p>
            </section>
            <p className="nour-watermark">تصميم: عبدالله عزت</p>
        </>
    );
}
