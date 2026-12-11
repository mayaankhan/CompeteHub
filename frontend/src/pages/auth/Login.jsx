import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import FormField from "../../components/FormField";
import useAuth from "../../hooks/useAuth";
import { validateEmail, validateRequired } from "../../utils/validators";
import { ROLE_HOME } from "../../config/constants";
import { USE_MOCK } from "../../config/env";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError("");

    const newErrors = {
      email: validateEmail(form.email),
      password: validateRequired(form.password, "Password"),
    };
    setErrors(newErrors);
    if (Object.values(newErrors).some(Boolean)) return;

    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      // Go back to the page they wanted, or to their dashboard
      const destination =
        location.state?.from?.pathname || ROLE_HOME[user.role];
      navigate(destination, { replace: true });
    } catch (err) {
      setServerError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <h1 className="h4 mb-1">Welcome back</h1>
      <p className="text-secondary mb-4">Log in to continue to CompeteHub.</p>

      {serverError && (
        <div className="alert alert-danger py-2">{serverError}</div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <FormField
          label="Email"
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
          placeholder="Your password"
          autoComplete="current-password"
        />

        {USE_MOCK && (
          <div className="text-end mb-3">
            <Link to="/forgot-password" className="small">
              Forgot password?
            </Link>
          </div>
        )}

        <button
          type="submit"
          className="btn btn-primary w-100"
          disabled={loading}
        >
          {loading ? "Logging in..." : "Login"}
        </button>
      </form>

      <p className="text-center text-secondary small mt-4 mb-0">
        New to CompeteHub? <Link to="/register">Create an account</Link>
      </p>

      {USE_MOCK && (
        <div className="ch-demo-box mt-4">
          <strong>Demo accounts (mock mode)</strong>
          <div>student@demo.com / Student123</div>
          <div>organizer@demo.com / Organizer123</div>
          <div>admin@demo.com / Admin123</div>
        </div>
      )}
    </>
  );
}
