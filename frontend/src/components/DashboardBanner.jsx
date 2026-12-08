import ImageLoop from "./ImageLoop";

// Welcome banner with a looping picture on the right.
// pill and children (buttons) are optional.
export default function DashboardBanner({ pill, title, subtitle, children }) {
  return (
    <section className="ch-banner">
      <div className="ch-banner-text">
        {pill && <span className="ch-banner-pill">{pill}</span>}
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
        {children && <div className="ch-banner-actions">{children}</div>}
      </div>
      <ImageLoop />
    </section>
  );
}
