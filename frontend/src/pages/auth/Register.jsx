import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import FormField from "../../components/FormField";
import useAuth from "../../hooks/useAuth";
import {
  validateEmail,
  validatePassword,
  validateConfirm,
  validateMinLength,
} from "../../utils/validators";
import { INTERESTS, SKILLS, ROLE_HOME } from "../../config/constants";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "student",
    interests: [],
    skills: [],
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
  };

  // Add or remove an item from the interests / skills list
  const toggleItem = (field, item) => {
    const current = form[field];
    const updated = current.includes(item)
      ? current.filter((i) => i !== item)
      : [...current, item];
    setForm({ ...form, [field]: updated });
    setErrors({ ...errors, [field]: "" });
  };

  const validate = () => {
    const result = {
      name: validateMinLength(form.name, 2, "Full name"),
      email: validateEmail(form.email),
      password: validatePassword(form.password),
      confirmPassword: validateConfirm(form.password, form.confirmPassword),
    };
    if (form.name.trim().length > 100) {
      result.name = "Full name must be under 100 characters.";
    }
    if (form.role === "student") {
      if (form.interests.length === 0)
        result.interests = "Pick at least one interest.";
      if (form.skills.length === 0) result.skills = "Pick at least one skill.";
    }
    return result;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError("");

    const newErrors = validate();
    setErrors(newErrors);
    if (Object.values(newErrors).some(Boolean)) return;

    // Only students send interests and skills
    const payload = { ...form };
    if (form.role !== "student") {
      delete payload.interests;
      delete payload.skills;
    }

    setLoading(true);
    try {
      const user = await register(payload);
      navigate(ROLE_HOME[user.role], { replace: true });
    } catch (err) {
      setServerError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const renderChips = (field, options) => (
    <div className="ch-chip-picker">
      {options.map((item) => (
        <button
          type="button"
          key={item}
          className={`ch-pick ${form[field].includes(item) ? "selected" : ""}`}
          onClick={() => toggleItem(field, item)}
          aria-pressed={form[field].includes(item)}
        >
          {item}
        </button>
      ))}
    </div>
  );

  return (
    <>
      <h1 className="h4 mb-1">Create your account</h1>
      <p className="text-secondary mb-4">Join CompeteHub in a minute.</p>

      {serverError && (
        <div className="alert alert-danger py-2">{serverError}</div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <FormField
          label="Full name"
          name="name"
          value={form.name}
          onChange={handleChange}
          error={errors.name}
          autoComplete="name"
        />
        <FormField
          label="University email"
          name="email"
          type="email"
          value={form.email}
          onChange={handleChange}
          error={errors.email}
          placeholder="you@university.edu.pk"
          autoComplete="email"
        />
        <FormField
          label="Password"
          name="password"
          type="password"
          value={form.password}
          onChange={handleChange}
          error={errors.password}
          autoComplete="new-password"
        />
        <FormField
          label="Confirm password"
          name="confirmPassword"
          type="password"
          value={form.confirmPassword}
          onChange={handleChange}
          error={errors.confirmPassword}
          autoComplete="new-password"
        />

        <FormField
          label="I am registering as"
          name="role"
          as="select"
          value={form.role}
          onChange={handleChange}
        >
          <option value="student">Student</option>
          <option value="organizer">Organizer</option>
        </FormField>

        {form.role === "student" && (
          <>
            <div className="mb-3">
              <label className="form-label">Your interests</label>
              {renderChips("interests", INTERESTS)}
              {errors.interests && (
                <div className="ch-field-error">{errors.interests}</div>
              )}
            </div>
            <div className="mb-3">
              <label className="form-label">Your skills</label>
              {renderChips("skills", SKILLS)}
              {errors.skills && (
                <div className="ch-field-error">{errors.skills}</div>
              )}
            </div>
          </>
        )}

        <button
          type="submit"
          className="btn btn-primary w-100 mt-2"
          disabled={loading}
        >
          {loading ? "Creating account..." : "Register"}
        </button>
      </form>

      <p className="text-center text-secondary small mt-4 mb-0">
        Already have an account? <Link to="/login">Log in</Link>
      </p>
    </>
  );
}
