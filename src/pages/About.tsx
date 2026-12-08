import React from 'react';
import { ar, categories, dhikr, surahs, totalAdhkar, totalVerses } from '../lib';

export function About() {
    return (
        <>
            <h2 className="nour-h2">عن التطبيق</h2>
            <p className="nour-sub">أمنة · مصحف وأذكار وسبحة</p>

            <section className="nour-panel">
                <p className="nour-panel-title">اللي جوه التطبيق</p>
                <div className="nour-facts">
                    <div className="nour-fact"><span>{ar(surahs.length)} سورة</span><span>المصحف كامل</span></div>
                    <div className="nour-fact"><span>{ar(totalVerses)} آية</span><span>بالرسم العثماني</span></div>
                    <div className="nour-fact"><span>{ar(categories.length)} باب</span><span>أذكار وأدعية</span></div>
                    <div className="nour-fact"><span>{ar(totalAdhkar)} ذكر</span><span>بعدّاد لكل ذكر</span></div>
                    <div className="nour-fact"><span>{ar(dhikr.tasbih.length)} صيغة</span><span>في السبحة</span></div>
                </div>
            </section>

            <h3 className="nour-h3">صاحب الموقع</h3>
            <p className="nour-owner">عبدالله عزت</p>
            <p className="nour-dedication-text">هذا الموقع صدقة جارية عن عبدالله عزت ووالدته، رحمة الله عليها</p>

            <h3 className="nour-h3">مصادر النصوص</h3>
            <ul className="nour-bullets">
                <li>نص القرآن بالرسم العثماني (مصحف المدينة، رواية حفص) من واجهة Quran.com، ومقارَن آية بآية مع نص مشروع تنزيل: ٦٢٣٦ آية متطابقة، والفرق في ٥ آيات بس في رسم الهمزة والوصل، من غير أي اختلاف في الكلمات.</li>
                <li>الأذكار والأدعية من كتاب «حصن المسلم» للشيخ سعيد بن علي بن وهف القحطاني، منسوخة من نسخته الرقمية على hisnmuslim.com، بالنص كما هو مع عدد التكرار.</li>
                <li>السبحة فيها صيغ التسبيح والاستغفار والصلاة على النبي المعروفة، وكل صيغة ليها هدف افتراضي تقدر تغيّره.</li>
                <li>التفسير: «التفسير الميسر» الصادر عن مجمع الملك فهد لطباعة المصحف الشريف، إصدار V1.0.0، مأخوذ من موسوعة القرآن الكريم QuranEnc.com، وبيتحمّل مرة واحدة لكل سورة ويفضل محفوظ بعد كده. شروط المصدر بتسمح بإعادة النشر بشرط عدم التعديل وذكر المصدر ورقم الإصدار، وده اللي مكتوب تحت كل تفسير.</li>
                <li>تلاوة القرآن من تسجيلات موقع everyayah.com، آية آية، بصوت مشاري العفاسي وعبد الباسط عبد الصمد (مرتّل ومجوّد) والمنشاوي والحصري والسديس وياسر الدوسري والمعيقلي. التلاوة بتشتغل من غير يوتيوب وبتكمّل والشاشة مقفولة، بس محتاجة نت.</li>
            </ul>

            <h3 className="nour-h3">ملاحظات</h3>
            <ul className="nour-bullets">
                <li>كل النصوص جوه التطبيق نفسه، مش بتتحمّل من النت وقت القراءة، فالتقليب سريع.</li>
                <li>العدّادات وعلامات القراءة بتتحفظ على الجهاز اللي بتفتح منه. من «الإعدادات» تقدر تنزّل نسخة احتياطية أو تنسخ كود، وترجّعها على أي موبايل تاني.</li>
                <li>حجم الخط والورد اليومي كلهم جوه التطبيق، وشغالين من غير نت.</li>
                <li>الملف مفتوح مجانًا ومن غير أي اشتراك أو إعلانات.</li>
            </ul>

            <p className="nour-note">لو لقيت أي غلطة في نص، قول عليها فورًا وهي تتصلح.</p>

            <h3 className="nour-h3">للتواصل</h3>
            <p className="nour-contact">
                <a className="nour-contact-number" href="tel:+201026823510" dir="ltr">01026823510</a>
            </p>
            <p className="nour-contact-line">لو حابب تطبيق زي ده لمشروعك، كلمنا على الرقم ده</p>
        </>
    );
}
