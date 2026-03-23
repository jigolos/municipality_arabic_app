import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { sampleData } from "../data/sampleData";
import { defaultDistricts } from "../data/options";
import { fullCitizenName } from "../utils/format";

const DataContext = createContext(null);
const STORAGE_KEY = "municipality-arabic-app-data-v2";
const SETTINGS_KEY = "municipality-arabic-app-settings-v1";
const THEME_KEY = "municipality-arabic-app-theme";

function makeId(prefix) {
  const randomPart = Math.floor(Math.random() * 9000 + 1000);
  return `${prefix}-${Date.now().toString().slice(-5)}${randomPart}`;
}

function createActivity(title, description, tone = "info") {
  return {
    id: makeId("A"),
    title,
    description,
    tone,
    createdAt: new Date().toISOString()
  };
}

function cloneSampleData() {
  return JSON.parse(JSON.stringify(sampleData));
}

function createEmptyData() {
  return {
    citizens: [],
    households: [],
    properties: [],
    businesses: [],
    activities: []
  };
}

function createDefaultSettings() {
  return {
    districts: [...defaultDistricts]
  };
}

function normalizeText(value) {
  return String(value || "").trim().toLowerCase();
}

function hasDuplicate(items, getValue, candidate, editId) {
  const normalizedCandidate = normalizeText(candidate);
  if (!normalizedCandidate) return false;
  return items.some((item) => item.id !== editId && normalizeText(getValue(item)) === normalizedCandidate);
}

function isValidEmail(value) {
  if (!value) return true;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value).trim());
}

function isValidPhone(value) {
  if (!value) return true;
  return /^[+\d][\d\s-]{5,}$/.test(String(value).trim());
}

function loadInitialData() {
  if (typeof window === "undefined") return createEmptyData();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createEmptyData();
    const parsed = JSON.parse(raw);
    return {
      citizens: Array.isArray(parsed.citizens) ? parsed.citizens : [],
      households: Array.isArray(parsed.households) ? parsed.households : [],
      properties: Array.isArray(parsed.properties) ? parsed.properties : [],
      businesses: Array.isArray(parsed.businesses) ? parsed.businesses : [],
      activities: Array.isArray(parsed.activities) ? parsed.activities : []
    };
  } catch (error) {
    console.error("Failed to load persisted data", error);
    return createEmptyData();
  }
}

function loadInitialSettings() {
  if (typeof window === "undefined") return createDefaultSettings();
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return createDefaultSettings();
    const parsed = JSON.parse(raw);
    return {
      districts: Array.isArray(parsed.districts) && parsed.districts.length ? parsed.districts : [...defaultDistricts]
    };
  } catch (error) {
    console.error("Failed to load settings", error);
    return createDefaultSettings();
  }
}

function loadInitialTheme() {
  if (typeof window === "undefined") return "light";
  return localStorage.getItem(THEME_KEY) || "light";
}

function validateCitizen(values, current, settings, editId) {
  if (!String(values.firstName || "").trim()) return "الاسم الأول مطلوب.";
  if (!String(values.fatherName || "").trim()) return "اسم الأب مطلوب.";
  if (!String(values.familyName || "").trim()) return "اسم العائلة مطلوب.";
  if (values.birthDate) {
    const birthDate = new Date(values.birthDate);
    if (Number.isNaN(birthDate.getTime())) return "تاريخ الولادة غير صالح.";
    if (birthDate > new Date()) return "لا يمكن إدخال تاريخ ولادة في المستقبل.";
  }
  if (!isValidPhone(values.phone)) return "رقم الهاتف غير صالح.";
  if (!isValidEmail(values.email)) return "البريد الإلكتروني غير صالح.";
  if (hasDuplicate(current.citizens, (item) => item.nationalId, values.nationalId, editId)) {
    return "الرقم الوطني مستخدم في ملف مواطن آخر.";
  }
  if (values.householdId && !current.households.some((item) => item.id === values.householdId)) {
    return "الأسرة المرتبطة غير موجودة.";
  }
  if (values.district && settings.districts.length === 0) {
    return null;
  }
  return null;
}

function validateHousehold(values, current, editId) {
  if (!String(values.familyName || "").trim()) return "اسم الأسرة مطلوب.";
  if (values.headCitizenId && !current.citizens.some((item) => item.id === values.headCitizenId)) {
    return "رب الأسرة المختار غير موجود.";
  }
  if (!isValidPhone(values.phone)) return "رقم الهاتف غير صالح.";
  if (
    values.headCitizenId &&
    current.households.some((item) => item.id !== editId && item.headCitizenId === values.headCitizenId)
  ) {
    return "هذا المواطن مرتبط مسبقاً كرئيس لأسرة أخرى.";
  }
  return null;
}

