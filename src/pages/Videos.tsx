import React, { useState } from 'react';
import { Link } from '../platform';
import { VIDEOS } from '../data/videos';
import { PageHeader } from '../components/PageHeader';

const BASE = ((import.meta as any).env && (import.meta as any).env.BASE_URL) || '/';

export function Videos() {
    const [openId, setOpenId] = useState<string | null>(null);

    return (
        <>
            <PageHeader image="header-videos.png" title="فيديوهات" />
            <p className="nour-sub">مقاطع قصيرة، بتشتغل جوه التطبيق من غير ما تسيبه</p>

            {!VIDEOS.length ? (
                <p className="nour-empty">مفيش فيديوهات لسه. أول ما تنزل هتلاقيها هنا.</p>
            ) : (
                <div className="nour-videos">
                    {VIDEOS.map((video) => {
                        const open = openId === video.id;
                        return (
                            <article key={video.id} className="nour-video">
                                {open && video.youtube ? (
                                    <div className="nour-video-frame">
                                        <iframe
                                            src={`https://www.youtube.com/embed/${video.youtube}?autoplay=1&rel=0`}
                                            title={video.title}
                                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                            allowFullScreen
                                        />
                                    </div>
                                ) : (
                                    <button
                                        type="button"
                                        className="nour-video-cover"
                                        onClick={() => setOpenId(video.id)}
                                        disabled={!video.youtube}
                                        aria-label={`تشغيل ${video.title}`}
                                    >
                                        {video.youtube ? (
                                            <img
                                                src={`https://i.ytimg.com/vi/${video.youtube}/hqdefault.jpg`}
                                                alt=""
                                                loading="lazy"
                                            />
                                        ) : null}
                                        <span className="nour-video-play">▶</span>
                                    </button>
                                )}

                                <div className="nour-video-body">
                                    <p className="nour-video-title">{video.title}</p>
                                    {video.note ? <p className="nour-video-note">{video.note}</p> : null}
                                    {video.youtube ? (
                                        <a
                                            className="nour-video-ext"
                                            href={`https://www.youtube.com/watch?v=${video.youtube}`}
                                            target="_blank"
                                            rel="noreferrer"
                                        >
                                            شوفه على يوتيوب
                                        </a>
                                    ) : null}
                                    {video.download ? (
                                        <a
                                            className="nour-btn ghost nour-video-dl"
                                            href={`${BASE}downloads/${video.download}`}
                                            download
                                        >
                                            تحميل{video.size ? ` · ${video.size}` : ''}
                                        </a>
                                    ) : null}
                                </div>
                            </article>
                        );
                    })}
                </div>
            )}

            <p className="nour-note">
                المقاطع بتتشاف من يوتيوب، ومش بتتحمّل من الموقع غير لو فيه نسخة صغيرة عندنا. لو حبيت تنزّل مقطع، استخدم
                زرار التحميل اللي تحت الفيديو.
            </p>
            <div className="nour-actions">
                <Link to="/" className="nour-btn ghost">الرئيسية</Link>
            </div>
        </>
    );
}
