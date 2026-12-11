import { useState } from "react";
import { Link } from "react-router-dom";
import FormField from "./FormField";
import ChipPicker from "./ChipPicker";
import { CATEGORIES, MODES, INTERESTS, SKILLS } from "../config/constants";
import { USE_MOCK } from "../config/env";
import {
  validateMinLength,
  validateRequired,
  validateUrl,
} from "../utils/validators";
import { addDays } from "../utils/dateUtils";
import { toDateInputValue } from "../utils/normalizeBackend";

export default function CompetitionForm({
  initial,
  onSubmit,
  saving,
  submitLabel,
  cancelTo,
  allowPastDeadline = false,
}) {
  const today = addDays(0);
  const initialMode = initial?.mode || "Online";

  const [form, setForm] = useState({
    title: initial?.title || "",
    organizer: typeof initial?.organizer === "string" ? initial.organizer : "",
    category: initial?.category || "",
    mode: MODES.includes(initialMode) ? initialMode : MODES[0],
    location: initialMode !== "Online" ? initial?.location || "" : "",
    prize: initial?.prize || "",
    deadline: toDateInputValue(initial?.deadline || initial?.registrationDeadline),
    startDate: toDateInputValue(initial?.startDate),
    endDate: toDateInputValue(initial?.endDate),
    topics: initial?.topics || [],
    requiredSkills: initial?.requiredSkills || [],
    eligibility: initial?.eligibility || "",
    description: initial?.description || "",
    registrationUrl: initial?.registrationUrl || "",
  });
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
  };

  const toggleItem = (field, item) => {
    const current = form[field];
    const updated = current.includes(item)
      ? current.filter((i) => i !== item)
      : [...current, item];
    setForm({ ...form, [field]: updated });
    setErrors({ ...errors, [field]: "" });
  };

  const validate = () => {
    const needsLocation = form.mode !== "Online";
    const descMin = USE_MOCK ? 30 : 10;
    const descMax = USE_MOCK ? 1000 : 5000;
    const titleMin = USE_MOCK ? 5 : 3;
    const titleMax = USE_MOCK ? 100 : 150;
    const eligMin = USE_MOCK ? 10 : 3;

    const result = {
      title: validateMinLength(form.title, titleMin, "Competition name"),
      category: form.category ? "" : "Choose a category.",
      description: validateMinLength(form.description, descMin, "Description"),
      eligibility: validateMinLength(form.eligibility, eligMin, "Eligibility"),
      registrationUrl:
        USE_MOCK || form.registrationUrl.trim()
          ? validateUrl(form.registrationUrl)
          : "",
      location: needsLocation ? validateRequired(form.location, "Location") : "",
    };

    if (USE_MOCK) {
      result.organizer = validateRequired(form.organizer, "Organizer name");
      result.prize = validateRequired(form.prize, "Prize");
      result.topics = form.topics.length
        ? ""
        : "Choose at least one related topic.";
    }

    if (form.title.trim().length > titleMax) {
      result.title = `Keep the name under ${titleMax} characters.`;
    }
    if (form.description.trim().length > descMax) {
      result.description = `Keep the description under ${descMax} characters.`;
    }

    if (!form.deadline) {
      result.deadline = "Registration deadline is required.";
    } else if (!allowPastDeadline && form.deadline < today) {
      result.deadline = "The deadline can't be in the past.";
    }

    if (!form.startDate) result.startDate = "Start date is required.";

    if (!form.endDate) {
      result.endDate = "End date is required.";
    } else if (form.startDate && form.endDate < form.startDate) {
      result.endDate = "The end date can't be before the start date.";
    }

    if (!result.deadline && form.startDate && form.deadline > form.startDate) {
      result.deadline = "The deadline can't be after the start date.";
    }
    return result;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const newErrors = validate();
    setErrors(newErrors);
    if (Object.values(newErrors).some(Boolean)) {
      setTimeout(() => {
        document
          .querySelector(".is-invalid, .ch-field-error")
          ?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 0);
      return;
    }
    onSubmit(form);
  };

  const maxDesc = USE_MOCK ? 1000 : 5000;

  return (
    <form onSubmit={handleSubmit} noValidate className="ch-form-wide">
      <div className="ch-card mb-3">
        <h2 className="ch-section-title">Basic information</h2>
        <FormField
          label="Competition name"
          name="title"
          value={form.title}
          onChange={handleChange}
          error={errors.title}
        />
        {USE_MOCK && (
          <FormField
            label="Organizer (society, club or university)"
            name="organizer"
            value={form.organizer}
            onChange={handleChange}
            error={errors.organizer}
            placeholder="e.g. Code Society, NED University"
          />
        )}
        <div className="row">
          <div className={USE_MOCK ? "col-12 col-md-6" : "col-12"}>
            <FormField
              label="Category"
              name="category"
              as="select"
              value={form.category}
              onChange={handleChange}
              error={errors.category}
            >
              <option value="">Choose a category</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </FormField>
          </div>
          {USE_MOCK && (
            <div className="col-12 col-md-6">
              <FormField
                label="Prize"
                name="prize"
                value={form.prize}
                onChange={handleChange}
                error={errors.prize}
                placeholder="e.g. PKR 50,000 or Certificate"
              />
            </div>
          )}
        </div>
        <FormField
          label="Description"
          name="description"
          as="textarea"
          value={form.description}
          onChange={handleChange}
          error={errors.description}
        />
        <div className="ch-hint">
          {form.description.length}/{maxDesc} characters
        </div>
      </div>

      <div className="ch-card mb-3">
        <h2 className="ch-section-title">Dates and location</h2>
        <div className="row">
          <div className="col-12 col-md-4">
            <FormField
              label="Registration deadline"
              name="deadline"
              type="date"
              min={allowPastDeadline ? undefined : today}
              value={form.deadline}
              onChange={handleChange}
              error={errors.deadline}
            />
          </div>
          <div className="col-12 col-md-4">
            <FormField
              label="Start date"
              name="startDate"
              type="date"
              value={form.startDate}
              onChange={handleChange}
              error={errors.startDate}
            />
          </div>
          <div className="col-12 col-md-4">
            <FormField
              label="End date"
              name="endDate"
              type="date"
              value={form.endDate}
              onChange={handleChange}
              error={errors.endDate}
            />
          </div>
        </div>
        <div className="row">
          <div className="col-12 col-md-4">
            <FormField
              label="Mode"
              name="mode"
              as="select"
              value={form.mode}
              onChange={handleChange}
            >
              {MODES.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </FormField>
          </div>
          {form.mode !== "Online" && (
            <div className="col-12 col-md-8">
              <FormField
                label="Location"
                name="location"
                value={form.location}
                onChange={handleChange}
                error={errors.location}
                placeholder="e.g. IBA Karachi, Main Campus"
              />
            </div>
          )}
        </div>
      </div>

      <div className="ch-card mb-3">
        <h2 className="ch-section-title">Who is it for?</h2>
        <FormField
          label="Eligibility"
          name="eligibility"
          as="textarea"
          value={form.eligibility}
          onChange={handleChange}
          error={errors.eligibility}
          placeholder="Who can participate? Team size? Any requirements?"
        />

        {USE_MOCK && (
          <div className="mb-3">
            <label className="form-label">Related topics</label>
            <ChipPicker
              options={INTERESTS}
              selected={form.topics}
              onToggle={(item) => toggleItem("topics", item)}
            />
            <div className="ch-hint">
              Used to recommend this competition to matching students.
            </div>
            {errors.topics && (
              <div className="ch-field-error">{errors.topics}</div>
            )}
          </div>
        )}

        <div className="mb-1">
          <label className="form-label">Required skills (optional)</label>
          <ChipPicker
            options={SKILLS}
            selected={form.requiredSkills}
            onToggle={(item) => toggleItem("requiredSkills", item)}
          />
        </div>
      </div>

      <div className="ch-card mb-3">
        <h2 className="ch-section-title">Registration</h2>
        <FormField
          label={USE_MOCK ? "Registration link" : "Registration link (optional)"}
          name="registrationUrl"
          type="url"
          value={form.registrationUrl}
          onChange={handleChange}
          error={errors.registrationUrl}
          placeholder="https://..."
        />
      </div>

      <div className="d-flex justify-content-end gap-2 mb-4">
        <Link to={cancelTo} className="btn btn-outline-secondary">
          Cancel
        </Link>
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? "Saving..." : submitLabel}
        </button>
      </div>
    </form>
  );
}
