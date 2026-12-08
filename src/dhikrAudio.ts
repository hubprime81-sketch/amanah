import { useEffect, useState } from 'react';
import { stopUiSound } from './sound';

const BASE = ((import.meta as any).env && (import.meta as any).env.BASE_URL) || '/';

/**
 * The recordings that ship with the app, under audio/adhkar/.
 * Numbers follow the recording script: 01–08 صباح, 09–16 مساء (same texts,
 * evening wording), 17–21 نوم, 22–23 استغفار, 24–26 صلاة على النبي, 27–30 أدعية.
 */

/** أذكار الصباح والمساء — الصيغة الصباحية. */
const MORNING: Record<string, string> = {
    '75': '01.mp3',
    '76': '02.mp3',
    '79': '03.mp3',
    '80': '04.mp3',
    '81': '05.mp3',
    '82': '06.mp3',
    '86': '07.mp3',
    '87': '08.mp3',
};

/** نفس الأذكار بصيغة المساء. */
const EVENING: Record<string, string> = {
    '75': '09.mp3',
    '76': '10.mp3',
    '79': '11.mp3',
    '80': '12.mp3',
    '81': '13.mp3',
    '82': '14.mp3',
    '86': '15.mp3',
    '87': '16.mp3',
    '89': '37.mp3',
    '90': '38.mp3',
};

/** أذكار ما بتختلفش بين الصباح والمساء (الدفعة التانية). */
const ANY_TIME_EXTRA: Record<string, string> = {
    '77': '31.mp3',
    '78': '32.mp3',
    '83': '33.mp3',
    '84': '34.mp3',
    '85': '35.mp3',
    '88': '36.mp3',
    '91': '39.mp3',
    '92': '40.mp3',
    '93': '41.mp3',
    '94': '42.mp3',
    '95': '43.mp3',
    '96': '44.mp3',
    '97': '45.mp3',
    '98': '46.mp3',
    '104': '47.mp3',
    '105': '48.mp3',
    '106': '49.mp3',
    '107': '50.mp3',
    '108': '51.mp3',
    '109': '52.mp3',
    '111': '54.mp3',
    '1': '55.mp3',
    '2': '56.mp3',
    '3': '57.mp3',
    '4': '58.mp3',
    '66': '59.mp3',
    '67': '60.mp3',
    '68': '61.mp3',
    '69': '62.mp3',
    '70': '63.mp3',
    '71': '64.mp3',
    '72': '65.mp3',
    '73': '66.mp3',
    '121': '67.mp3',
    '123': '68.mp3',
    '124': '69.mp3',
    '125': '70.mp3',
    '137': '71.mp3',
};