function validateProperty(values, current, editId) {
  if (!values.ownerCitizenId) return "يجب اختيار مالك للعقار.";
  if (!current.citizens.some((item) => item.id === values.ownerCitizenId)) return "مالك العقار غير موجود.";
  if (Number(values.area || 0) <= 0) return "مساحة العقار يجب أن تكون أكبر من صفر.";
  if (Number(values.estimatedValue || 0) < 0) return "القيمة التقديرية لا يمكن أن تكون سالبة.";
  if (hasDuplicate(current.properties, (item) => item.plotNumber, values.plotNumber, editId)) {
    return "رقم العقار أو القسيمة مستخدم مسبقاً.";
  }
  return null;
}

function validateBusiness(values, current, editId) {
  if (!values.ownerCitizenId) return "يجب اختيار صاحب المؤسسة.";
  if (!current.citizens.some((item) => item.id === values.ownerCitizenId)) return "صاحب المؤسسة غير موجود.";
  if (!String(values.name || "").trim()) return "اسم المؤسسة مطلوب.";
  if (!isValidPhone(values.phone)) return "رقم الهاتف غير صالح.";
  if (Number(values.employeesCount || 0) < 0) return "عدد الموظفين لا يمكن أن يكون سالباً.";
  if (hasDuplicate(current.businesses, (item) => item.licenseNumber, values.licenseNumber, editId)) {
    return "رقم الرخصة مستخدم في مؤسسة أخرى.";
  }
  return null;
}

