import {
  DashboardIcon,
  CitizensIcon,
  HouseholdIcon,
  PropertyIcon,
  BusinessIcon,
  ReportsIcon,
  SettingsIcon,
  CloseIcon
} from "./Icons";

const items = [
  { key: "dashboard", label: "لوحة التحكم", icon: DashboardIcon },
  { key: "citizens", label: "السكان", icon: CitizensIcon },
  { key: "households", label: "الأسر", icon: HouseholdIcon },
  { key: "properties", label: "العقارات", icon: PropertyIcon },
  { key: "businesses", label: "المؤسسات", icon: BusinessIcon },
  { key: "reports", label: "التقارير", icon: ReportsIcon },
  { key: "settings", label: "الإعدادات", icon: SettingsIcon }
];

export default function Sidebar({ activeView, setActiveView, open, setOpen }) {
  return (
    <>
      <aside className={`sidebar ${open ? "open" : ""}`}>
        <div className="brand">
          <div className="brand-mark">
            <img src="/municipality-mark.svg" alt="شعار البلدية" />
          </div>
          <div>
            <strong>منصة البلدية</strong>
            <span>إدارة داخلية للبيانات والسجلات</span>
          </div>
          <button className="icon-button sidebar-close" onClick={() => setOpen(false)} aria-label="إغلاق القائمة">
            <CloseIcon />
          </button>
        </div>

        <nav className="sidebar-nav">
          {items.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              className={`nav-item ${activeView === key ? "active" : ""}`}
              onClick={() => {
                setActiveView(key);
                setOpen(false);
              }}
            >
              <Icon />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <p>مصمم ليتناسب مع بلدية صغيرة باللغة العربية ومن دون تعقيد تقني.</p>
        </div>
      </aside>
      {open ? <button className="sidebar-backdrop" onClick={() => setOpen(false)} aria-label="إغلاق القائمة" /> : null}
    </>
  );
}
