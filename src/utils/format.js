export const arNumber = new Intl.NumberFormat("ar-LB");
export const currency = new Intl.NumberFormat("ar-LB", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0
});

export function formatNumber(value) {
  return arNumber.format(Number(value || 0));
}

export function formatMoney(value) {
  return currency.format(Number(value || 0));
}

export function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("ar-LB", {
    day: "2-digit",
    month: "long",
    year: "numeric"
  }).format(date);
}

export function calculateAge(birthDate) {
  if (!birthDate) return 0;
  const today = new Date();
  const birth = new Date(birthDate);
  if (Number.isNaN(birth.getTime())) return 0;
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age -= 1;
  }
  return Math.max(age, 0);
}

export function fullCitizenName(citizen) {
  if (!citizen) return "—";
  return [citizen.firstName, citizen.fatherName, citizen.familyName].filter(Boolean).join(" ");
}

export function relativeTimeFromNow(value) {
  if (!value) return "—";
  const date = new Date(value);
  const diff = Date.now() - date.getTime();
  const minute = 60 * 1000;
  const hour = 60 * minute;
  const day = 24 * hour;
  if (diff < hour) {
    return `منذ ${formatNumber(Math.max(1, Math.round(diff / minute)))} دقيقة`;
  }
  if (diff < day) {
    return `منذ ${formatNumber(Math.max(1, Math.round(diff / hour)))} ساعة`;
  }
  return `منذ ${formatNumber(Math.max(1, Math.round(diff / day)))} يوم`;
}

export function slugifyArabic(text) {
  return String(text || "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\w\u0600-\u06FF-]/g, "")
    .toLowerCase();
}
