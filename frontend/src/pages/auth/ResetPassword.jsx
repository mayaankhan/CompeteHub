import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import FormField from "../../components/FormField";
import { resetPassword } from "../../services/authService";
import { validatePassword, validateConfirm } from "../../utils/validators";
import { USE_MOCK } from "../../config/env";

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get("token") || (USE_MOCK ? "demo-token" : "");

  const [form, setForm] = useState({
    password: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError("");

    const newErrors = {
      password: validatePassword(form.password),
      confirmPassword: validateConfirm(form.password, form.confirmPassword),
    };
    setErrors(newErrors);
    if (Object.values(newErrors).some(Boolean)) return;

    setLoading(true);
    try {
      const result = await resetPassword(token, form.password);
      setSuccess(result.message);
      setTimeout(() => navigate("/login"), 2000);
    } catch (err) {
      setServerError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <h1 className="h4 mb-1">Set a new password</h1>
      <p className="text-secondary mb-4">
        Choose a strong password for your account.
      </p>

      {!USE_MOCK ? (
        <div className="alert alert-info">
          Password reset is currently unavailable. Please contact an
          administrator for assistance.
        </div>
      ) : success ? (
        <div className="alert alert-success">{success}</div>
      ) : (
        <>
          {serverError && (
            <div className="alert alert-danger py-2">{serverError}</div>
          )}
          <form onSubmit={handleSubmit} noValidate>
            <FormField
              label="New password"
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              error={errors.password}
              autoComplete="new-password"
            />
            <FormField
              label="Confirm new password"
              name="confirmPassword"
              type="password"
              value={form.confirmPassword}
              onChange={handleChange}
              error={errors.confirmPassword}
              autoComplete="new-password"
            />
            <button
              type="submit"
              className="btn btn-primary w-100"
              disabled={loading}
            >
              {loading ? "Resetting..." : "Reset password"}
            </button>
          </form>
        </>
      )}

      <p className="text-center small mt-4 mb-0">
        <Link to="/login">Back to login</Link>
      </p>
    </>
  );
}
