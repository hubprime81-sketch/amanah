import React from 'react';

const base = { width: 22, height: 22, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true };

export function IconBook() {
    return (
        <svg {...base}>
            <path d="M12 6.6C10.2 5.4 8 4.8 5.5 4.8v12c2.5 0 4.7.6 6.5 1.8 1.8-1.2 4-1.8 6.5-1.8v-12c-2.5 0-4.7.6-6.5 1.8Z" />
            <path d="M12 6.6v12" />
        </svg>
    );
}

export function IconList() {
    return (
        <svg {...base}>
            <path d="M4 7h11M4 12h16M4 17h9" />
            <circle cx="19" cy="7" r="1.1" fill="currentColor" stroke="none" />
            <circle cx="17" cy="17" r="1.1" fill="currentColor" stroke="none" />
        </svg>
    );
}

export function IconStar() {
    return (
        <svg {...base}>
            <rect x="6.2" y="6.2" width="11.6" height="11.6" rx="1.2" />
            <rect x="6.2" y="6.2" width="11.6" height="11.6" rx="1.2" transform="rotate(45 12 12)" />
        </svg>
    );
}

export function IconBeads() {
    return (
        <svg {...base}>
            <circle cx="19" cy="11" r="1.35" />
            <circle cx="16.95" cy="15.95" r="1.35" />
            <circle cx="12" cy="18" r="1.35" />
            <circle cx="7.05" cy="15.95" r="1.35" />
            <circle cx="5" cy="11" r="1.35" />
            <circle cx="7.05" cy="6.05" r="1.35" />
            <circle cx="12" cy="4" r="1.35" />
            <circle cx="16.95" cy="6.05" r="1.35" />
            <path d="M12 18v2.6" />
            <circle cx="12" cy="22" r="1.1" fill="currentColor" stroke="none" />
        </svg>
    );
}

export function IconHome() {
    return (
        <svg {...base}>
            <path d="M4 10.6 12 4l8 6.6V20a1 1 0 0 1-1 1h-4.4v-6.2H9.4V21H5a1 1 0 0 1-1-1Z" />
        </svg>
    );
}

export function IconPrayer() {
    return (
        <svg {...base}>
            <path d="M4 20h16" />
            <path d="M6 20v-4.4a2.4 2.4 0 0 1 2.4-2.4h7.2A2.4 2.4 0 0 1 18 15.6V20" />
            <path d="M12 13.2V9.4" />
            <path d="M9.4 9.4h5.2" />
            <path d="M12 6.6a1.2 1.2 0 1 0 0-2.4 1.2 1.2 0 0 0 0 2.4Z" />
        </svg>
    );
}

export function IconVideo() {
    return (
        <svg {...base}>
            <rect x="3.2" y="6.4" width="12.6" height="11.2" rx="2.4" />
            <path d="M15.8 11.2l4.2-2.6v6.8l-4.2-2.6Z" />
        </svg>
    );
}

export function IconBack() {
    return (
        <svg {...base} width={18} height={18}>
            <path d="M9 6l6 6-6 6" />
        </svg>
    );
}

export function IconGear() {
    return (
        <svg {...base} width={20} height={20}>
            <circle cx="12" cy="12" r="3.2" />
            <path d="M12 3.4v2.3M12 18.3v2.3M3.4 12h2.3M18.3 12h2.3M6.6 6.6 8.2 8.2M15.8 15.8l1.6 1.6M17.4 6.6l-1.6 1.6M8.2 15.8l-1.6 1.6" />
        </svg>
    );
}

export function IconShare() {
    return (
        <svg {...base} width={16} height={16}>
            <path d="M12 3.4v10.8" />
            <path d="M8.5 6.9 12 3.4l3.5 3.5" />
            <path d="M5.6 13.4v5.1c0 .9.7 1.5 1.5 1.5h9.8c.8 0 1.5-.6 1.5-1.5v-5.1" />
        </svg>
    );
}

export function IconCompass() {
    return (
        <svg {...base}>
            <circle cx="12" cy="12" r="8.2" />
            <path d="M15.4 8.6 13.6 13.6 8.6 15.4l1.8-5z" />
        </svg>
    );
}

export function IconHeart() {
    return (
        <svg {...base}>
            <path d="M12 20s-7.2-4.3-7.2-9.3A4.2 4.2 0 0 1 12 8.1a4.2 4.2 0 0 1 7.2 2.6C19.2 15.7 12 20 12 20z" />
        </svg>
    );
}

export function IconRuqyah() {
    return (
        <svg {...base}>
            <path d="M12 3.6 5.6 6v6.2c0 4 2.7 7.3 6.4 8.2 3.7-.9 6.4-4.2 6.4-8.2V6L12 3.6Z" />
            <path d="M14.7 8.5a3.7 3.7 0 1 0 0 7 4.4 4.4 0 0 1 0-7Z" />
        </svg>
    );
}

export function IconShaarawi() {
    return (
        <svg {...base}>
            <rect x="3.2" y="5.8" width="17.6" height="12.4" rx="2.6" />
            <path d="M10.1 9.5 14.7 12l-4.6 2.5z" fill="currentColor" stroke="none" />
        </svg>
    );
}

export function IconAmer() {
    return (
        <svg {...base}>
            <path d="M6.2 5.4h6.2c1.1 0 2 .9 2 2v11.2H8.2c-1.1 0-2-.9-2-2V5.4Z" />
            <path d="M14.4 8.6h1.6c1.1 0 2 .9 2 2v8H14.4" />
            <path d="M8.8 9.2h3.2M8.8 12h3.2" />
        </svg>
    );
}

export function IconTajweed() {
    return (
        <svg {...base}>
            <path d="M6.4 9.8c3-2.4 8.2-2.4 11.2 0" />
            <path d="M5 13.4c0 3.1 2.5 5.6 5.6 5.6h2.8c2.7 0 4.9-1.7 5.6-4" />
            <circle cx="12" cy="5.4" r="1.25" fill="currentColor" stroke="none" />
        </svg>
    );
}