/** الدفعة التالتة (تسجيلات ٧٢–٢٨٦) — كل باب بقى له تسجيل. */
const BATCH3: Record<string, string> = {
    '248': '72.mp3',
    '249': '73.mp3',
    '250': '74.mp3',
    '251': '75.mp3',
    '252': '76.mp3',
    '253': '77.mp3',
    '219': '78.mp3',
    '220': '79.mp3',
    '221': '80.mp3',
    '222': '81.mp3',
    '223': '82.mp3',
    '254': '83.mp3',
    '255': '84.mp3',
    '256': '85.mp3',
    '257': '86.mp3',
    '258': '87.mp3',
    '259': '88.mp3',
    '260': '89.mp3',
    '261': '90.mp3',
    '262': '91.mp3',
    '263': '92.mp3',
    '264': '93.mp3',
    '265': '94.mp3',
    '140': '95.mp3',
    '206': '96.mp3',
    '207': '97.mp3',
    '208': '98.mp3',
    '209': '99.mp3',
    '10': '100.mp3',
    '11': '101.mp3',
    '12': '102.mp3',
    '13': '103.mp3',
    '14': '104.mp3',
    '15': '105.mp3',
    '16': '106.mp3',
    '17': '107.mp3',
    '18': '108.mp3',
    '19': '109.mp3',
    '20': '110.mp3',
    '21': '111.mp3',
    '24': '112.mp3',
    '26': '113.mp3',
    '5': '114.mp3',
    '6': '115.mp3',
    '7': '116.mp3',
    '8': '117.mp3',
    '9': '118.mp3',
    '27': '119.mp3',
    '28': '120.mp3',
    '29': '121.mp3',
    '30': '122.mp3',
    '31': '123.mp3',
    '32': '124.mp3',
    '33': '125.mp3',
    '34': '126.mp3',
    '35': '127.mp3',
    '36': '128.mp3',
    '37': '129.mp3',
    '38': '130.mp3',
    '39': '131.mp3',
    '40': '132.mp3',
    '41': '133.mp3',
    '42': '134.mp3',
    '43': '135.mp3',
    '44': '136.mp3',
    '45': '137.mp3',
    '46': '138.mp3',
    '47': '139.mp3',
    '48': '140.mp3',
    '49': '141.mp3',
    '50': '142.mp3',
    '51': '143.mp3',
    '52': '144.mp3',
    '55': '145.mp3',
    '56': '146.mp3',
    '57': '147.mp3',
    '58': '148.mp3',
    '59': '149.mp3',
    '60': '150.mp3',
    '61': '151.mp3',
    '62': '152.mp3',
    '63': '153.mp3',
    '64': '154.mp3',
    '65': '155.mp3',
    '74': '156.mp3',
    '112': '157.mp3',
    '113': '158.mp3',
    '114': '159.mp3',
    '115': '160.mp3',
    '116': '161.mp3',
    '117': '162.mp3',
    '118': '163.mp3',
    '119': '164.mp3',
    '126': '165.mp3',
    '127': '166.mp3',
    '128': '167.mp3',
    '129': '168.mp3',
    '130': '169.mp3',
    '131': '170.mp3',
    '132': '171.mp3',
    '133': '172.mp3',
    '134': '173.mp3',
    '135': '174.mp3',
    '138': '175.mp3',
    '141': '176.mp3',
    '142': '177.mp3',
    '143': '178.mp3',
    '144': '179.mp3',
    '145': '180.mp3',
    '146': '181.mp3',
    '147': '182.mp3',
    '148': '183.mp3',
    '149': '184.mp3',
    '150': '185.mp3',
    '151': '186.mp3',
    '152': '187.mp3',
    '153': '188.mp3',
    '154': '189.mp3',
    '155': '190.mp3',
    '156': '191.mp3',
    '157': '192.mp3',
    '158': '193.mp3',
    '159': '194.mp3',
    '160': '195.mp3',
    '161': '196.mp3',
    '162': '197.mp3',
    '163': '198.mp3',
    '164': '199.mp3',
    '165': '200.mp3',
    '166': '201.mp3',
    '167': '202.mp3',
    '168': '203.mp3',
    '169': '204.mp3',
    '170': '205.mp3',
    '171': '206.mp3',
    '172': '207.mp3',
    '173': '208.mp3',
    '174': '209.mp3',
    '175': '210.mp3',
    '176': '211.mp3',
    '177': '212.mp3',
    '178': '213.mp3',
    '179': '214.mp3',
    '180': '215.mp3',
    '181': '216.mp3',
    '182': '217.mp3',
    '183': '218.mp3',
    '184': '219.mp3',
    '185': '220.mp3',
    '186': '221.mp3',
    '187': '222.mp3',
    '188': '223.mp3',
    '189': '224.mp3',
    '190': '225.mp3',
    '191': '226.mp3',
    '192': '227.mp3',
    '193': '228.mp3',
    '194': '229.mp3',
    '195': '230.mp3',
    '196': '231.mp3',
    '197': '232.mp3',
    '198': '233.mp3',
    '199': '234.mp3',
    '200': '235.mp3',
    '201': '236.mp3',
    '202': '237.mp3',
    '203': '238.mp3',
    '204': '239.mp3',
    '205': '240.mp3',
    '210': '241.mp3',
    '211': '242.mp3',
    '212': '243.mp3',
    '213': '244.mp3',
    '214': '245.mp3',
    '215': '246.mp3',
    '216': '247.mp3',
    '217': '248.mp3',
    '218': '249.mp3',
    '224': '250.mp3',
    '225': '251.mp3',
    '226': '252.mp3',
    '227': '253.mp3',
    '228': '254.mp3',
    '229': '255.mp3',
    '230': '256.mp3',
    '231': '257.mp3',
    '232': '258.mp3',
    '233': '259.mp3',
    '234': '260.mp3',
    '235': '261.mp3',
    '236': '262.mp3',
    '237': '263.mp3',
    '238': '264.mp3',
    '239': '265.mp3',
    '240': '266.mp3',
    '241': '267.mp3',
    '242': '268.mp3',
    '243': '269.mp3',
    '244': '270.mp3',
    '245': '271.mp3',
    '246': '272.mp3',
    '247': '273.mp3',
    '266': '274.mp3',
    '267': '275.mp3',
    '22': '276.mp3',
    '22b': '277.mp3',
    '23': '278.mp3',
    '25': '279.mp3',
    'tasbih-1': '280.mp3',
    'tasbih-2': '281.mp3',
    'tasbih-3': '282.mp3',
    'tasbih-4': '283.mp3',
    'tasbih-5': '284.mp3',
    'tasbih-6': '285.mp3',
    'tasbih-7': '286.mp3',
};

