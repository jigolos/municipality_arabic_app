import { useMemo } from "react";
import { useData } from "../context/DataContext";
import { calculateAge, formatMoney, formatNumber } from "../utils/format";
import { ProgressList, SectionBlock, StatCard } from "./Primitives";

export default function ReportsView() {
  const { data, stats } = useData();

  const genderSeries = useMemo(
    () => [
      { label: "الرجال", value: data.citizens.filter((citizen) => citizen.gender === "ذكر").length },
      { label: "النساء", value: data.citizens.filter((citizen) => citizen.gender === "أنثى").length }
    ],
    [data.citizens]
  );

  const ageSeries = useMemo(() => {
    const groups = [
      { label: "0 - 17", value: 0 },
      { label: "18 - 35", value: 0 },
      { label: "36 - 60", value: 0 },
      { label: "61+", value: 0 }
    ];
    data.citizens.forEach((citizen) => {
      const age = calculateAge(citizen.birthDate);
      if (age < 18) groups[0].value += 1;
      else if (age <= 35) groups[1].value += 1;
      else if (age <= 60) groups[2].value += 1;
      else groups[3].value += 1;
    });
    return groups;
  }, [data.citizens]);

  const districts = useMemo(() => {
    const map = new Map();
    data.citizens.forEach((citizen) => {
      const key = citizen.district || "غير محدد";
      map.set(key, (map.get(key) || 0) + 1);
    });
    return [...map.entries()].map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value);
  }, [data.citizens]);

  const occupations = useMemo(() => {
    const map = new Map();
    data.citizens.forEach((citizen) => {
      const key = citizen.occupation || "غير مصنف";
      map.set(key, (map.get(key) || 0) + 1);
    });
    return [...map.entries()].map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value).slice(0, 8);
  }, [data.citizens]);

  const totalPropertyValue = data.properties.reduce((sum, property) => sum + Number(property.estimatedValue || 0), 0);
  const averageHouseholdSize = stats.totalHouseholds ? (stats.totalCitizens / stats.totalHouseholds).toFixed(1) : "0";
  const licensedBusinesses = data.businesses.filter((business) => business.status === "نشط").length;

  return (
    <div className="stack-xl">
      <div className="stats-grid three">
        <StatCard title="متوسط حجم الأسرة" value={averageHouseholdSize} subtitle="عدد الأفراد لكل أسرة" tone="teal" />
        <StatCard title="إجمالي القيمة العقارية" value={formatMoney(totalPropertyValue)} subtitle="مجموع تقديري للعقارات المسجلة" tone="purple" />
        <StatCard title="المؤسسات النشطة" value={licensedBusinesses} subtitle="الرخص أو النشاطات الجارية" tone="amber" />
      </div>

      <div className="two-column-grid">
        <SectionBlock title="التوزيع حسب الجنس" subtitle="رؤية سريعة للتركيبة السكانية">
          <ProgressList items={genderSeries} />
        </SectionBlock>

        <SectionBlock title="التوزيع العمري" subtitle="مفيد للخدمات الاجتماعية والتعليمية">
          <ProgressList items={ageSeries} />
        </SectionBlock>
      </div>

      <div className="two-column-grid">
        <SectionBlock title="أحياء القرية" subtitle="عدد المواطنين حسب الحي">
          <ProgressList items={districts} />
        </SectionBlock>

        <SectionBlock title="أكثر المهن حضوراً" subtitle="مفيد لتصميم مبادرات دعم محلية">
          <ProgressList items={occupations} />
        </SectionBlock>
      </div>

      <SectionBlock title="قراءة تنفيذية" subtitle="ملخص موجّه لرئيس البلدية أو المدير الإداري">
        <div className="insight-grid">
          <div className="insight-card">
            <strong>تركيز سكاني واضح</strong>
            <p>
              أكثر حي مسجل في قاعدة البيانات هو <b>{districts[0]?.label || "—"}</b> بعدد <b>{formatNumber(districts[0]?.value || 0)}</b>{" "}
              مواطن، ما قد يجعله أولوية في الخدمات والبنية التحتية.
            </p>
          </div>
          <div className="insight-card">
            <strong>متابعة اجتماعية</strong>
            <p>
              هناك <b>{formatNumber(stats.householdsNeedingSupport)}</b> أسر مصنفة كحالات بحاجة إلى متابعة، ويمكن للبلدية ربط ذلك
              ببرامج الدعم أو المساعدات المحلية.
            </p>
          </div>
          <div className="insight-card">
            <strong>ملفات ضريبية</strong>
            <p>
              عدد العقارات المتأخرة ضريبياً هو <b>{formatNumber(data.properties.filter((item) => item.taxStatus === "متأخر").length)}</b>،
              ويمكن استهدافها بخطة تواصل أو جدول متابعة دوري.
            </p>
          </div>
        </div>
      </SectionBlock>
    </div>
  );
}
