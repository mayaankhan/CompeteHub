export default function FormField({
  label,
  name,
  as = "input",
  type = "text",
  value,
  onChange,
  error,
  placeholder,
  children,
  ...rest
}) {
  const id = `field-${name}`;
  const className = `${as === "select" ? "form-select" : "form-control"} ${error ? "is-invalid" : ""}`;
  const shared = { id, name, value, onChange, className, ...rest };

  return (
    <div className="mb-3">
      <label htmlFor={id} className="form-label">
        {label}
      </label>
      {as === "select" && <select {...shared}>{children}</select>}
      {as === "textarea" && (
        <textarea rows={4} placeholder={placeholder} {...shared} />
      )}
      {as === "input" && (
        <input type={type} placeholder={placeholder} {...shared} />
      )}
      {error && <div className="invalid-feedback">{error}</div>}
    </div>
  );
}
