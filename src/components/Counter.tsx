import React from 'react';
import { Link } from '../platform';
import { ar } from '../lib';

type Props = { value: number; target: number; onTap: () => void; caption?: string };

export function Counter({ value, target, onTap, caption }: Props) {
    const ratio = target > 0 ? Math.min(1, value / target) : 0;
    const radius = 46;
    const circumference = 2 * Math.PI * radius;
    return (
        <div className="nour-count">
            <button type="button" className="nour-count-btn" onClick={onTap} aria-label="عدّ">
                <svg className="nour-count-ring" viewBox="0 0 100 100" aria-hidden="true">
                    <circle cx="50" cy="50" r={radius} fill="none" stroke="var(--nour-gold-2)" strokeWidth="2" />
                    <circle
                        cx="50"
                        cy="50"
                        r={radius}
                        fill="none"
                        stroke="var(--nour-gold)"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                        strokeDasharray={circumference}
                        strokeDashoffset={circumference * (1 - ratio)}
                        transform="rotate(-90 50 50)"
                    />
                </svg>
                {value === 0 ? (
                    <span className="nour-count-start">ابدأ</span>
                ) : (
                    <span className="nour-count-num">{ar(value)}</span>
                )}
                <span className="nour-count-cap">{caption ?? `من ${ar(target)}`}</span>
            </button>
        </div>
    );
}

export function BackLink({ to, children }: { to: string; children: React.ReactNode }) {
    return (
        <Link to={to} className="nour-back">
            <span className="nour-back-arrow">→</span>
            {children}
        </Link>
    );
}
