import { useMemo, useState } from "react";
import { useData } from "../context/DataContext";
import { businessStatuses, businessTypes } from "../data/options";
import { formatNumber, fullCitizenName } from "../utils/format";
import { Badge, EmptyState, SectionBlock } from "./Primitives";
import Modal from "./Modal";
import { EditIcon, PlusIcon, SearchIcon, TrashIcon } from "./Icons";

const initialBusiness = {
  ownerCitizenId: "",
  name: "",
  type: "مواد غذائية",
  phone: "",
  district: "",
  addressLine: "",
  licenseNumber: "",
  status: "نشط",
  employeesCount: 0,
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

export default function BusinessesView() {
  const { data, appSettings, upsertBusiness, removeBusiness } = useData();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("الكل");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingBusiness, setEditingBusiness] = useState(null);
  const [form, setForm] = useState(initialBusiness);

  const rows = useMemo(() => {
    return data.businesses
      .map((business) => ({
        ...business,
        ownerName: fullCitizenName(data.citizens.find((citizen) => citizen.id === business.ownerCitizenId))
      }))
      .filter((business) => {
        const text = `${business.name} ${business.ownerName} ${business.licenseNumber} ${business.addressLine}`.toLowerCase();
        const matchesQuery = text.includes(query.toLowerCase());
        const matchesStatus = statusFilter === "الكل" || business.status === statusFilter;
        return matchesQuery && matchesStatus;
      });
  }, [data.businesses, data.citizens, query, statusFilter]);

  function openCreate() {
    setEditingBusiness(null);
    setForm(initialBusiness);
    setModalOpen(true);
  }

  function openEdit(item) {
    setEditingBusiness(item);
    setForm({ ...initialBusiness, ...item });
    setModalOpen(true);
  }

  function handleSubmit(event) {
    event.preventDefault();
    const saved = upsertBusiness({ ...editingBusiness, ...form }, editingBusiness?.id || null);
    if (saved) {
      setModalOpen(false);
    }
  }

  return (
    <div className="stack-lg">
      <SectionBlock
        title="إدارة المؤسسات"
        subtitle="متابعة المحلات والمؤسسات والرخص وحالة النشاط وعدد الموظفين"
        actions={
          <button className="primary-button" onClick={openCreate}>
            <PlusIcon />
            <span>إضافة مؤسسة</span>
          </button>
        }
      >
        <div className="toolbar">
          <div className="search-box">
            <SearchIcon />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="ابحث باسم المؤسسة أو المالك أو رقم الرخصة" />
          </div>
          <div className="toolbar-filters">
            <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
              <option value="الكل">الحالة: الكل</option>
              {businessStatuses.map((status) => (
                <option key={status} value={status}>
                  {status}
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
                  <th>المؤسسة</th>
                  <th>المالك</th>
                  <th>النوع</th>
                  <th>الهاتف</th>
                  <th>الرخصة</th>
                  <th>الحالة</th>
                  <th>الموظفون</th>
                  <th>إجراءات</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((business) => (
                  <tr key={business.id}>
                    <td>
                      <strong>{business.name}</strong>
                      <small>{business.addressLine}</small>
                    </td>
                    <td>{business.ownerName || "غير محدد"}</td>
                    <td>{business.type}</td>
                    <td>{business.phone || "—"}</td>
                    <td>{business.licenseNumber || "—"}</td>
                    <td>
                      <Badge tone={business.status === "نشط" ? "success" : business.status === "متوقف" ? "danger" : "warning"}>
                        {business.status}
                      </Badge>
                    </td>
                    <td>{formatNumber(business.employeesCount)}</td>
                    <td>
                      <div className="row-actions">
                        <button className="icon-button" onClick={() => openEdit(business)} aria-label="تعديل">
                          <EditIcon />
                        </button>
                        <button
                          className="icon-button danger"
                          onClick={() => {
                            if (window.confirm("هل تريد حذف هذه المؤسسة؟")) removeBusiness(business.id);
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
          <EmptyState title="لا توجد مؤسسات مطابقة" description="يمكنك إضافة مؤسسة جديدة أو تعديل الفلاتر." />
        )}
      </SectionBlock>

      <div className="two-column-grid">
        <SectionBlock title="حالة المؤسسات" subtitle="توزيع سريع بحسب حالة النشاط">
          <div className="stack-md">
            {businessStatuses.map((status) => (
              <div key={status} className="list-card compact">
                <span>{status}</span>
                <strong>{formatNumber(rows.filter((item) => item.status === status).length)}</strong>
              </div>
            ))}
          </div>
        </SectionBlock>

        <SectionBlock title="أنواع المؤسسات" subtitle="فهم التوزيع القطاعي داخل القرية">
          <div className="stack-md">
            {businessTypes.map((type) => (
              <div key={type} className="list-card compact">
                <span>{type}</span>
                <strong>{formatNumber(rows.filter((item) => item.type === type).length)}</strong>
              </div>
            ))}
          </div>
        </SectionBlock>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingBusiness ? "تعديل مؤسسة" : "إضافة مؤسسة جديدة"}
        description="سجّل المؤسسة، صاحبها، نوعها، وحالة نشاطها داخل البلدية."
      >
        <form onSubmit={handleSubmit} className="form-stack">
          <div className="form-grid two">
            <InputField label="صاحب المؤسسة">
              <select value={form.ownerCitizenId} onChange={(event) => setForm((current) => ({ ...current, ownerCitizenId: event.target.value }))}>
                <option value="">اختر مواطناً</option>
                {data.citizens.map((citizen) => (
                  <option key={citizen.id} value={citizen.id}>
                    {fullCitizenName(citizen)}
                  </option>
                ))}
              </select>
            </InputField>
            <InputField label="اسم المؤسسة">
              <input required value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} />
            </InputField>
            <InputField label="النوع">
              <select value={form.type} onChange={(event) => setForm((current) => ({ ...current, type: event.target.value }))}>
                {businessTypes.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </InputField>
            <InputField label="الحالة">
              <select value={form.status} onChange={(event) => setForm((current) => ({ ...current, status: event.target.value }))}>
                {businessStatuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </InputField>
            <InputField label="الهاتف">
              <input value={form.phone} onChange={(event) => setForm((current) => ({ ...current, phone: event.target.value }))} />
            </InputField>
            <InputField label="عدد الموظفين">
              <input
                type="number"
                value={form.employeesCount}
                onChange={(event) => setForm((current) => ({ ...current, employeesCount: event.target.value }))}
              />
            </InputField>
            <InputField label="الحي">
              <input
                list="district-options-business"
                value={form.district}
                onChange={(event) => setForm((current) => ({ ...current, district: event.target.value }))}
                placeholder="اكتب الحي أو اختر من القائمة"
              />
              <datalist id="district-options-business">
                {appSettings.districts.map((district) => (
                  <option key={district} value={district} />
                ))}
              </datalist>
            </InputField>
            <InputField label="رقم الرخصة">
              <input value={form.licenseNumber} onChange={(event) => setForm((current) => ({ ...current, licenseNumber: event.target.value }))} />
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
              {editingBusiness ? "حفظ التعديلات" : "إضافة المؤسسة"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
