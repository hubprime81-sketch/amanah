import React, { useState } from 'react';
import { BackLink } from '../components/Counter';
import { Lecture, SHAARAWI, SHAARAWI_CHANNEL, TAJWEED, TAJWEED_CHANNEL } from '../data/lectures';

type Props = {
    title: string;
    sub: string;
    intro: string;
    items: Lecture[];
    channel: string;
};

function LectureList({ title, sub, intro, items, channel }: Props) {
    const [openId, setOpenId] = useState<string | null>(null);

    return (
        <>
            <BackLink to="/">الرئيسية</BackLink>
            <h2 className="nour-h2">{title}</h2>
            <p className="nour-sub">{sub}</p>
            <p className="nour-note">{intro}</p>

            <div className="nour-videos">
                {items.map((item) => {
                    const open = openId === item.id;
                    return (
                        <article key={item.id} className="nour-video">
                            {open ? (
                                <div className="nour-video-frame">
                                    <iframe
                                        src={`https://www.youtube.com/embed/${item.youtube}?autoplay=1&rel=0`}
                                        title={item.title}
                                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                        allowFullScreen
                                    />
                                </div>
                            ) : (
                                <button
                                    type="button"
                                    className="nour-video-cover"
                                    onClick={() => setOpenId(item.id)}
                                    aria-label={`تشغيل ${item.title}`}
                                >
                                    <img
                                        src={`https://i.ytimg.com/vi/${item.youtube}/hqdefault.jpg`}
                                        alt=""
                                        loading="lazy"
                                    />
                                    <span className="nour-video-play">▶</span>
                                </button>
                            )}

                            <div className="nour-video-body">
                                <p className="nour-video-title">{item.title}</p>
                                <p className="nour-video-note">{item.note}</p>
                                <a
                                    className="nour-video-ext"
                                    href={`https://www.youtube.com/watch?v=${item.youtube}`}
                                    target="_blank"
                                    rel="noreferrer"
                                >
                                    شوفه على يوتيوب
                                </a>
                            </div>
                        </article>
                    );
                })}
            </div>

            <p className="nour-note">
                كل المقاطع من {channel} على يوتيوب، وبتتشاف من جوه التطبيق. مفيش أي مقطع محمّل عندنا ولا مرفوع على
                سيرفرنا.
            </p>
        </>
    );
}

export function Shaarawi() {
    return (
        <LectureList
            title="تفسير الشعراوي"
            sub="خواطر الإمام محمد متولي الشعراوي في تفسير القرآن"
            intro="مقاطع مختارة من تفسير الشيخ، مرتبة بالسور. اختار مقطع يفتح مكانه."
            items={SHAARAWI}
            channel={SHAARAWI_CHANNEL}
        />
    );
}

export function Tajweed() {
    return (
        <LectureList
            title="تعليم التجويد"
            sub="أحكام التلاوة مع الشيخ أحمد عامر"
            intro="سلسلة أحكام التلاوة من أولها، وبعدها برنامج اقرأ كتابك. ابدأ من الحلقة ١ وامشي بالترتيب."
            items={TAJWEED}
            channel={TAJWEED_CHANNEL}
        />
    );
}
