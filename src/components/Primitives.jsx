import { formatNumber } from "../utils/format";

export function SectionBlock({ title, subtitle, actions, children }) {
  return (
    <section className="surface section-block">
      <div className="section-head">
        <div>
          <h2>{title}</h2>
          {subtitle ? <p>{subtitle}</p> : null}
        </div>
        {actions ? <div className="section-actions">{actions}</div> : null}
      </div>
      {children}
    </section>
  );
}

export function StatCard({ title, value, subtitle, tone = "teal" }) {
  return (
    <article className={`surface stat-card tone-${tone}`}>
      <div className="stat-label">{title}</div>
      <div className="stat-value">{typeof value === "number" ? formatNumber(value) : value}</div>
      {subtitle ? <div className="stat-subtitle">{subtitle}</div> : null}
    </article>
  );
}

export function Badge({ children, tone = "neutral" }) {
  return <span className={`badge badge-${tone}`}>{children}</span>;
}

export function EmptyState({ title, description }) {
  return (
    <div className="empty-state">
      <strong>{title}</strong>
      <p>{description}</p>
    </div>
  );
}

export function ProgressList({ items, formatter = formatNumber }) {
  const maxValue = Math.max(...items.map((item) => item.value), 1);
  return (
    <div className="progress-list">
      {items.map((item) => (
        <div key={item.label} className="progress-row">
          <div className="progress-meta">
            <span>{item.label}</span>
            <strong>{formatter(item.value)}</strong>
          </div>
          <div className="progress-track">
            <span style={{ width: `${(item.value / maxValue) * 100}%` }} />
          </div>
        </div>
      ))}
    </div>
  );
}
