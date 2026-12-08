import React, { createContext, useContext, useEffect, useState } from 'react';

/* A tiny stand-in for the File runtime, so the same app also runs as a plain
   static site on any host (GitHub Pages, Netlify, Cloudflare Pages). */

const HASH_MODE = !window.location.hostname.includes('instinct');

const readPath = (): string => {
    const hash = window.location.hash;
    if (HASH_MODE && hash.startsWith('#/')) return hash.slice(1);
    return window.location.pathname || '/';
};

type RouterValue = { pathname: string; push: (to: string) => void };
const RouterCtx = createContext<RouterValue>({ pathname: '/', push: () => {} });

export function FileRouter({ children }: { children: React.ReactNode }) {
    const [pathname, setPathname] = useState(readPath);
    useEffect(() => {
        const onChange = () => setPathname(readPath());
        window.addEventListener('popstate', onChange);
        window.addEventListener('hashchange', onChange);
        return () => {
            window.removeEventListener('popstate', onChange);
            window.removeEventListener('hashchange', onChange);
        };
    }, []);
    const push = (to: string) => {
        if (HASH_MODE) {
            window.location.hash = `#${to}`;
            setPathname(to);
        } else {
            window.history.pushState({}, '', to);
            setPathname(to);
        }
        window.scrollTo(0, 0);
    };
    return <RouterCtx.Provider value={{ pathname, push }}>{children}</RouterCtx.Provider>;
}

export function useLocation() {
    const { pathname } = useContext(RouterCtx);
    return { pathname };
}

type LinkProps = { to: string; className?: string; children: React.ReactNode; onClick?: () => void; ariaLabel?: string };

export function Link({ to, className, children, onClick, ariaLabel }: LinkProps) {
    const { push } = useContext(RouterCtx);
    return (
        <a
            href={HASH_MODE ? `#${to}` : to}
            className={className}
            aria-label={ariaLabel}
            onClick={(event) => {
                event.preventDefault();
                if (onClick) onClick();
                push(to);
            }}
        >
            {children}
        </a>
    );
}

export function NavLink({
    to,
    end,
    className,
    children,
    ariaLabel,
    title,
    onClick,
}: {
    to: string;
    end?: boolean;
    className?: string;
    children: React.ReactNode;
    ariaLabel?: string;
    title?: string;
    onClick?: () => void;
}) {
    const { pathname, push } = useContext(RouterCtx);
    const active = end ? pathname === to : pathname === to || pathname.startsWith(`${to}/`);
    return (
        <a
            href={HASH_MODE ? `#${to}` : to}
            className={[className, active ? 'is-active' : ''].filter(Boolean).join(' ')}
            aria-current={active ? 'page' : undefined}
            aria-label={ariaLabel}
            title={title}
            onClick={(event) => {
                event.preventDefault();
                if (onClick) onClick();
                push(to);
            }}
        >
            {children}
        </a>
    );
}

export function FileCard({
    children,
    className,
    lang,
    dir,
}: {
    children: React.ReactNode;
    className?: string;
    lang?: string;
    dir?: 'rtl' | 'ltr';
}) {
    return (
        <div className={className} lang={lang} dir={dir}>
            {children}
        </div>
    );
}

export function useLocalState<T>(key: string, initial: T): [T, (value: T) => void, { ready: boolean }] {
    const [value, setValue] = useState<T>(() => {
        try {
            const raw = window.localStorage.getItem(key);
            return raw ? (JSON.parse(raw) as T) : initial;
        } catch {
            return initial;
        }
    });
    const write = (next: T) => {
        setValue(next);
        try {
            window.localStorage.setItem(key, JSON.stringify(next));
        } catch {
            /* private mode, or a sandboxed frame */
        }
    };
    return [value, write, { ready: true }];
}
