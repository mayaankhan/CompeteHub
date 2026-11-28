import { FaTrophy } from "react-icons/fa";

export default function Stage1Check() {
  const apiUrl = import.meta.env.VITE_API_BASE_URL;

  return (
    <main className="stage1-card">
      <h1 className="h3 mb-3">
        <FaTrophy className="accent me-2" />
        CompeteHub
      </h1>
      <p className="text-secondary">
        Stage 1 check: React, Vite, Bootstrap, Router and the dark theme are
        working.
      </p>
      <p className="mb-4">
        API base URL: <code>{apiUrl || "NOT SET - check your .env file"}</code>
      </p>
      <div className="d-flex gap-2">
        <button className="btn btn-primary">Save</button>
        <button className="btn btn-outline-secondary">Details</button>
      </div>
    </main>
  );
}
