// دروس الشيخ أحمد عامر من قناته الرسمية «Ahmed Amer - الشيخ أحمد عامر».
// كل معرّف متأكدين منه من يوتيوب نفسه (oEmbed رجع 200 واسم القناة مطابق).

export type AmerVideo = {
    n: number;
    youtube: string;
    title: string;
    mins?: string;
};

export const AMER_CHANNEL = 'Ahmed Amer - الشيخ أحمد عامر';

export const AMER_AHKAM: AmerVideo[] = [
    { n: 1, youtube: 'FyM59ynA4xs', title: 'الفاتحة — من الآية ١ إلى ٧', mins: '12:14' },
    { n: 2, youtube: 'g6iEhiz40uc', title: 'البقرة — من الآية ١ إلى ٥', mins: '8:38' },
    { n: 3, youtube: 'vXH2SLuBxZQ', title: 'البقرة — من الآية ٦ إلى ١٢', mins: '8:37' },
    { n: 4, youtube: 'bLsDj7l60SQ', title: 'البقرة — من الآية ١٣ إلى ١٦', mins: '3:23' },
    { n: 5, youtube: 'dG9Ubcg3OTQ', title: 'البقرة — من الآية ١٧ إلى ٢٠', mins: '4:33' },
    { n: 6, youtube: '8hz0qFx3XIg', title: 'البقرة — من الآية ٢١ إلى ٢٤', mins: '2:32' },
    { n: 7, youtube: 'tbXJZWwwIsY', title: 'البقرة — من الآية ٢٥ إلى ٢٦', mins: '5:20' },
    { n: 8, youtube: 'tOCpMf5ugiM', title: 'البقرة — من الآية ٢٧ إلى ٢٩', mins: '4:05' },
    { n: 9, youtube: 'ihsWeQC78iQ', title: 'البقرة — من الآية ٣٠ إلى ٣٣', mins: '4:05' },
    { n: 10, youtube: 'JnAWn0hM2GU', title: 'البقرة — من الآية ٣٤ إلى ٣٧', mins: '2:37' },
];

export const AMER_IQRA: AmerVideo[] = [
    { n: 1, youtube: 'N7CdYMkgWS4', title: 'مقدمة البرنامج', mins: '28:26' },
    { n: 2, youtube: 'Gwe3-xpLgmM', title: 'الفاتحة — من الآية ١ إلى ٧', mins: '30:34' },
    { n: 3, youtube: 'd--SOOVVvLA', title: 'البقرة — من الآية ١ إلى ٥', mins: '30:06' },
    { n: 4, youtube: 'bYp5d5VavRc', title: 'البقرة — من الآية ١ إلى ٥' },
    { n: 5, youtube: 'fcel914g8DQ', title: 'البقرة — من الآية ٦ إلى ١٢', mins: '32:11' },
];
