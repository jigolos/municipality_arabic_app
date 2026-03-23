import { MenuIcon, MoonIcon, SearchIcon, SunIcon } from "./Icons";
import { useData } from "../context/DataContext";

const titles = {
  dashboard: "لوحة التحكم",
  citizens: "سجل السكان",
  households: "سجل الأسر",
  properties: "إدارة العقارات",
  businesses: "إدارة المؤسسات",
  reports: "التقارير والتحليل",
  settings: "الإعدادات والنسخ الاحتياطي"
};

const descriptions = {
  dashboard: "ملخص شامل لحالة البيانات داخل البلدية مع مؤشرات سريعة ونشاطات حديثة.",
  citizens: "بحث وإضافة وتعديل ملفات المواطنين مع بيانات شخصية وسكنية واجتماعية.",
  households: "تنظيم الأسر حسب الحي والعنوان والوضع الاقتصادي والسكني.",
  properties: "ربط المواطنين بعقاراتهم ومتابعة الوضع الضريبي والإشغال.",
  businesses: "إدارة المؤسسات والمحلات والرخص وحالة النشاط داخل القرية.",
  reports: "تحليل التوزيع السكاني والعمر والجنس والأحياء والقطاعات.",
  settings: "تنزيل نسخة احتياطية، استيراد البيانات، وإعادة تعبئة بيانات تجريبية."
};

export default function Header({ activeView, onMenu }) {
  const { theme, setTheme, data } = useData();

  return (
    <header className="page-header">
      <div className="header-main">
        <button className="icon-button mobile-only" onClick={onMenu} aria-label="فتح القائمة">
          <MenuIcon />
        </button>
        <div>
          <h1>{titles[activeView]}</h1>
          <p>{descriptions[activeView]}</p>
        </div>
      </div>

      <div className="header-actions">
        <div className="header-pill">
          <SearchIcon />
          <span>{data.citizens.length} ملف سكاني داخل النظام</span>
        </div>
        <button
          className="icon-button"
          onClick={() => setTheme(theme === "light" ? "dark" : "light")}
          aria-label="تبديل النمط"
          title="تبديل النمط"
        >
          {theme === "light" ? <MoonIcon /> : <SunIcon />}
        </button>
      </div>
    </header>
  );
}
