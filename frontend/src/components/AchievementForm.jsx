import { useState } from "react";
import { FaFilePdf, FaUpload, FaCheckCircle } from "react-icons/fa";
import FormField from "./FormField";
import { validateMinLength, validateRequired } from "../utils/validators";
import { fileToDataUrl } from "../utils/fileUtils";
import { addDays } from "../utils/dateUtils";
import { toDateInputValue } from "../utils/normalizeBackend";
import { CERT_TYPES, MAX_CERT_MB } from "../config/constants";
import { USE_MOCK } from "../config/env";

export default function AchievementForm({
  initial,
  onSubmit,
  onCancel,
  saving,
}) {
  const today = addDays(0);

  const [form, setForm] = useState({
    competitionName: initial?.competitionName || "",
    date: toDateInputValue(initial?.date || initial?.competitionDate),
    result: initial?.result || "",
    description: initial?.description || "",
    certificate: initial?.certificate || null,
  });
  const [errors, setErrors] = useState({});

  const hasExistingRemoteCert = Boolean(
    !USE_MOCK && initial?.hasCertificate && !form.certificate?.dataUrl,
  );

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
  };

  const handleFile = async (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;

    if (!CERT_TYPES.includes(file.type)) {
      setErrors({ ...errors, certificate: "Upload a PDF, PNG or JPG file." });
      return;
    }
    if (file.size > MAX_CERT_MB * 1024 * 1024) {
      setErrors({
        ...errors,
        certificate: `File must be ${MAX_CERT_MB} MB or smaller.`,
      });
      return;
    }
    try {
      const dataUrl = await fileToDataUrl(file);
      setForm({
        ...form,
        certificate: { name: file.name, type: file.type, dataUrl },
      });
      setErrors({ ...errors, certificate: "" });
    } catch (err) {
      setErrors({ ...errors, certificate: err.message });
    }
  };

  const validate = () => {
    const maxDesc = USE_MOCK ? 500 : 2000;
    const result = {
      competitionName: validateMinLength(
        form.competitionName,
        2,
        "Competition name",
      ),
      date: validateRequired(form.date, "Date"),
      result: validateRequired(form.result, "Result or position"),
    };
    if (form.competitionName.trim().length > 150) {
      result.competitionName = "Keep the competition name under 150 characters.";
    }
    if (form.result.trim().length > 100) {
      result.result = "Keep the result under 100 characters.";
    }
    if (!result.date && form.date > today) {
      result.date = "Date cannot be in the future.";
    }
    if (form.description.length > maxDesc) {
      result.description = `Keep the description under ${maxDesc} characters.`;
    }
    return result;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const newErrors = validate();
    setErrors(newErrors);
    if (Object.values(newErrors).some(Boolean)) return;
    onSubmit(form);
  };

  const cert = form.certificate;

  return (
    <form onSubmit={handleSubmit} noValidate>
      <FormField
        label="Competition name"
        name="competitionName"
        value={form.competitionName}
        onChange={handleChange}
        error={errors.competitionName}
      />
      <div className="row">
        <div className="col-12 col-sm-6">
          <FormField
            label="Competition date"
            name="date"
            type="date"
            max={today}
            value={form.date}
            onChange={handleChange}
            error={errors.date}
          />
        </div>
        <div className="col-12 col-sm-6">
          <FormField
            label="Result / position"
            name="result"
            placeholder="e.g. 1st place, Finalist"
            value={form.result}
            onChange={handleChange}
            error={errors.result}
          />
        </div>
      </div>
      <FormField
        label="Description (optional)"
        name="description"
        as="textarea"
        value={form.description}
        onChange={handleChange}
        error={errors.description}
      />

      <div className="mb-3">
        <label className="form-label">
          Certificate (PDF, PNG or JPG, max {MAX_CERT_MB} MB)
        </label>
        {hasExistingRemoteCert && (
          <div className="small text-success mb-2">
            <FaCheckCircle className="me-1" />A certificate is already attached.
            Choose a new file below to replace it.
          </div>
        )}
        {cert ? (
          <div className="ch-cert-preview">
            {(cert.type || "").startsWith("image/") ? (
              <img
                src={cert.dataUrl}
                alt="Certificate preview"
                className="ch-cert-thumb"
              />
            ) : (
              <div className="ch-cert-file">
                <FaFilePdf /> {cert.name}
              </div>
            )}
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary mt-2"
              onClick={() => setForm({ ...form, certificate: null })}
            >
              Remove selected file
            </button>
          </div>
        ) : (
          <label className="ch-upload">
            <FaUpload className="me-2" />
            {hasExistingRemoteCert ? "Replace certificate file" : "Click to choose a file"}
            <input
              type="file"
              accept=".pdf,.png,.jpg,.jpeg"
              onChange={handleFile}
            />
          </label>
        )}
        {errors.certificate && (
          <div className="ch-field-error">{errors.certificate}</div>
        )}
      </div>

      <div className="d-flex justify-content-end gap-2">
        <button
          type="button"
          className="btn btn-outline-secondary"
          onClick={onCancel}
        >
          Cancel
        </button>
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? "Saving..." : "Save achievement"}
        </button>
      </div>
    </form>
  );
}
