import React, { useState } from 'react';
import { BackLink } from '../components/Counter';
import { Link } from '../platform';
import { ar } from '../lib';
import { AMER_AHKAM, AMER_CHANNEL, AMER_IQRA, AmerVideo } from '../data/amer';

function VideoItem({ video, open, onOpen }: { video: AmerVideo; open: boolean; onOpen: () => void }) {
    return (
        <div className="nour-lesson">
            <button type="button" className="nour-lesson-open" onClick={onOpen} aria-expanded={open}>
                <span className="nour-lesson-play" aria-hidden="true">
                    {open ? '×' : '▶'}
                </span>
                <span className="nour-lesson-text">
                    <span className="nour-lesson-t">
                        الحلقة {ar(video.n)}: {video.title}
                    </span>
                    <span className="nour-lesson-m">{video.mins ? `${AMER_CHANNEL} · ${video.mins}` : AMER_CHANNEL}</span>
                </span>
            </button>
            {open ? (
                <div className="nour-lesson-frame">
                    <iframe
                        src={`https://www.youtube.com/embed/${video.youtube}?autoplay=1&rel=0`}
                        title={`الحلقة ${video.n}`}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                    />
                </div>
            ) : null}
        </div>
    );
}

export function Amer() {
    const [openVideo, setOpenVideo] = useState<string | null>(null);
    const toggle = (id: string) => setOpenVideo(openVideo === id ? null : id);

    return (
        <>
            <BackLink to="/">الرئيسية</BackLink>
            <h2 className="nour-h2">الشيخ أحمد عامر</h2>
            <p className="nour-sub">أحكام التلاوة وبرنامج اقرأ كتابك، من قناته الرسمية</p>

            <p className="nour-note">
                القسم ده لوحده، وهو مش بديل لدورة التجويد. هنا الشيخ بيقرأ الآيات ويشرح الأحكام اللي فيها آية آية،
                مش دروس مرتبة بالمواضيع. لو عايز مسار متدرج بالمراحل، افتح «دورة التجويد».
            </p>

            <Link to="/tajweed" className="nour-course-link">
                <span className="nour-course-link-t">دورة التجويد — د. أيمن سويد</span>
                <span className="nour-course-link-s">ست مراحل مرتبة، وأمثلة قرآنية، وتقدّم بيتحفظ</span>
            </Link>

            <h3 className="nour-hd-chapter">سلسلة أحكام التلاوة</h3>
            <p className="nour-note">الشيخ بيقرأ الآيات ويقف على أحكام التجويد فيها، من أول الفاتحة.</p>
            {AMER_AHKAM.map((video) => (
                <VideoItem key={video.youtube} video={video} open={openVideo === video.youtube} onOpen={() => toggle(video.youtube)} />
            ))}

            <h3 className="nour-hd-chapter">برنامج اقرأ كتابك</h3>
            <p className="nour-note">حلقات أطول، تصحيح تلاوة وتطبيق عملي على الآيات.</p>
            {AMER_IQRA.map((video) => (
                <VideoItem key={video.youtube} video={video} open={openVideo === video.youtube} onOpen={() => toggle(video.youtube)} />
            ))}

            <p className="nour-note">
                كل المقاطع من قناة {AMER_CHANNEL} على يوتيوب، وبتتشاف من جوه التطبيق. مفيش أي مقطع محمّل عندنا.
            </p>
        </>
    );
}
