import React, { useRef, useState } from 'react';
import { Link } from '../platform';
import { BackLink } from '../components/Counter';
import { FONT_STEPS, backupCode, downloadBackup, restoreBackup, restoreFromCode, useFontStep } from '../prefs';
import { setSoundEnabled, soundEnabled } from '../sound';

export function Settings() {
    const { step, setStep } = useFontStep();
    const [message, setMessage] = useState('');
    const [soundOn, setSoundOn] = useState(() => soundEnabled());
    const [code, setCode] = useState('');
    const fileInput = useRef<HTMLInputElement | null>(null);

    const done = (text: string, reload = false) => {
        setMessage(text);
        if (reload) window.setTimeout(() => window.location.reload(), 900);
    };

    const handleDownload = () => {
        try {
            downloadBackup();
            done('النسخة نزلت على الموبايل. حطها في مكان آمن.');
        } catch {
            done('معرفناش ننزّل النسخة. جرّب من متصفح تاني.');
        }
    };

    const handleCopyCode = async () => {
        try {
            const text = backupCode();
            await navigator.clipboard.writeText(text);
            done('الكود اتنسخ. ابعته لنفسك على واتساب وخلّيه معاك.');
        } catch {
            done('معرفناش ننسخ. استخدم «نزّل نسخة» بدالها.');
        }
    };

    const handleFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files && event.target.files[0];
        if (!file) return;
        try {
            const text = await file.text();
            const count = restoreBackup(text);
            done(count ? `تم. رجعنا ${count} حاجة زي ما كانت.` : 'الملف مفيهوش حاجة نرجعها.', true);
        } catch {
            done('الملف مش نسخة من أمنة.');
        }
        if (fileInput.current) fileInput.current.value = '';
    };

    const handleCode = () => {
        try {
            const count = restoreFromCode(code);
            done(count ? `تم. رجعنا ${count} حاجة زي ما كانت.` : 'الكود مفيهوش حاجة نرجعها.', true);
        } catch {
            done('الكود مش مظبوط. اتأكد إنه بيبدأ بـ AMNA1.');
        }
    };

    return (
        <>
            <BackLink to="/">الرئيسية</BackLink>
            <h2 className="nour-h2">الإعدادات</h2>

            <section className="nour-panel">
                <p className="nour-panel-title">حجم الخط</p>
                <div className="nour-chips">
                    {FONT_STEPS.map((item) => (
                        <button
                            key={item.step}
                            type="button"
                            className={`nour-chip${step === item.step ? ' is-on' : ''}`}
                            aria-pressed={step === item.step}
                            onClick={() => setStep(item.step)}
                        >
                            {item.label}
                        </button>
                    ))}
                </div>
                <p className="nour-panel-note">بيأثر على المصحف والأذكار، وبيتحفظ لوحده.</p>
            </section>

            <section className="nour-panel">
                <p className="nour-panel-title">صوت الأزرار</p>
                <div className="nour-chips">
                    <button
                        type="button"
                        className={`nour-chip${soundOn ? ' is-on' : ''}`}
                        aria-pressed={soundOn}
                        onClick={() => {
                            setSoundOn(true);
                            setSoundEnabled(true);
                        }}
                    >
                        مفتوح
                    </button>
                    <button
                        type="button"
                        className={`nour-chip${!soundOn ? ' is-on' : ''}`}
                        aria-pressed={!soundOn}
                        onClick={() => {
                            setSoundOn(false);
                            setSoundEnabled(false);
                        }}
                    >
                        مقفول
                    </button>
                </div>
                <p className="nour-panel-note">
                    لما تدوس على أي قسم أو تبويب، أمنة بتنطق اسمه. الترحيب بيشتغل أول مرة في كل جلسة.
                </p>
            </section>

            <section className="nour-panel">
                <p className="nour-panel-title">نسخة احتياطية</p>
                <p className="nour-panel-note">
                    علامات القراءة والعدّادات محفوظة على الموبايل. خد نسخة قبل ما تغيّر الموبايل أو تمسح بيانات المتصفح.
                </p>
                <div className="nour-actions">
                    <button type="button" className="nour-btn" onClick={handleDownload}>
                        نزّل نسخة
                    </button>
                    <button type="button" className="nour-btn ghost" onClick={handleCopyCode}>
                        انسخ كود النسخة
                    </button>
                </div>

                <label className="nour-file">
                    <input ref={fileInput} type="file" accept="application/json,.json" onChange={handleFile} />
                    <span>استرجع من ملف</span>
                </label>

                <details className="nour-details">
                    <summary>استرجع بكود</summary>
                    <textarea
                        className="nour-textarea"
                        value={code}
                        onChange={(event) => setCode(event.target.value)}
                        placeholder="AMNA1...."
                        dir="ltr"
                        aria-label="كود النسخة"
                    />
                    <button type="button" className="nour-btn" onClick={handleCode} disabled={!code.trim()}>
                        استرجع الكود
                    </button>
                </details>

                {message ? (
                    <p className="nour-note" role="status">
                        {message}
                    </p>
                ) : null}
            </section>

            <section className="nour-panel">
                <p className="nour-panel-title">حاجات تانية</p>
                <div className="nour-list">
                    <Link to="/saved" className="nour-row">
                        <span className="nour-row-n">★</span>
                        <span className="nour-row-t">
                            <span className="nour-row-name">المحفوظات</span>
                            <span className="nour-row-meta">الآيات والأذكار والاستغفار اللي حفظتها</span>
                        </span>
                        <span className="nour-row-arrow">←</span>
                    </Link>
                    <Link to="/ruqyah" className="nour-row">
                        <span className="nour-row-n">✦</span>
                        <span className="nour-row-t">
                            <span className="nour-row-name">الرقية الشرعية</span>
                            <span className="nour-row-meta">آيات وأدعية من القرآن والصحيحين</span>
                        </span>
                        <span className="nour-row-arrow">←</span>
                    </Link>
                    <Link to="/stats" className="nour-row">
                        <span className="nour-row-n">▤</span>
                        <span className="nour-row-t">
                            <span className="nour-row-name">الإحصائيات</span>
                            <span className="nour-row-meta">أرقام الجهاز ده بس، من غير تتبّع</span>
                        </span>
                        <span className="nour-row-arrow">←</span>
                    </Link>
                    <Link to="/about" className="nour-row">
                        <span className="nour-row-n">؟</span>
                        <span className="nour-row-t">
                            <span className="nour-row-name">عن التطبيق والمصادر</span>
                            <span className="nour-row-meta">مين عمل التطبيق ومن فين النصوص</span>
                        </span>
                        <span className="nour-row-arrow">←</span>
                    </Link>
                </div>
            </section>
        </>
    );
}
