import React from 'react';
import { createRoot } from 'react-dom/client';
import { FileRouter } from './platform';
import { App } from './App';
import './style.css';
import { watchUpdates } from './update';

createRoot(document.getElementById('root')!).render(<FileRouter><App /></FileRouter>);

/* شاشة البداية تختفي أول ما التطبيق يظهر */
requestAnimationFrame(() => {
    const splash = document.getElementById('splash');
    if (splash) splash.remove();
});

/* التطبيق لما يتحط على الشاشة الرئيسية، وبنشوف لو فيه نسخة جديدة */
watchUpdates();
