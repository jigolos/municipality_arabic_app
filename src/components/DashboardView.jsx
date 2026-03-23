import { useMemo } from "react";
import { useData } from "../context/DataContext";
import { calculateAge, formatMoney, formatNumber, relativeTimeFromNow } from "../utils/format";
import { ProgressList, SectionBlock, StatCard, Badge } from "./Primitives";

export default function DashboardView({ goTo }) {
  const { data, stats, dataQuality } = useData();

  const ageGroups = useMemo(() => {
    const groups = [
      { label: "أقل من 18", value: 0 },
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

  const districtSummary = useMemo(() => {
    const counts = new Map();
    data.citizens.forEach((citizen) => {
      const key = citizen.district || "غير محدد";
      counts.set(key, (counts.get(key) || 0) + 1);
    });

    return [...counts.entries()]
      .map(([label, value]) => ({ label, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);
  }, [data.citizens]);

  const totalPropertyValue = useMemo(
    () => data.properties.reduce((sum, property) => sum + Number(property.estimatedValue || 0), 0),
    [data.properties]
  );

  const alerts = [
    {
      title: "أسر بحاجة إلى متابعة",
      value: stats.householdsNeedingSupport,
      tone: stats.householdsNeedingSupport > 0 ? "warning" : "success",
      description: "ملفات اجتماعية تحتاج متابعة من البلدية أو اللجنة المختصة."
    },
    {
      title: "عقارات ضريبياً متأخرة",
      value: dataQuality.propertiesWithTaxIssues,
      tone: dataQuality.propertiesWithTaxIssues > 0 ? "danger" : "success",
      description: "عقارات تحتاج إلى مراجعة أو تذكير مالي."
    },
    {
      title: "مؤسسات قيد الترخيص",
      value: dataQuality.businessesPendingLicense,
      tone: dataQuality.businessesPendingLicense > 0 ? "info" : "success",
      description: "ملفات تنتظر قراراً أو استكمال مستندات."
    }
  ];

  const qualityActions = [
    {
      title: "ملفات سكان تحتاج استكمال",
      value: dataQuality.incompleteCitizens,
      tone: dataQuality.incompleteCitizens > 0 ? "warning" : "success",
      action: "citizens",
      actionLabel: "فتح السكان",
      description: "سجلات ينقصها رقم وطني أو هاتف أو تاريخ ولادة أو حي."
    },
    {
      title: "مواطنون من دون ربط أسري",
      value: dataQuality.citizensWithoutHousehold,
      tone: dataQuality.citizensWithoutHousehold > 0 ? "info" : "success",
      action: "households",
      actionLabel: "فتح الأسر",
      description: "يمكن ربطهم بأسر لتقوية التقارير الاجتماعية."
    },
    {
      title: "حالات اجتماعية مفتوحة",
      value: dataQuality.householdsNeedSupport,
      tone: dataQuality.householdsNeedSupport > 0 ? "danger" : "success",
      action: "reports",
      actionLabel: "فتح التقارير",
      description: "أسر تحتاج متابعة ميدانية أو دعم بلدي."
    }
  ];

  return (
    <div className="stack-xl">
      <div className="stats-grid four">
        <StatCard title="إجمالي المواطنين" value={stats.totalCitizens} subtitle="جميع السجلات داخل النظام" tone="teal" />
        <StatCard title="المقيمون الدائمون" value={stats.residentCitizens} subtitle="داخل النطاق البلدي" tone="blue" />
        <StatCard title="الأسر" value={stats.totalHouseholds} subtitle="أسر مرتبطة بالعناوين والأحياء" tone="amber" />
        <StatCard title="العقارات" value={stats.totalProperties} subtitle="ملفات الملكية والإشغال" tone="purple" />
      </div>

      <div className="dashboard-grid">
        <SectionBlock
          title="مؤشرات تشغيلية"
          subtitle="نظرة سريعة على الملفات النشطة داخل البلدية"
          actions={
            <button className="secondary-button" onClick={() => goTo("reports")}>
              فتح التقارير
            </button>
          }
        >
          <div className="mini-stat-grid">
            <div className="mini-stat">
              <span>المؤسسات النشطة</span>
              <strong>{formatNumber(stats.activeBusinesses)}</strong>
            </div>
            <div className="mini-stat">
              <span>قيمة العقارات التقديرية</span>
              <strong>{formatMoney(totalPropertyValue)}</strong>
            </div>
            <div className="mini-stat">
              <span>نسبة النساء المقيمات</span>
              <strong>{formatNumber(stats.residentCitizens ? Math.round((stats.women / stats.residentCitizens) * 100) : 0)}%</strong>
            </div>
            <div className="mini-stat">
              <span>نسبة الرجال المقيمين</span>
              <strong>{formatNumber(stats.residentCitizens ? Math.round((stats.men / stats.residentCitizens) * 100) : 0)}%</strong>
            </div>
          </div>

          <div className="alert-grid">
            {alerts.map((alert) => (
              <div key={alert.title} className={`alert-card tone-${alert.tone}`}>
                <div className="alert-head">
                  <span>{alert.title}</span>
                  <Badge tone={alert.tone}>{formatNumber(alert.value)}</Badge>
                </div>
                <p>{alert.description}</p>
              </div>
            ))}
          </div>
        </SectionBlock>

        <SectionBlock
          title="أنشطة حديثة"
          subtitle="آخر عمليات الإضافة والتحديث والحذف داخل النظام"
          actions={
            <button className="ghost-button" onClick={() => goTo("settings")}>
              النسخ الاحتياطي
            </button>
          }
        >
          <div className="activity-list">
            {data.activities.slice(0, 6).map((activity) => (
              <article key={activity.id} className="activity-item">
                <div className={`activity-dot tone-${activity.tone}`} />
                <div>
                  <strong>{activity.title}</strong>
                  <p>{activity.description}</p>
                </div>
                <time>{relativeTimeFromNow(activity.createdAt)}</time>
              </article>
            ))}
          </div>
        </SectionBlock>
      </div>

      <div className="dashboard-grid">
        <SectionBlock
          title="جودة البيانات"
          subtitle="متابعة ما يحتاج تنظيفاً أو استكمالاً قبل التوسع بالنظام"
          actions={<Badge tone="info">جديد</Badge>}
        >
          <div className="stack-md">
            {qualityActions.map((item) => (
              <div key={item.title} className="action-card">
                <div>
                  <strong>{item.title}</strong>
                  <p>{item.description}</p>
                </div>
                <div className="action-card-meta">
                  <Badge tone={item.tone}>{formatNumber(item.value)}</Badge>
                  <button className="ghost-button" onClick={() => goTo(item.action)}>
                    {item.actionLabel}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </SectionBlock>

        <SectionBlock
          title="أكثر الأحياء من حيث عدد السكان"
          subtitle="يمكن استخدامه لتحديد الأولويات الميدانية والخدمات"
          actions={
            <button className="ghost-button" onClick={() => goTo("citizens")}>
              إدارة السكان
            </button>
          }
        >
          <ProgressList items={districtSummary} />
        </SectionBlock>
      </div>

      <div className="dashboard-grid">
        <SectionBlock
          title="توزيع الأعمار"
          subtitle="يساعد البلدية على فهم الفئات العمرية الأكثر حضوراً"
          actions={<Badge tone="info">محدّث تلقائياً</Badge>}
        >
          <ProgressList items={ageGroups} />
        </SectionBlock>

        <SectionBlock
          title="أولوية المتابعة"
          subtitle="نقاط سريعة تساعد الموظف على ترتيب العمل اليومي"
        >
          <div className="stack-md">
            <div className="list-card compact">
              <span>ملفات ناقصة البيانات</span>
              <strong>{formatNumber(dataQuality.incompleteCitizens)}</strong>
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
    </div>
  );
}