/** أذكار ما بتختلفش بين الصباح والمساء. */
const ANY_TIME: Record<string, string> = {
    ...ANY_TIME_EXTRA,
    ...BATCH3,
    '99': '17.mp3',
    '100': '18.mp3',
    '101': '19.mp3',
    '102': '20.mp3',
    '103': '21.mp3',
    'ist-1': '22.mp3',
    'ist-2': '23.mp3',
    '53': '24.mp3',
    '54': '25.mp3',
    'sal-1': '26.mp3',
    '120': '27.mp3',
    '122': '28.mp3',
    '136': '29.mp3',
    '139': '30.mp3',
};

/**
 * نصوص مش دعاء أصلاً (زي «يقرأ سورة السجدة والملك») فمفيش لها تسجيل،
 * وبنخفي مكان الزرار بدل ما نكتب «قريبًا» على حاجة مش هتتسجل.
 */
export const NO_AUDIO: Set<string> = new Set(['110']);

/** من العصر تقريبًا لآخر الليل يشغّل صيغة المساء، وباقي اليوم الصباحية. */
function isEveningNow(): boolean {
    const hour = new Date().getHours();
    return hour >= 15 || hour < 4;
}

function fileNameFor(id: string | number): string | undefined {
    const key = String(id);
    if (ANY_TIME[key]) return ANY_TIME[key];
    return isEveningNow() ? EVENING[key] : MORNING[key];
}

export function dhikrAudioUrl(id: string | number): string | undefined {
    const file = fileNameFor(id);
    if (!file) return undefined;
    return `${BASE}audio/adhkar/${file}`;
}

export function hasDhikrAudio(id: string | number): boolean {
    return Boolean(fileNameFor(id));
}

let element: HTMLAudioElement | null = null;
let currentKey: string | null = null;
let currentProblem: string | null = null;
const listeners = new Set<() => void>();

function emit() {
    listeners.forEach((fn) => fn());
}

function stop() {
    if (element) {
        element.pause();
        try {
            element.currentTime = 0;
        } catch {
            /* nothing to rewind */
        }
    }
    currentKey = null;
    emit();
}

/** Plays one dhikr recording; tapping the same one again stops it. */
export function toggleDhikrAudio(id: string | number): void {
    const url = dhikrAudioUrl(id);
    if (!url) return;
    const key = String(id);
    if (currentKey === key) {
        stop();
        return;
    }
    if (!element) {
        element = new Audio();
        element.preload = 'none';
        element.addEventListener('ended', () => {
            currentKey = null;
            emit();
        });
        element.addEventListener('error', () => {
            currentProblem = 'التسجيل مش بيتحمّل';
            currentKey = null;
            emit();
        });
    }
    try {
        const absolute = new URL(url, document.baseURI).href;
        if (element.src !== absolute) element.src = absolute;
    } catch {
        element.src = url;
    }
    currentProblem = null;
    try {
        element.currentTime = 0;
    } catch {
        /* fresh element */
    }
    stopUiSound();
    const started = element.play();
    if (started && typeof started.catch === 'function') {
        started.catch(() => {
            currentProblem = 'المتصفح منع التشغيل، دوس تاني';
            currentKey = null;
            emit();
        });
    }
    currentKey = key;
    emit();
}

export function stopDhikrAudio(): void {
    if (currentKey) stop();
}

/** The id currently playing, or null. */
export function usePlayingDhikr(): { playingId: string | null; problem: string | null } {
    const [state, setState] = useState({ playingId: currentKey, problem: currentProblem });
    useEffect(() => {
        const update = () => setState({ playingId: currentKey, problem: currentProblem });
        listeners.add(update);
        update();
        return () => {
            listeners.delete(update);
        };
    }, []);
    return state;
}
