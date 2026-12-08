import React, { useState } from 'react';
import { Link } from '../platform';
import { ar, categories, categoryById, normalize } from '../lib';
import { PageHeader } from '../components/PageHeader';

const QUICK = ['c27', 'c28', 'c1', 'c25', 'c129', 'c107'];

export function Adhkar() {
    const [query, setQuery] = useState('');
    const needle = normalize(query);
    const list = needle
        ? categories.filter((category) => normalize(category.title).includes(needle) || category.items.some((item) => normalize(item.t).includes(needle)))
        : categories;
    const quick = QUICK.map((id) => categoryById(id)).filter(Boolean);

    return (
        <>
            <PageHeader image="header-adhkar.png" title="الأذكار والأدعية" />
            <input
                className="nour-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="دوّر على باب أو على ذكر معيّن"
                aria-label="بحث في الأذكار"
                dir="rtl"
            />

            {!needle ? (
                <div className="nour-chips nour-chips-wrap">
                    {quick.map((category) => (
                        <Link key={category!.id} to={`/adhkar/${category!.id}`} className="nour-chip">
                            {category!.title}
                        </Link>
                    ))}
                </div>
            ) : null}

            <p className="nour-sub">{ar(list.length)} باب</p>
            <div className="nour-list">
                {list.map((category) => (
                    <Link key={category.id} to={`/adhkar/${category.id}`} className="nour-row">
                        <span className="nour-row-t">
                            <span className="nour-row-name">{category.title}</span>
                            <span className="nour-row-meta">{ar(category.items.length)} ذكر</span>
                        </span>
                        <span className="nour-row-arrow">←</span>
                    </Link>
                ))}
                {!list.length ? <p className="nour-empty">مفيش باب فيه الكلمة دي. جرّب كلمة أقصر.</p> : null}
            </div>
            <p className="nour-note">الأذكار والأدعية من كتاب «حصن المسلم» للشيخ سعيد بن علي بن وهف القحطاني، بالنص كما هو.</p>
        </>
    );
}
