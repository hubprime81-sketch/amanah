import React from 'react';
import { bumpSalawat, readSalawatToday } from '../store';
import { todayKey } from '../lib';

const DISMISS_KEY = 'nour.salawatNudge.v1';

/* تنبيه جوه التطبيق بس: بيظهر لما تفتح التطبيق وانت لسه مصليتش على النبي النهاردة */
export function SalawatNudge({ suppress }: { suppress?: boolean }) {
    const [hidden, setHidden] = React.useState(true);
    const [thanks, setThanks] = React.useState(false);

    React.useEffect(() => {
        let dismissed = '';
        try {
            dismissed = window.localStorage.getItem(DISMISS_KEY) || '';
        } catch {
            /* التخزين مقفول */
        }
        setHidden(dismissed === todayKey() || readSalawatToday() > 0);
    }, []);

    if (suppress || hidden) return null;

    return (
        <div className="nour-nudge" role="status">
            <span className="nour-nudge-t">{thanks ? 'صلّى الله عليه وسلّم ✓' : 'صلّ على النبي ﷺ'}</span>
            {thanks ? null : (
                <button
                    type="button"
                    className="nour-nudge-go"
                    onClick={() => {
                        bumpSalawat();
                        setThanks(true);
                        window.setTimeout(() => setHidden(true), 1800);
                    }}
                >
                    صلّ
                </button>
            )}
            <button
                type="button"
                className="nour-nudge-x"
                aria-label="إغلاق التنبيه للنهاردة"
                onClick={() => {
                    try {
                        window.localStorage.setItem(DISMISS_KEY, todayKey());
                    } catch {
                        /* التخزين مقفول */
                    }
                    setHidden(true);
                }}
            >
                ×
            </button>
        </div>
    );
}
