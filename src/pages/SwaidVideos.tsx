import React, { useState } from 'react';
import { BackLink } from '../components/Counter';
import { Link } from '../platform';
import { ar } from '../lib';
import { SWAID_CHANNEL, SWAID_CLIPS, SWAID_PLAYLIST, SWAID_SERIES, SwaidVideo } from '../data/swaidVideos';

function VideoItem({ video, open, onOpen }: { video: SwaidVideo; open: boolean; onOpen: () => void }) {
    return (
        <div className="nour-lesson">
            <button type="button" className="nour-lesson-open" onClick={onOpen} aria-expanded={open}>
                <span className="nour-lesson-play" aria-hidden="true">
                    {open ? '×' : '▶'}
                </span>
                <span className="nour-lesson-text">
                    <span className="nour-lesson-t">{video.title}</span>
                    <span className="nour-lesson-m">الحلقة {ar(video.n)} · {video.mins}</span>
                </span>
            </button>
            {open ? (
                <div className="nour-lesson-frame">
                    <iframe
                        src={`https://www.youtube.com/embed/${video.youtube}?autoplay=1&rel=0`}
                        title={video.title}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                    />
                </div>
            ) : null}
        </div>
    );
}

export function SwaidVideos() {
    const [openVideo, setOpenVideo] = useState<string | null>(null);
    const toggle = (id: string) => setOpenVideo(openVideo === id ? null : id);

    return (
        <>
            <BackLink to="/">الرئيسية</BackLink>
            <h2 className="nour-h2">فيديوهات الشيخ أيمن سويد</h2>
            <p className="nour-sub">شرح كتاب التجويد المصور، {ar(SWAID_SERIES.length)} حلقة بالترتيب</p>

            <p className="nour-note">
                دي القائمة الكاملة لوحدها، من غير ترتيب المراحل. لو عايز تمشي في مسار متدرج، افتح «دورة التجويد».
            </p>

            <Link to="/tajweed" className="nour-course-link">
                <span className="nour-course-link-t">دورة التجويد — ست مراحل</span>
                <span className="nour-course-link-s">نفس الدروس مرتبة، ومعاها أمثلة من القرآن وتقدّم بيتحفظ</span>
            </Link>

            {SWAID_SERIES.map((video) => (
                <VideoItem key={video.youtube} video={video} open={openVideo === video.youtube} onOpen={() => toggle(video.youtube)} />
            ))}

            <h3 className="nour-hd-chapter">دقائق في التجويد</h3>
            <p className="nour-note">حلقات قصيرة من نفس القناة في التفخيم والترقيق وإخفاء الميم.</p>
            {SWAID_CLIPS.map((video) => (
                <VideoItem key={video.youtube} video={video} open={openVideo === video.youtube} onOpen={() => toggle(video.youtube)} />
            ))}

            <p className="nour-note">
                كل الفيديوهات من قناة {SWAID_CHANNEL} على يوتيوب، وبتتشاف من جوه التطبيق. مفيش أي مقطع محمّل عندنا.
            </p>
            <p className="nour-note">
                <a className="nour-video-ext" href={SWAID_PLAYLIST} target="_blank" rel="noreferrer">
                    قائمة التشغيل الأصلية على يوتيوب
                </a>
            </p>
        </>
    );
}
