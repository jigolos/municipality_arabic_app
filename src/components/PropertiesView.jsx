import { useMemo, useState } from "react";
import { useData } from "../context/DataContext";
import { occupancyStatuses, propertyTypes, taxStatuses } from "../data/options";
import { formatMoney, formatNumber, fullCitizenName } from "../utils/format";
import { Badge, EmptyState, SectionBlock } from "./Primitives";
import Modal from "./Modal";
import { EditIcon, PlusIcon, SearchIcon, TrashIcon } from "./Icons";

const initialProperty = {
  ownerCitizenId: "",
  type: "منزل",
  plotNumber: "",
  area: "",
  district: "",
  addressLine: "",
  constructionYear: "",
  estimatedValue: "",
  taxStatus: "منتظم",
  occupancyStatus: "مأهول",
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

export default function PropertiesView() {
  const { data, appSettings, upsertProperty, removeProperty } = useData();
  const [query, setQuery] = useState("");
  const [taxFilter, setTaxFilter] = useState("الكل");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProperty, setEditingProperty] = useState(null);
  const [form, setForm] = useState(initialProperty);

  const rows = useMemo(() => {
    return data.properties
      .map((property) => ({
        ...property,
        ownerName: fullCitizenName(data.citizens.find((citizen) => citizen.id === property.ownerCitizenId))
      }))
      .filter((property) => {
        const text = `${property.type} ${property.addressLine} ${property.plotNumber} ${property.ownerName}`.toLowerCase();
        const matchesQuery = text.includes(query.toLowerCase());
        const matchesTax = taxFilter === "الكل" || property.taxStatus === taxFilter;
        return matchesQuery && matchesTax;
      });
  }, [data.citizens, data.properties, query, taxFilter]);

  const totalValue = rows.reduce((sum, item) => sum + Number(item.estimatedValue || 0), 0);

  function openCreate() {
    setEditingProperty(null);
    setForm(initialProperty);
    setModalOpen(true);
  }

  function openEdit(item) {
    setEditingProperty(item);
    setForm({ ...initialProperty, ...item });
    setModalOpen(true);
  }

  function handleSubmit(event) {
    event.preventDefault();
    const saved = upsertProperty({ ...editingProperty, ...form }, editingProperty?.id || null);
    if (saved) {
      setModalOpen(false);
    }
  }

  return (
    <div className="stack-lg">
      <SectionBlock
        title="إدارة العقارات"
        subtitle="حفظ بيانات الملكية والإشغال والوضع الضريبي والقيمة التقديرية"
        actions={
          <button className="primary-button" onClick={openCreate}>
            <PlusIcon />
            <span>إضافة عقار</span>
          </button>
        }
      >
        <div className="toolbar">
          <div className="search-box">
            <SearchIcon />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="ابحث برقم العقار أو المالك أو العنوان" />
          </div>
          <div className="toolbar-filters">
            <select value={taxFilter} onChange={(event) => setTaxFilter(event.target.value)}>
              <option value="الكل">الضريبة: الكل</option>
              {taxStatuses.map((status) => (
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
                  <th>نوع العقار</th>
                  <th>المالك</th>
                  <th>رقم العقار</th>
                  <th>المساحة</th>
                  <th>الوضع الضريبي</th>
                  <th>الإشغال</th>
                  <th>القيمة</th>
                  <th>إجراءات</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((property) => (
                  <tr key={property.id}>
                    <td>
                      <strong>{property.type}</strong>
                      <small>{property.addressLine}</small>
                    </td>
                    <td>{property.ownerName || "غير محدد"}</td>
                    <td>{property.plotNumber || property.id}</td>
                    <td>{formatNumber(property.area)} م²</td>
                    <td>
                      <Badge tone={property.taxStatus === "متأخر" ? "danger" : property.taxStatus === "قيد التدقيق" ? "warning" : "success"}>
                        {property.taxStatus}
                      </Badge>
                    </td>
                    <td>{property.occupancyStatus}</td>
                    <td>{formatMoney(property.estimatedValue)}</td>
                    <td>
                      <div className="row-actions">
                        <button className="icon-button" onClick={() => openEdit(property)} aria-label="تعديل">
                          <EditIcon />
                        </button>
                        <button
                          className="icon-button danger"
                          onClick={() => {
                            if (window.confirm("هل تريد حذف هذا العقار؟")) removeProperty(property.id);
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
          <EmptyState title="لا توجد عقارات" description="أضف عقارات جديدة أو جرّب تعديل البحث." />
        )}
      </SectionBlock>

      <div className="two-column-grid">
        <SectionBlock title="ملخص سريع" subtitle="نظرة عامة مالية وتشغيلية">
          <div className="stack-md">
            <div className="list-card compact">
              <span>عدد العقارات المعروضة</span>
              <strong>{formatNumber(rows.length)}</strong>
            </div>
            <div className="list-card compact">
              <span>قيمة تقديرية إجمالية</span>
              <strong>{formatMoney(totalValue)}</strong>
            </div>
            <div className="list-card compact">
              <span>عقارات متأخرة ضريبياً</span>
              <strong>{formatNumber(rows.filter((item) => item.taxStatus === "متأخر").length)}</strong>
            </div>
          </div>
        </SectionBlock>

        <SectionBlock title="الإشغال" subtitle="توزيع حسب حالة الإشغال">
          <div className="stack-md">
            {occupancyStatuses.map((status) => (
              <div key={status} className="list-card compact">
                <span>{status}</span>
                <strong>{formatNumber(rows.filter((item) => item.occupancyStatus === status).length)}</strong>
              </div>
            ))}
          </div>
        </SectionBlock>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingProperty ? "تعديل عقار" : "إضافة عقار جديد"}
        description="اربط العقار بصاحبه وحدد وضعه الضريبي والإشغال وقيمته التقديرية."
      >
        <form onSubmit={handleSubmit} className="form-stack">
          <div className="form-grid two">
            <InputField label="المالك">
              <select value={form.ownerCitizenId} onChange={(event) => setForm((current) => ({ ...current, ownerCitizenId: event.target.value }))}>
                <option value="">اختر مواطناً</option>
                {data.citizens.map((citizen) => (
                  <option key={citizen.id} value={citizen.id}>
                    {fullCitizenName(citizen)}
                  </option>
                ))}
              </select>
            </InputField>
            <InputField label="نوع العقار">
              <select value={form.type} onChange={(event) => setForm((current) => ({ ...current, type: event.target.value }))}>
                {propertyTypes.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </InputField>
            <InputField label="رقم العقار / القسيمة">
              <input value={form.plotNumber} onChange={(event) => setForm((current) => ({ ...current, plotNumber: event.target.value }))} />
            </InputField>
            <InputField label="المساحة بالمتر المربع">
              <input type="number" value={form.area} onChange={(event) => setForm((current) => ({ ...current, area: event.target.value }))} />
            </InputField>
            <InputField label="الحي">
              <input
                list="district-options-property"
                value={form.district}
                onChange={(event) => setForm((current) => ({ ...current, district: event.target.value }))}
                placeholder="اكتب الحي أو اختر من القائمة"
              />
              <datalist id="district-options-property">
                {appSettings.districts.map((district) => (
                  <option key={district} value={district} />
                ))}
              </datalist>
            </InputField>
            <InputField label="سنة البناء">
              <input value={form.constructionYear} onChange={(event) => setForm((current) => ({ ...current, constructionYear: event.target.value }))} />
            </InputField>
            <InputField label="الوضع الضريبي">
              <select value={form.taxStatus} onChange={(event) => setForm((current) => ({ ...current, taxStatus: event.target.value }))}>
                {taxStatuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </InputField>
            <InputField label="حالة الإشغال">
              <select value={form.occupancyStatus} onChange={(event) => setForm((current) => ({ ...current, occupancyStatus: event.target.value }))}>
                {occupancyStatuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </InputField>
            <InputField label="القيمة التقديرية بالدولار">
              <input
                type="number"
                value={form.estimatedValue}
                onChange={(event) => setForm((current) => ({ ...current, estimatedValue: event.target.value }))}
              />
            </InputField>
          </div>

          <InputField label="العنوان التفصيلي">
            <input value={form.addressLine} onChange={(event) => setForm((current) => ({ ...current, addressLine: event.target.value }))} />
          </InputField>

          <InputField label="ملاحظات داخلية">
            <textarea rows="4" value={form.notes} onChange={(event) => setForm((current) => ({ ...current, notes: event.target.value }))} />
          </InputField>

          <div className="form-actions">
            <button type="button" className="ghost-button" onClick={() => setModalOpen(false)}>
              إلغاء
            </button>
            <button type="submit" className="primary-button">
              {editingProperty ? "حفظ التعديلات" : "إضافة العقار"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
