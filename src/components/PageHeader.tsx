import React from 'react';

const BASE = ((import.meta as any).env && (import.meta as any).env.BASE_URL) || '/';

type Props = {
    image: string;
    title: string;
};

/* صورة رأس الصفحة، والعنوان فوقها. الصور داكنة عشان الكلام يبان عليها. */
export function PageHeader({ image, title }: Props) {
    return (
        <section className="nour-page-header">
            <img src={`${BASE}images/${image}`} alt="" aria-hidden="true" loading="eager" decoding="async" />
            <div className="nour-page-header-text">
                <h2 className="nour-h2">{title}</h2>
            </div>
        </section>
    );
}
