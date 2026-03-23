import { useEffect, useMemo, useState } from "react";
import { useData } from "../context/DataContext";
import { bloodOptions, educationOptions, maritalOptions } from "../data/options";
import { calculateAge, formatDate, fullCitizenName } from "../utils/format";
import { Badge, EmptyState, SectionBlock } from "./Primitives";
import Modal from "./Modal";
import { EditIcon, PlusIcon, SearchIcon, TrashIcon } from "./Icons";

const initialCitizen = {
  firstName: "",
  fatherName: "",
  familyName: "",
  motherName: "",
  gender: "ذكر",
  birthDate: "",
  nationalId: "",
  phone: "",
  email: "",
  maritalStatus: "أعزب",
  occupation: "",
  educationLevel: "ثانوي",
  bloodType: "O+",
  disabilityStatus: "لا يوجد",
  householdId: "",
  district: "",
  addressLine: "",
  isResident: true,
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

export default function CitizensView() {
  const { data, appSettings, upsertCitizen, removeCitizen } = useData();
  const [query, setQuery] = useState("");
  const [genderFilter, setGenderFilter] = useState("الكل");
  const [districtFilter, setDistrictFilter] = useState("الكل");
  const [residentFilter, setResidentFilter] = useState("الكل");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCitizen, setEditingCitizen] = useState(null);
  const [form, setForm] = useState(initialCitizen);
  const [selectedId, setSelectedId] = useState(data.citizens[0]?.id || null);

  useEffect(() => {
    if (!selectedId && data.citizens[0]) {
      setSelectedId(data.citizens[0].id);
    }
  }, [data.citizens, selectedId]);

  const filteredCitizens = useMemo(() => {
    return data.citizens.filter((citizen) => {
      const text = [
        citizen.firstName,
        citizen.fatherName,
        citizen.familyName,
        citizen.nationalId,
        citizen.phone,
        citizen.occupation,
        citizen.district
      ]
        .join(" ")
        .toLowerCase();
      const matchesQuery = text.includes(query.toLowerCase());
      const matchesGender = genderFilter === "الكل" || citizen.gender === genderFilter;
      const matchesDistrict = districtFilter === "الكل" || citizen.district === districtFilter;
      const matchesResident =
        residentFilter === "الكل" ||
        (residentFilter === "مقيم" && citizen.isResident) ||
        (residentFilter === "غير مقيم" && !citizen.isResident);
      return matchesQuery && matchesGender && matchesDistrict && matchesResident;
    });
  }, [data.citizens, districtFilter, genderFilter, query, residentFilter]);

  const selectedCitizen = useMemo(
    () => data.citizens.find((citizen) => citizen.id === selectedId) || filteredCitizens[0] || null,
    [data.citizens, filteredCitizens, selectedId]
  );

  function openCreate() {
    setEditingCitizen(null);
    setForm(initialCitizen);
    setModalOpen(true);
  }

  function openEdit(citizen) {
    setEditingCitizen(citizen);
    setForm({ ...initialCitizen, ...citizen });
    setModalOpen(true);
  }

  function handleSubmit(event) {
    event.preventDefault();
    const saved = upsertCitizen({ ...editingCitizen, ...form }, editingCitizen?.id || null);
    if (saved) {
      setModalOpen(false);
    }
  }

  function handleChange(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  const linkedHousehold = data.households.find((household) => household.id === selectedCitizen?.householdId);
  const relatedProperties = data.properties.filter((property) => property.ownerCitizenId === selectedCitizen?.id);
  const relatedBusinesses = data.businesses.filter((business) => business.ownerCitizenId === selectedCitizen?.id);

  return (
    <div className="content-with-detail">
      <div className="stack-lg citizens-main-panel">
        <SectionBlock
          title="سجل السكان"
          subtitle="إدارة كاملة لملفات المواطنين والبيانات الشخصية والسكنية"
          actions={
            <button className="primary-button" onClick={openCreate}>
              <PlusIcon />
              <span>إضافة مواطن</span>
            </button>
          }
        >
          <div className="toolbar">
            <div className="search-box">
              <SearchIcon />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="ابحث بالاسم أو الرقم الوطني أو الهاتف أو المهنة"
              />
            </div>

            <div className="toolbar-filters">
              <select value={genderFilter} onChange={(event) => setGenderFilter(event.target.value)}>
                <option value="الكل">الجنس: الكل</option>
                <option value="ذكر">ذكر</option>
                <option value="أنثى">أنثى</option>
              </select>

              <select value={districtFilter} onChange={(event) => setDistrictFilter(event.target.value)}>
                <option value="الكل">الحي: الكل</option>
                {appSettings.districts.map((district) => (
                  <option key={district} value={district}>
                    {district}
                  </option>
                ))}
              </select>

              <select value={residentFilter} onChange={(event) => setResidentFilter(event.target.value)}>
                <option value="الكل">الإقامة: الكل</option>
                <option value="مقيم">مقيم</option>
                <option value="غير مقيم">غير مقيم</option>
              </select>
            </div>
          </div>

          {filteredCitizens.length ? (
            <div className="table-shell">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>الاسم</th>
                    <th>العمر</th>
                    <th>الحي</th>
                    <th>الهاتف</th>
                    <th>الحالة</th>
                    <th>المهنة</th>
                    <th>إجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCitizens.map((citizen) => (
                    <tr
                      key={citizen.id}
                      className={citizen.id === selectedCitizen?.id ? "selected" : ""}
                      onClick={() => setSelectedId(citizen.id)}
                    >
                      <td>
                        <strong>{fullCitizenName(citizen)}</strong>
                        <small>{citizen.nationalId || "من دون رقم وطني"}</small>
                      </td>
                      <td>{calculateAge(citizen.birthDate)}</td>
                      <td>{citizen.district || "—"}</td>
                      <td>{citizen.phone || "—"}</td>
                      <td>
                        <Badge tone={citizen.isResident ? "success" : "warning"}>
                          {citizen.isResident ? "مقيم" : "غير مقيم"}
                        </Badge>
                      </td>
                      <td>{citizen.occupation || "—"}</td>
                      <td>
                        <div className="row-actions">
                          <button
                            className="icon-button"
                            onClick={(event) => {
                              event.stopPropagation();
                              openEdit(citizen);
                            }}
                            aria-label="تعديل"
                          >
                            <EditIcon />
                          </button>
                          <button
                            className="icon-button danger"
                            onClick={(event) => {
                              event.stopPropagation();
                              if (window.confirm("هل تريد حذف هذا الملف؟")) {
                                removeCitizen(citizen.id);
                              }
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
            <EmptyState title="لا توجد نتائج" description="جرّب تعديل البحث أو الفلاتر لإظهار ملفات المواطنين." />
          )}
        </SectionBlock>
      </div>

      <aside className="detail-panel surface citizens-detail-panel">
        {selectedCitizen ? (
          <>
            <div className="detail-head">
              <div>
                <h3>{fullCitizenName(selectedCitizen)}</h3>
                <p>{selectedCitizen.occupation || "من دون مهنة محددة"}</p>
              </div>
              <Badge tone={selectedCitizen.isResident ? "success" : "warning"}>
                {selectedCitizen.isResident ? "مقيم" : "غير مقيم"}
              </Badge>
            </div>

            <div className="detail-list">
              <div>
                <span>الرقم الوطني</span>
                <strong>{selectedCitizen.nationalId || "—"}</strong>
              </div>
              <div>
                <span>تاريخ الولادة</span>
                <strong>{formatDate(selectedCitizen.birthDate)}</strong>
              </div>
              <div>
                <span>الهاتف</span>
                <strong>{selectedCitizen.phone || "—"}</strong>
              </div>
              <div>
                <span>البريد الإلكتروني</span>
                <strong>{selectedCitizen.email || "—"}</strong>
              </div>
              <div>
                <span>التعليم</span>
                <strong>{selectedCitizen.educationLevel || "—"}</strong>
              </div>
              <div>
                <span>فصيلة الدم</span>
                <strong>{selectedCitizen.bloodType || "—"}</strong>
              </div>
              <div>
                <span>العنوان</span>
                <strong>{selectedCitizen.addressLine || "—"}</strong>
              </div>
              <div>
                <span>الأسرة</span>
                <strong>{linkedHousehold?.familyName || "غير مرتبط بأسرة"}</strong>
              </div>
            </div>

            {selectedCitizen.notes ? (
              <div className="detail-note">
                <span>ملاحظات</span>
                <p>{selectedCitizen.notes}</p>
              </div>
            ) : null}

            <div className="related-block">
              <div className="related-head">
                <strong>عقارات مرتبطة</strong>
                <Badge tone="info">{relatedProperties.length}</Badge>
              </div>
              {relatedProperties.length ? (
                relatedProperties.map((property) => (
                  <div key={property.id} className="related-item">
                    <span>{property.type}</span>
                    <strong>{property.addressLine}</strong>
                  </div>
                ))
              ) : (
                <p className="muted">لا توجد عقارات مرتبطة بهذا المواطن.</p>
              )}
            </div>

            <div className="related-block">
              <div className="related-head">
                <strong>مؤسسات مرتبطة</strong>
                <Badge tone="amber">{relatedBusinesses.length}</Badge>
              </div>
              {relatedBusinesses.length ? (
                relatedBusinesses.map((business) => (
                  <div key={business.id} className="related-item">
                    <span>{business.type}</span>
                    <strong>{business.name}</strong>
                  </div>
                ))
              ) : (
                <p className="muted">لا توجد مؤسسات مرتبطة بهذا المواطن.</p>
              )}
            </div>
          </>
        ) : (
          <EmptyState title="اختر مواطناً" description="عند اختيار أي صف ستظهر التفاصيل في هذه اللوحة." />
        )}
      </aside>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingCitizen ? "تعديل ملف مواطن" : "إضافة مواطن جديد"}
        description="أدخل أكبر قدر من البيانات المفيدة للبلدية مع الحفاظ على التنظيم."
        wide
      >
        <form onSubmit={handleSubmit} className="form-stack">
          <div className="form-grid three">
            <InputField label="الاسم الأول">
              <input required value={form.firstName} onChange={(event) => handleChange("firstName", event.target.value)} />
            </InputField>
            <InputField label="اسم الأب">
              <input required value={form.fatherName} onChange={(event) => handleChange("fatherName", event.target.value)} />
            </InputField>
            <InputField label="اسم العائلة">
              <input required value={form.familyName} onChange={(event) => handleChange("familyName", event.target.value)} />
            </InputField>
            <InputField label="اسم الأم">
              <input value={form.motherName} onChange={(event) => handleChange("motherName", event.target.value)} />
            </InputField>
            <InputField label="الجنس">
              <select value={form.gender} onChange={(event) => handleChange("gender", event.target.value)}>
                <option value="ذكر">ذكر</option>
                <option value="أنثى">أنثى</option>
              </select>
            </InputField>
            <InputField label="تاريخ الولادة">
              <input type="date" value={form.birthDate} onChange={(event) => handleChange("birthDate", event.target.value)} />
            </InputField>
            <InputField label="الرقم الوطني">
              <input value={form.nationalId} onChange={(event) => handleChange("nationalId", event.target.value)} />
            </InputField>
            <InputField label="الهاتف">
              <input value={form.phone} onChange={(event) => handleChange("phone", event.target.value)} />
            </InputField>
            <InputField label="البريد الإلكتروني">
              <input type="email" value={form.email} onChange={(event) => handleChange("email", event.target.value)} />
            </InputField>
            <InputField label="الحالة الاجتماعية">
              <select value={form.maritalStatus} onChange={(event) => handleChange("maritalStatus", event.target.value)}>
                {maritalOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </InputField>
            <InputField label="المهنة">
              <input value={form.occupation} onChange={(event) => handleChange("occupation", event.target.value)} />
            </InputField>
            <InputField label="المستوى التعليمي">
              <select value={form.educationLevel} onChange={(event) => handleChange("educationLevel", event.target.value)}>
                {educationOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </InputField>
            <InputField label="فصيلة الدم">
              <select value={form.bloodType} onChange={(event) => handleChange("bloodType", event.target.value)}>
                {bloodOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </InputField>
            <InputField label="وضع الإعاقة">
              <input value={form.disabilityStatus} onChange={(event) => handleChange("disabilityStatus", event.target.value)} />
            </InputField>
            <InputField label="الأسرة المرتبطة">
              <select value={form.householdId} onChange={(event) => handleChange("householdId", event.target.value)}>
                <option value="">من دون ربط</option>
                {data.households.map((household) => (
                  <option key={household.id} value={household.id}>
                    {household.familyName}
                  </option>
                ))}
              </select>
            </InputField>
            <InputField label="الحي">
              <input
                list="district-options-citizen"
                value={form.district}
                onChange={(event) => handleChange("district", event.target.value)}
                placeholder="اكتب الحي أو اختر من القائمة"
              />
              <datalist id="district-options-citizen">
                {appSettings.districts.map((district) => (
                  <option key={district} value={district} />
                ))}
              </datalist>
            </InputField>
          </div>

          <div className="form-grid two">
            <InputField label="العنوان التفصيلي">
              <input value={form.addressLine} onChange={(event) => handleChange("addressLine", event.target.value)} />
            </InputField>
            <label className="checkbox-field">
              <input
                type="checkbox"
                checked={form.isResident}
                onChange={(event) => handleChange("isResident", event.target.checked)}
              />
              <span>مقيم دائم داخل القرية</span>
            </label>
          </div>

          <InputField label="ملاحظات داخلية">
            <textarea rows="4" value={form.notes} onChange={(event) => handleChange("notes", event.target.value)} />
          </InputField>

          <div className="form-actions">
            <button type="button" className="ghost-button" onClick={() => setModalOpen(false)}>
              إلغاء
            </button>
            <button type="submit" className="primary-button">
              {editingCitizen ? "حفظ التعديلات" : "إضافة الملف"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
