// كل الفيديوهات من قناة واحدة رسمية: «د. أيمن سويد Dr. Ayman Swaid» (@dr.aymanswaid).
// السلسلة الأساسية «شرح كتاب التجويد المصور» ٣٩ حلقة، وكل معرّف متأكدين منه من يوتيوب (oEmbed 200).

export type SwaidVideo = {
    n: number;
    youtube: string;
    title: string;
    mins: string;
};

export const SWAID_CHANNEL = 'د. أيمن سويد Dr. Ayman Swaid';
export const SWAID_PLAYLIST = 'https://www.youtube.com/playlist?list=PLJi21Zen45zQ-p3e38-Wb94LhDKIZ7sac';

export const SWAID_SERIES: SwaidVideo[] = [
    { n: 1, youtube: 'H6WTnSZ6G-0', title: 'مقدمة في علم التجويد', mins: '22:39' },
    { n: 2, youtube: 'ChtM254qsdU', title: 'مقدمة في علم التجويد — تابع', mins: '13:29' },
    { n: 3, youtube: 'Es_a0IGHofc', title: 'باب مخارج الحروف — الجوف', mins: '16:10' },
    { n: 4, youtube: '2BFpfzbBBVo', title: 'باب مخارج الحروف — الحلق', mins: '14:09' },
    { n: 5, youtube: 'vwaWWcV0Z5M', title: 'باب مخارج الحروف — اللسان', mins: '36:34' },
    { n: 6, youtube: '8zIZQkaySyQ', title: 'باب مخارج الحروف — اللسان، تابع', mins: '18:00' },
    { n: 7, youtube: 'aYO2mrrHqPo', title: 'باب صفات الحروف — الصفات المتضادة', mins: '18:28' },
    { n: 8, youtube: '5q5rI3qBLx0', title: 'الشدة والرخاوة والبينية', mins: '29:28' },
    { n: 9, youtube: 'AZSlZoUfS9Y', title: 'قياس أزمنة الحروف الساكنة والمتحركة', mins: '35:15' },
    { n: 10, youtube: 'xh_MHe1YOdA', title: 'الاستعلاء والاستفال', mins: '31:16' },
    { n: 11, youtube: 'MTkmsbjK0Tc', title: 'حكم الألف واللام والراء', mins: '44:17' },
    { n: 12, youtube: 'Ydo53V1V1V8', title: 'الإطباق والانفتاح', mins: '14:56' },
    { n: 13, youtube: 'KgotHP9a7-o', title: 'القلقلة', mins: '35:04' },
    { n: 14, youtube: 'Y7Y7g3GIl7Y', title: 'نصائح لأهل القرآن الكريم', mins: '22:59' },
    { n: 15, youtube: 'OJDGrpOFyw8', title: 'صفة اللين', mins: '31:11' },
    { n: 16, youtube: 'I3-IOD49WgE', title: 'الغنة من حيث كونها صفة', mins: '20:16' },
    { n: 17, youtube: '_2RZIEq0t6s', title: 'أبرز الأخطاء عند نطق حروف الهجاء', mins: '30:56' },
    { n: 18, youtube: '-LxbHpJs9bw', title: 'إتمام الحركات', mins: '27:38' },
    { n: 19, youtube: 'tOW9ZVAI0eU', title: 'باب الوقف والابتداء', mins: '31:17' },
    { n: 20, youtube: 'bteuCHz-mRM', title: 'باب الوقف والابتداء — تنبيهات', mins: '36:45' },
    { n: 21, youtube: 'KvIwlbpMWIs', title: 'مقدمة القسم الثاني من الدورة', mins: '28:33' },
    { n: 22, youtube: 'Z9hDuv7DYMQ', title: 'الحرفان الملتقيان', mins: '34:39' },
    { n: 23, youtube: 'LMtDtKjEAzI', title: 'الحرفان المتقاربان', mins: '18:49' },
    { n: 24, youtube: 'gyrtmirqn_M', title: 'أحكام الميم الساكنة — الإدغام والإخفاء والإظهار', mins: '30:39' },
    { n: 25, youtube: 'LYOO-6f3s0U', title: 'أحكام النون الساكنة والتنوين', mins: '27:52' },
    { n: 26, youtube: '1mydlMCh9eg', title: 'أحكام النون الساكنة والتنوين — الإخفاء', mins: '31:13' },
    { n: 27, youtube: '3tL5YYdjnTw', title: 'المدود — تعريف المد', mins: '29:47' },
    { n: 28, youtube: 'bfbB-YxuDpw', title: 'قياس أزمنة المدود', mins: '15:55' },
    { n: 29, youtube: 'd_W1cbLbwM0', title: 'المد الطبيعي', mins: '25:32' },
    { n: 30, youtube: 'VVoZxsr8uiQ', title: 'المد الجائز المنفصل', mins: '21:46' },
    { n: 31, youtube: '5za4w-bg6-U', title: 'الحروف المقطّعة في القرآن', mins: '19:04' },
    { n: 32, youtube: 'JWjyU5irlF4', title: 'الحروف المقطّعة — تابع', mins: '22:17' },
    { n: 33, youtube: 'lbDV5QSj_vY', title: 'المد العارض للسكون ومد اللين', mins: '26:12' },
    { n: 34, youtube: '1P32Jelgu0A', title: 'قاعدة أقوى السببين', mins: '40:06' },
    { n: 35, youtube: 'MEuYX35zBEc', title: 'التقاء الحرفين الساكنين بكلمة وكلمتين', mins: '16:56' },
    { n: 36, youtube: 'hLbqfHzw_kI', title: 'أبحاث متفرقة — الإمالة والنبر', mins: '23:26' },
    { n: 37, youtube: 'qBWCZZWsz7I', title: 'كلمات قرآنية لها وضع خاص على رواية حفص', mins: '33:04' },
    { n: 38, youtube: '9MS2pHBYU_s', title: 'الرَّوم والإشمام', mins: '15:45' },
    { n: 39, youtube: 'QBa2UXeN-TE', title: 'ما لا يدخله الرَّوم ولا الإشمام', mins: '17:41' },
];

export const SWAID_CLIPS: SwaidVideo[] = [
    { n: 9, youtube: 'EXVzAIud19M', title: 'مراتب التفخيم في بعض الكلمات القرآنية', mins: '9:36' },
    { n: 10, youtube: 'JJYoRNduPMY', title: 'كيفية تخليص المرقق عن المفخم', mins: '1:38' },
    { n: 11, youtube: 'F8hIFLOJTrA', title: 'كيفية إخفاء الميم الساكنة', mins: '10:32' },
];
