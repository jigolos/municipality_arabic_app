import { useRef, useState } from "react";
import { useData } from "../context/DataContext";
import { formatNumber } from "../utils/format";
import { SectionBlock, StatCard } from "./Primitives";
import { DownloadIcon, UploadIcon, EditIcon, TrashIcon, PlusIcon } from "./Icons";

export default function SettingsView() {
  const {
    data,
    appSettings,
    dataQuality,
    exportData,
    importData,
    resetDemoData,
    addDistrict,
    updateDistrict,
    removeDistrict
  } = useData();
  const fileInputRef = useRef(null);
  const [newDistrict, setNewDistrict] = useState("");
  const [editingDistrict, setEditingDistrict] = useState("");
  const [editingValue, setEditingValue] = useState("");

  function onSelectFile(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => importData(String(reader.result || ""));
    reader.readAsText(file, "utf-8");
    event.target.value = "";
  }

  function submitDistrict(event) {
    event.preventDefault();
    const saved = addDistrict(newDistrict);
    if (saved) {
      setNewDistrict("");
    }
  }

  function saveEdit(oldName) {
    const saved = updateDistrict(oldName, editingValue);
    if (saved) {
      setEditingDistrict("");
      setEditingValue("");
    }
  }

  return (
    <div className="stack-xl">
      <div className="stats-grid four">
        <StatCard title="ملفات المواطنين" value={data.citizens.length} subtitle="سجلات فردية كاملة" tone="teal" />
        <StatCard title="الأسر" value={data.households.length} subtitle="أسر وعناوين" tone="blue" />
        <StatCard title="العقارات" value={data.properties.length} subtitle="ملفات ملكية وإشغال" tone="purple" />
        <StatCard title="المؤسسات" value={data.businesses.length} subtitle="رخص ومتابعة نشاط" tone="amber" />
      </div>

      <SectionBlock title="النسخ الاحتياطي والاستيراد" subtitle="حافظ على نسخة قابلة للنقل أو الأرشفة">
        <div className="settings-actions">
          <button className="primary-button" onClick={exportData}>
            <DownloadIcon />
            <span>تنزيل نسخة احتياطية JSON</span>
          </button>

          <button className="secondary-button" onClick={() => fileInputRef.current?.click()}>
            <UploadIcon />
            <span>استيراد ملف بيانات</span>
          </button>

          <input ref={fileInputRef} type="file" accept="application/json" hidden onChange={onSelectFile} />
        </div>

        <div className="tip-box">
          <strong>كيف تستخدم هذه الصفحة؟</strong>
          <p>نزّل نسخة JSON من بيانات البلدية بشكل دوري. يمكنك لاحقاً استيراد الملف نفسه على جهاز آخر أو بعد إعادة تثبيت التطبيق.</p>
        </div>
      </SectionBlock>

      <div className="two-column-grid">
        <SectionBlock title="إدارة الأحياء" subtitle="أضف أو عدّل قائمة الأحياء التي تظهر في النماذج والفلاتر">
          <form onSubmit={submitDistrict} className="settings-inline-form">
            <input
              value={newDistrict}
              onChange={(event) => setNewDistrict(event.target.value)}
              placeholder="اسم حي جديد"
            />
            <button type="submit" className="primary-button">
              <PlusIcon />
              <span>إضافة حي</span>
            </button>
          </form>

          <div className="stack-md">
            {appSettings.districts.length ? (
              appSettings.districts.map((district) => (
                <div key={district} className="settings-item-row">
                  {editingDistrict === district ? (
                    <>
                      <input value={editingValue} onChange={(event) => setEditingValue(event.target.value)} />
                      <div className="row-actions">
                        <button type="button" className="primary-button" onClick={() => saveEdit(district)}>
                          حفظ
                        </button>
                        <button
                          type="button"
                          className="ghost-button"
                          onClick={() => {
                            setEditingDistrict("");
                            setEditingValue("");
                          }}
                        >
                          إلغاء
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      <strong>{district}</strong>
                      <div className="row-actions">
                        <button
                          type="button"
                          className="icon-button"
                          onClick={() => {
                            setEditingDistrict(district);
                            setEditingValue(district);
                          }}
                          aria-label="تعديل الحي"
                        >
                          <EditIcon />
                        </button>
                        <button
                          type="button"
                          className="icon-button danger"
                          onClick={() => window.confirm("هل تريد حذف هذا الحي من القائمة؟") && removeDistrict(district)}
                          aria-label="حذف الحي"
                        >
                          <TrashIcon />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))
            ) : (
              <div className="empty-state">
                <strong>لا توجد أحياء بعد</strong>
                <p>أضف أول حي ليظهر في نماذج المواطنين والأسر والعقارات والمؤسسات.</p>
              </div>
            )}
          </div>
        </SectionBlock>

        <SectionBlock title="جودة البيانات الحالية" subtitle="مؤشرات سريعة قبل مشاركة البيانات أو أرشفتها">
          <div className="stack-md">
            <div className="list-card compact">
              <span>ملفات سكان ناقصة</span>
              <strong>{formatNumber(dataQuality.incompleteCitizens)}</strong>
            </div>
            <div className="list-card compact">
              <span>مواطنون بلا ربط أسري</span>
              <strong>{formatNumber(dataQuality.citizensWithoutHousehold)}</strong>
            </div>
            <div className="list-card compact">
              <span>عقارات متأخرة ضريبياً</span>
              <strong>{formatNumber(dataQuality.propertiesWithTaxIssues)}</strong>
            </div>
            <div className="list-card compact">
              <span>مؤسسات قيد الترخيص</span>
              <strong>{formatNumber(dataQuality.businessesPendingLicense)}</strong>
            </div>
          </div>
        </SectionBlock>
      </div>

      <div className="two-column-grid">
        <SectionBlock title="إدارة البيانات التجريبية" subtitle="مفيد أثناء العرض أو التجربة الأولى">
          <div className="stack-md">
            <p className="muted">يمكنك استعادة بيانات المثال إذا أردت تجربة الواجهة بسرعة، لكن التطبيق يبدأ الآن فارغاً بشكل افتراضي.</p>
            <button className="danger-button" onClick={() => window.confirm("هل تريد استعادة البيانات التجريبية؟") && resetDemoData()}>
              استعادة البيانات التجريبية
            </button>
          </div>
        </SectionBlock>

        <SectionBlock title="ملخص البيانات الحالية" subtitle="أرقام سريعة تساعد على التحقق من سلامة الاستيراد">
          <div className="summary-grid">
            <div className="summary-box">
              <span>ملفات مرتبطة بأسر</span>
              <strong>{formatNumber(data.citizens.filter((citizen) => citizen.householdId).length)}</strong>
            </div>
            <div className="summary-box">
              <span>العقارات المنتظمة ضريبياً</span>
              <strong>{formatNumber(data.properties.filter((property) => property.taxStatus === "منتظم").length)}</strong>
            </div>
            <div className="summary-box">
              <span>المؤسسات النشطة</span>
              <strong>{formatNumber(data.businesses.filter((business) => business.status === "نشط").length)}</strong>
            </div>
            <div className="summary-box">
              <span>عدد الأحياء المتاحة</span>
              <strong>{formatNumber(appSettings.districts.length)}</strong>
            </div>
          </div>
        </SectionBlock>
      </div>
    </div>
  );
}