export function DataProvider({ children }) {
  const [data, setData] = useState(loadInitialData);
  const [appSettings, setAppSettings] = useState(loadInitialSettings);
  const [theme, setTheme] = useState(loadInitialTheme);
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data]);

  useEffect(() => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(appSettings));
  }, [appSettings]);

  useEffect(() => {
    localStorage.setItem(THEME_KEY, theme);
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  function notify(message, tone = "success") {
    const toast = { id: makeId("T"), message, tone };
    setToasts((current) => [toast, ...current].slice(0, 4));
    window.setTimeout(() => {
      setToasts((current) => current.filter((item) => item.id !== toast.id));
    }, 2600);
  }

  function addActivity(title, description, tone = "info") {
    return createActivity(title, description, tone);
  }

  function addDistrict(name) {
    const cleaned = String(name || "").trim();
    if (!cleaned) {
      notify("أدخل اسم حي صالح.", "error");
      return false;
    }
    if (appSettings.districts.some((item) => normalizeText(item) === normalizeText(cleaned))) {
      notify("هذا الحي موجود بالفعل.", "error");
      return false;
    }
    setAppSettings((current) => ({
      ...current,
      districts: [...current.districts, cleaned]
    }));
    notify("تمت إضافة الحي إلى القائمة.");
    return true;
  }

  function updateDistrict(oldName, newName) {
    const cleanedOld = String(oldName || "").trim();
    const cleanedNew = String(newName || "").trim();
    if (!cleanedOld || !cleanedNew) {
      notify("اسم الحي غير صالح.", "error");
      return false;
    }
    if (
      appSettings.districts.some(
        (item) => normalizeText(item) !== normalizeText(cleanedOld) && normalizeText(item) === normalizeText(cleanedNew)
      )
    ) {
      notify("اسم الحي الجديد موجود مسبقاً.", "error");
      return false;
    }

    setAppSettings((current) => ({
      ...current,
      districts: current.districts.map((item) =>
        normalizeText(item) === normalizeText(cleanedOld) ? cleanedNew : item
      )
    }));

    setData((current) => ({
      ...current,
      citizens: current.citizens.map((item) =>
        normalizeText(item.district) === normalizeText(cleanedOld) ? { ...item, district: cleanedNew } : item
      ),
      households: current.households.map((item) =>
        normalizeText(item.district) === normalizeText(cleanedOld) ? { ...item, district: cleanedNew } : item
      ),
      properties: current.properties.map((item) =>
        normalizeText(item.district) === normalizeText(cleanedOld) ? { ...item, district: cleanedNew } : item
      ),
      businesses: current.businesses.map((item) =>
        normalizeText(item.district) === normalizeText(cleanedOld) ? { ...item, district: cleanedNew } : item
      )
    }));

    notify("تم تحديث اسم الحي في القوائم والسجلات.");
    return true;
  }

  function removeDistrict(name) {
    const cleaned = String(name || "").trim();
    if (!cleaned) return false;

    const inUse =
      data.citizens.some((item) => normalizeText(item.district) === normalizeText(cleaned)) ||
      data.households.some((item) => normalizeText(item.district) === normalizeText(cleaned)) ||
      data.properties.some((item) => normalizeText(item.district) === normalizeText(cleaned)) ||
      data.businesses.some((item) => normalizeText(item.district) === normalizeText(cleaned));

    if (inUse) {
      notify("لا يمكن حذف حي مستخدم داخل السجلات حالياً.", "error");
      return false;
    }

    setAppSettings((current) => ({
      ...current,
      districts: current.districts.filter((item) => normalizeText(item) !== normalizeText(cleaned))
    }));
    notify("تم حذف الحي من القائمة.");
    return true;
  }

  function upsertCitizen(values, editId = null) {
    const validationError = validateCitizen(values, data, appSettings, editId);
    if (validationError) {
      notify(validationError, "error");
      return false;
    }

    const citizenName = [values.firstName, values.fatherName, values.familyName].filter(Boolean).join(" ");

    setData((current) => {
      const next = { ...current };
      const baseCitizen = {
        id: editId || values.id || makeId("C"),
        firstName: values.firstName?.trim() || "",
        fatherName: values.fatherName?.trim() || "",
        familyName: values.familyName?.trim() || "",
        motherName: values.motherName?.trim() || "",
        gender: values.gender || "ذكر",
        birthDate: values.birthDate || "",
        nationalId: values.nationalId?.trim() || "",
        phone: values.phone?.trim() || "",
        email: values.email?.trim() || "",
        maritalStatus: values.maritalStatus || "أعزب",
        occupation: values.occupation?.trim() || "",
        educationLevel: values.educationLevel || "",
        bloodType: values.bloodType || "",
        disabilityStatus: values.disabilityStatus || "",
        householdId: values.householdId || "",
        district: values.district?.trim() || "",
        addressLine: values.addressLine?.trim() || "",
        isResident: Boolean(values.isResident),
        notes: values.notes?.trim() || "",
        createdAt: editId ? values.createdAt || new Date().toISOString() : new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      if (editId) {
        next.citizens = current.citizens.map((item) => (item.id === editId ? { ...item, ...baseCitizen } : item));
        next.activities = [
          addActivity("تحديث ملف مواطن", `تم تحديث بيانات المواطن ${citizenName}.`, "info"),
          ...current.activities
        ].slice(0, 20);
      } else {
        next.citizens = [baseCitizen, ...current.citizens];
        next.activities = [
          addActivity("إضافة مواطن جديد", `تم إنشاء ملف جديد للمواطن ${citizenName}.`, "success"),
          ...current.activities
        ].slice(0, 20);
      }

      return next;
    });

    notify(editId ? "تم حفظ بيانات المواطن بنجاح" : "تمت إضافة المواطن بنجاح");
    return true;
  }

  function removeCitizen(citizenId) {
    const citizen = data.citizens.find((item) => item.id === citizenId);
    if (!citizen) return;

    const ownsProperties = data.properties.some((item) => item.ownerCitizenId === citizenId);
    const ownsBusinesses = data.businesses.some((item) => item.ownerCitizenId === citizenId);
    const headsHousehold = data.households.some((item) => item.headCitizenId === citizenId);

    if (ownsProperties || ownsBusinesses || headsHousehold) {
      notify("لا يمكن حذف المواطن قبل فك الارتباط مع الأسر أو العقارات أو المؤسسات.", "error");
      return;
    }

    setData((current) => ({
      ...current,
      citizens: current.citizens.filter((item) => item.id !== citizenId),
      activities: [
        addActivity("حذف مواطن", `تم حذف ملف المواطن ${fullCitizenName(citizen)} من النظام.`, "warning"),
        ...current.activities
      ].slice(0, 20)
    }));
    notify("تم حذف المواطن", "warning");
  }

  function upsertHousehold(values, editId = null) {
    const validationError = validateHousehold(values, data, editId);
    if (validationError) {
      notify(validationError, "error");
      return false;
    }

    setData((current) => {
      const base = {
        id: editId || values.id || makeId("H"),
        familyName: values.familyName?.trim() || "",
        headCitizenId: values.headCitizenId || "",
        district: values.district?.trim() || "",
        addressLine: values.addressLine?.trim() || "",
        phone: values.phone?.trim() || "",
        economicStatus: values.economicStatus || "متوسط",
        housingStatus: values.housingStatus || "مالك",
        notes: values.notes?.trim() || "",
        createdAt: editId ? values.createdAt || new Date().toISOString() : new Date().toISOString()
      };

      const activities = editId
        ? [addActivity("تعديل أسرة", `تم تحديث أسرة ${base.familyName}.`, "info"), ...current.activities]
        : [addActivity("إضافة أسرة", `تمت إضافة أسرة ${base.familyName}.`, "success"), ...current.activities];

      return {
        ...current,
        households: editId
          ? current.households.map((item) => (item.id === editId ? { ...item, ...base } : item))
          : [base, ...current.households],
        activities: activities.slice(0, 20)
      };
    });

    notify(editId ? "تم تحديث بيانات الأسرة" : "تمت إضافة الأسرة");
    return true;
  }

  function removeHousehold(id) {
    const linkedCitizens = data.citizens.filter((item) => item.householdId === id);
    if (linkedCitizens.length > 0) {
      notify("لا يمكن حذف الأسرة قبل نقل أو تعديل ملفات المواطنين المرتبطين بها.", "error");
      return;
    }

    const household = data.households.find((item) => item.id === id);
    setData((current) => ({
      ...current,
      households: current.households.filter((item) => item.id !== id),
      activities: [
        addActivity("حذف أسرة", `تم حذف أسرة ${household?.familyName || ""}.`, "warning"),
        ...current.activities
      ].slice(0, 20)
    }));
    notify("تم حذف الأسرة", "warning");
  }

  function upsertProperty(values, editId = null) {
    const validationError = validateProperty(values, data, editId);
    if (validationError) {
      notify(validationError, "error");
      return false;
    }

    setData((current) => {
      const base = {
        id: editId || values.id || makeId("P"),
        ownerCitizenId: values.ownerCitizenId || "",
        type: values.type || "منزل",
        plotNumber: values.plotNumber?.trim() || "",
        area: Number(values.area || 0),
        district: values.district?.trim() || "",
        addressLine: values.addressLine?.trim() || "",
        constructionYear: values.constructionYear?.trim() || "",
        estimatedValue: Number(values.estimatedValue || 0),
        taxStatus: values.taxStatus || "منتظم",
        occupancyStatus: values.occupancyStatus || "مأهول",
        notes: values.notes?.trim() || "",
        createdAt: editId ? values.createdAt || new Date().toISOString() : new Date().toISOString()
      };

      const title = editId ? "تعديل عقار" : "إضافة عقار";
      const tone = editId ? "info" : "success";
      const description = `${editId ? "تم تحديث" : "تمت إضافة"} العقار رقم ${base.plotNumber || base.id}.`;

      return {
        ...current,
        properties: editId
          ? current.properties.map((item) => (item.id === editId ? { ...item, ...base } : item))
          : [base, ...current.properties],
        activities: [addActivity(title, description, tone), ...current.activities].slice(0, 20)
      };
    });

    notify(editId ? "تم تحديث العقار" : "تمت إضافة العقار");
    return true;
  }

  function removeProperty(id) {
    const property = data.properties.find((item) => item.id === id);
    setData((current) => ({
      ...current,
      properties: current.properties.filter((item) => item.id !== id),
      activities: [
        addActivity("حذف عقار", `تم حذف العقار ${property?.plotNumber || id}.`, "warning"),
        ...current.activities
      ].slice(0, 20)
    }));
    notify("تم حذف العقار", "warning");
  }

  function upsertBusiness(values, editId = null) {
    const validationError = validateBusiness(values, data, editId);
    if (validationError) {
      notify(validationError, "error");
      return false;
    }

    setData((current) => {
      const base = {
        id: editId || values.id || makeId("B"),
        ownerCitizenId: values.ownerCitizenId || "",
        name: values.name?.trim() || "",
        type: values.type || "تجاري",
        phone: values.phone?.trim() || "",
        district: values.district?.trim() || "",
        addressLine: values.addressLine?.trim() || "",
        licenseNumber: values.licenseNumber?.trim() || "",
        status: values.status || "نشط",
        employeesCount: Number(values.employeesCount || 0),
        notes: values.notes?.trim() || "",
        createdAt: editId ? values.createdAt || new Date().toISOString() : new Date().toISOString()
      };

      return {
        ...current,
        businesses: editId
          ? current.businesses.map((item) => (item.id === editId ? { ...item, ...base } : item))
          : [base, ...current.businesses],
        activities: [
          addActivity(
            editId ? "تعديل مؤسسة" : "إضافة مؤسسة",
            `${editId ? "تم تحديث" : "تمت إضافة"} مؤسسة ${base.name}.`,
            editId ? "info" : "success"
          ),
          ...current.activities
        ].slice(0, 20)
      };
    });

    notify(editId ? "تم تحديث المؤسسة" : "تمت إضافة المؤسسة");
    return true;
  }

  function removeBusiness(id) {
    const business = data.businesses.find((item) => item.id === id);
    setData((current) => ({
      ...current,
      businesses: current.businesses.filter((item) => item.id !== id),
      activities: [
        addActivity("حذف مؤسسة", `تم حذف المؤسسة ${business?.name || id}.`, "warning"),
        ...current.activities
      ].slice(0, 20)
    }));
    notify("تم حذف المؤسسة", "warning");
  }

  function importData(rawText) {
    try {
      const parsed = JSON.parse(rawText);
      if (!Array.isArray(parsed.citizens) || !Array.isArray(parsed.households)) {
        throw new Error("missing arrays");
      }
      setData({
        citizens: parsed.citizens,
        households: Array.isArray(parsed.households) ? parsed.households : [],
        properties: Array.isArray(parsed.properties) ? parsed.properties : [],
        businesses: Array.isArray(parsed.businesses) ? parsed.businesses : [],
        activities: [
          addActivity("استيراد البيانات", "تم استيراد ملف البيانات بنجاح.", "success"),
          ...(Array.isArray(parsed.activities) ? parsed.activities : [])
        ].slice(0, 20)
      });
      if (parsed.settings && Array.isArray(parsed.settings.districts) && parsed.settings.districts.length) {
        setAppSettings({
          districts: parsed.settings.districts
        });
      }
      notify("تم استيراد البيانات بنجاح");
    } catch (error) {
      console.error(error);
      notify("تعذر قراءة الملف. تأكد من أن الملف بصيغة JSON صحيحة.", "error");
    }
  }

  function exportData() {
    const payload = {
      ...data,
      settings: appSettings
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "municipality-data-backup.json";
    anchor.click();
    URL.revokeObjectURL(url);
    notify("تم تنزيل نسخة احتياطية من البيانات");
  }

  function resetDemoData() {
    setData({
      ...cloneSampleData(),
      activities: [
        addActivity("استعادة النسخة التجريبية", "تمت إعادة تعبئة النظام ببيانات تجريبية.", "info"),
        ...cloneSampleData().activities
      ].slice(0, 20)
    });
    notify("تمت استعادة البيانات التجريبية", "warning");
  }

  const stats = useMemo(() => {
    const residents = data.citizens.filter((item) => item.isResident);
    const women = residents.filter((item) => item.gender === "أنثى").length;
    const men = residents.filter((item) => item.gender === "ذكر").length;
    const householdsNeedingSupport = data.households.filter((item) => item.economicStatus === "بحاجة إلى متابعة").length;
    const activeBusinesses = data.businesses.filter((item) => item.status === "نشط").length;

    return {
      totalCitizens: data.citizens.length,
      residentCitizens: residents.length,
      women,
      men,
      totalHouseholds: data.households.length,
      totalProperties: data.properties.length,
      totalBusinesses: data.businesses.length,
      householdsNeedingSupport,
      activeBusinesses
    };
  }, [data]);

  const dataQuality = useMemo(() => {
    const incompleteCitizens = data.citizens.filter(
      (item) => !item.nationalId || !item.phone || !item.birthDate || !item.district
    ).length;
    const citizensWithoutHousehold = data.citizens.filter((item) => !item.householdId).length;
    const propertiesWithTaxIssues = data.properties.filter((item) => item.taxStatus === "متأخر").length;
    const businessesPendingLicense = data.businesses.filter((item) => item.status === "قيد الترخيص").length;
    const householdsNeedSupport = data.households.filter((item) => item.economicStatus === "بحاجة إلى متابعة").length;

    return {
      incompleteCitizens,
      citizensWithoutHousehold,
      propertiesWithTaxIssues,
      businessesPendingLicense,
      householdsNeedSupport
    };
  }, [data]);

  const value = {
    data,
    appSettings,
    stats,
    dataQuality,
    theme,
    setTheme,
    toasts,
    notify,
    addDistrict,
    updateDistrict,
    removeDistrict,
    upsertCitizen,
    removeCitizen,
    upsertHousehold,
    removeHousehold,
    upsertProperty,
    removeProperty,
    upsertBusiness,
    removeBusiness,
    importData,
    exportData,
    resetDemoData
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error("useData must be used within DataProvider");
  }
  return context;
}
