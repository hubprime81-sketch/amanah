import React from 'react';

export function SaveButton({ on, onToggle }: { on: boolean; onToggle: () => void }) {
    return (
        <button
            type="button"
            className={`nour-save${on ? ' is-on' : ''}`}
            onClick={onToggle}
            aria-pressed={on}
            aria-label={on ? 'إزالة من المحفوظات' : 'حفظ في المحفوظات'}
        >
            {on ? 'محفوظ ✓' : 'حفظ'}
        </button>
    );
}
