import { useMemo, useState } from "react";
import { useData } from "../context/DataContext";
import { economicOptions, housingOptions } from "../data/options";
import { formatNumber, fullCitizenName } from "../utils/format";
import { Badge, EmptyState, SectionBlock } from "./Primitives";
import Modal from "./Modal";
import { EditIcon, PlusIcon, SearchIcon, TrashIcon } from "./Icons";

const initialHousehold = {
  familyName: "",
  headCitizenId: "",
  district: "",
  addressLine: "",
  phone: "",
  economicStatus: "متوسط",
  housingStatus: "مالك",
  notes: ""
};

function InputField({ label, children }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
    </label>
  );
}

export default function HouseholdsView() {
  const { data, appSettings, upsertHousehold, removeHousehold } = useData();
  const [query, setQuery] = useState("");
  const [districtFilter, setDistrictFilter] = useState("الكل");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingHousehold, setEditingHousehold] = useState(null);
  const [form, setForm] = useState(initialHousehold);

  const rows = useMemo(() => {
    return data.households
      .map((household) => {
        const members = data.citizens.filter((citizen) => citizen.householdId === household.id);
        const head = data.citizens.find((citizen) => citizen.id === household.headCitizenId);
        return {
          ...household,
          membersCount: members.length,
          headName: head ? fullCitizenName(head) : "غير محدد"
        };
      })
      .filter((household) => {
        const text = `${household.familyName} ${household.addressLine} ${household.phone} ${household.headName}`.toLowerCase();
        const matchesQuery = text.includes(query.toLowerCase());
        const matchesDistrict = districtFilter === "الكل" || household.district === districtFilter;
        return matchesQuery && matchesDistrict;
      });
  }, [data.citizens, data.households, districtFilter, query]);

  function openCreate() {
    setEditingHousehold(null);
    setForm(initialHousehold);
    setModalOpen(true);
  }

  function openEdit(item) {
    setEditingHousehold(item);
    setForm({ ...initialHousehold, ...item });
    setModalOpen(true);
  }

  function handleSubmit(event) {
    event.preventDefault();
    const saved = upsertHousehold({ ...editingHousehold, ...form }, editingHousehold?.id || null);
    if (saved) {
      setModalOpen(false);
    }
  }

  return (
    <div className="stack-lg">
      <SectionBlock
        title="سجل الأسر"
        subtitle="إدارة العائلات وربطها برؤساء الأسر والعناوين والوضع الاقتصادي"
        actions={
          <button className="primary-button" onClick={openCreate}>
            <PlusIcon />
            <span>إضافة أسرة</span>
          </button>
        }
      >
        <div className="toolbar">
          <div className="search-box">
            <SearchIcon />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="ابحث باسم الأسرة أو رب الأسرة أو العنوان" />
          </div>
          <div className="toolbar-filters">
            <select value={districtFilter} onChange={(event) => setDistrictFilter(event.target.value)}>
              <option value="الكل">الحي: الكل</option>
              {appSettings.districts.map((district) => (
                <option key={district} value={district}>
                  {district}
                </option>
              ))}
            </select>
          </div>
        </div>

        {rows.length ? (
          <div className="table-shell">
            <table className="data-table">
              <thead>
                <tr>
                  <th>اسم الأسرة</th>
                  <th>رب الأسرة</th>
                  <th>الحي</th>
                  <th>عدد الأفراد</th>
                  <th>الوضع الاقتصادي</th>
                  <th>السكن</th>
                  <th>إجراءات</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((household) => (
                  <tr key={household.id}>
                    <td>
                      <strong>{household.familyName}</strong>
                      <small>{household.addressLine}</small>
                    </td>
                    <td>{household.headName}</td>
                    <td>{household.district}</td>
                    <td>{formatNumber(household.membersCount)}</td>
                    <td>
                      <Badge tone={household.economicStatus === "بحاجة إلى متابعة" ? "danger" : "info"}>
                        {household.economicStatus}
                      </Badge>
                    </td>
                    <td>{household.housingStatus}</td>
                    <td>
                      <div className="row-actions">
                        <button className="icon-button" onClick={() => openEdit(household)} aria-label="تعديل">
                          <EditIcon />
                        </button>
                        <button
                          className="icon-button danger"
                          onClick={() => {
                            if (window.confirm("هل تريد حذف هذه الأسرة؟")) removeHousehold(household.id);
                          }}
                          aria-label="حذف"
                        >
                          <TrashIcon />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState title="لا توجد أسر مطابقة" description="أضف أسرة جديدة أو غيّر معايير البحث." />
        )}
      </SectionBlock>

      <div className="two-column-grid">
        <SectionBlock title="أسر بحاجة إلى متابعة" subtitle="يسهّل تحديد الحالات الاجتماعية ذات الأولوية">
          <div className="stack-md">
            {rows.filter((item) => item.economicStatus === "بحاجة إلى متابعة").length ? (
              rows
                .filter((item) => item.economicStatus === "بحاجة إلى متابعة")
                .map((household) => (
                  <div key={household.id} className="list-card">
                    <div>
                      <strong>{household.familyName}</strong>
                      <p>{household.addressLine}</p>
                    </div>
                    <Badge tone="danger">{household.headName}</Badge>
                  </div>
                ))
            ) : (
              <EmptyState title="لا توجد حالات" description="لا توجد أسر مصنفة كحالات بحاجة إلى متابعة حالياً." />
            )}
          </div>
        </SectionBlock>

        <SectionBlock title="توزيع حسب السكن" subtitle="مالك، مستأجر، أو سكن عائلي">
          <div className="stack-md">
            {housingOptions.map((option) => {
              const count = rows.filter((item) => item.housingStatus === option).length;
              return (
                <div key={option} className="list-card compact">
                  <span>{option}</span>
                  <strong>{formatNumber(count)}</strong>
                </div>
              );
            })}
          </div>
        </SectionBlock>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingHousehold ? "تعديل أسرة" : "إضافة أسرة جديدة"}
        description="استخدم هذا النموذج لتنظيم العائلات داخل القرية وربطها بالأفراد."
      >
        <form onSubmit={handleSubmit} className="form-stack">
          <div className="form-grid two">
            <InputField label="اسم الأسرة">
              <input required value={form.familyName} onChange={(event) => setForm((current) => ({ ...current, familyName: event.target.value }))} />
            </InputField>
            <InputField label="رب الأسرة">
              <select value={form.headCitizenId} onChange={(event) => setForm((current) => ({ ...current, headCitizenId: event.target.value }))}>
                <option value="">اختر مواطناً</option>
                {data.citizens.map((citizen) => (
                  <option key={citizen.id} value={citizen.id}>
                    {fullCitizenName(citizen)}
                  </option>
                ))}
              </select>
            </InputField>
            <InputField label="الحي">
              <input
                list="district-options-household"
                value={form.district}
                onChange={(event) => setForm((current) => ({ ...current, district: event.target.value }))}
                placeholder="اكتب الحي أو اختر من القائمة"
              />
              <datalist id="district-options-household">
                {appSettings.districts.map((district) => (
                  <option key={district} value={district} />
                ))}
              </datalist>
            </InputField>
            <InputField label="الهاتف">
              <input value={form.phone} onChange={(event) => setForm((current) => ({ ...current, phone: event.target.value }))} />
            </InputField>
            <InputField label="الوضع الاقتصادي">
              <select value={form.economicStatus} onChange={(event) => setForm((current) => ({ ...current, economicStatus: event.target.value }))}>
                {economicOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </InputField>
            <InputField label="حالة السكن">
              <select value={form.housingStatus} onChange={(event) => setForm((current) => ({ ...current, housingStatus: event.target.value }))}>
                {housingOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </InputField>
          </div>

          <InputField label="العنوان التفصيلي">
            <input value={form.addressLine} onChange={(event) => setForm((current) => ({ ...current, addressLine: event.target.value }))} />
          </InputField>

          <InputField label="ملاحظات">
            <textarea rows="4" value={form.notes} onChange={(event) => setForm((current) => ({ ...current, notes: event.target.value }))} />
          </InputField>

          <div className="form-actions">
            <button type="button" className="ghost-button" onClick={() => setModalOpen(false)}>
              إلغاء
            </button>
            <button type="submit" className="primary-button">
              {editingHousehold ? "حفظ التعديلات" : "إضافة الأسرة"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
