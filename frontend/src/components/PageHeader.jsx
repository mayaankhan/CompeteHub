export default function PageHeader({ title, subtitle, actions }) {
  return (
    <div className="ch-page-header d-flex flex-wrap justify-content-between align-items-start gap-3">
      <div>
        <h1>{title}</h1>
        {subtitle && <p className="text-secondary mb-0">{subtitle}</p>}
      </div>
      {actions && <div>{actions}</div>}
    </div>
  );
}
