import { useState } from "react";
import { Link } from "react-router-dom";
import FormField from "../../components/FormField";
import { forgotPassword } from "../../services/authService";
import { validateEmail } from "../../utils/validators";
import { USE_MOCK } from "../../config/env";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validation = validateEmail(email);
    setError(validation);
    if (validation) return;

    setLoading(true);
    try {
      const result = await forgotPassword(email);
      setMessage(result.message);
    } catch (err) {
      setError(err?.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <h1 className="h4 mb-1">Forgot your password?</h1>
      <p className="text-secondary mb-4">
        {USE_MOCK
          ? "Enter your email and we'll send you a link to reset it."
          : "Self-service password reset is not enabled on this server yet."}
      </p>

      {!USE_MOCK ? (
        <div className="alert alert-info">
          Password reset is currently unavailable. Please contact an administrator
          for assistance.
        </div>
      ) : message ? (
        <div className="alert alert-success">{message}</div>
      ) : (
        <form onSubmit={handleSubmit} noValidate>
          <FormField
            label="Email"
            name="email"
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setError("");
            }}
            error={error}
            placeholder="you@university.edu.pk"
          />
          <button
            type="submit"
            className="btn btn-primary w-100"
            disabled={loading}
          >
            {loading ? "Sending..." : "Send reset link"}
          </button>
        </form>
      )}

      <p className="text-center small mt-4 mb-0">
        <Link to="/login">Back to login</Link>
      </p>
    </>
  );
}
