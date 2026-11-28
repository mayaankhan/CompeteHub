import { useState } from "react";
import { FaTrophy, FaBookmark, FaClipboardList, FaClock } from "react-icons/fa";
import StatCard from "../components/StatCard";
import SearchBar from "../components/SearchBar";
import FilterPanel from "../components/FilterPanel";
import CompetitionCard from "../components/CompetitionCard";
import StatusBadge from "../components/StatusBadge";
import LoadingSpinner from "../components/LoadingSpinner";
import FormField from "../components/FormField";
import { mockCompetitions } from "../mock/competitions";

const emptyFilters = { category: "", mode: "", deadline: "", sort: "deadline" };

export default function Stage2Preview() {
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState(emptyFilters);
  const [savedIds, setSavedIds] = useState([]);

  const handleFilterChange = (name, value) =>
    setFilters({ ...filters, [name]: value });
  const toggleSave = (id) =>
    setSavedIds(
      savedIds.includes(id)
        ? savedIds.filter((s) => s !== id)
        : [...savedIds, id],
    );

  return (
    <>
      <div className="ch-page-header">
        <h1>Component Preview</h1>
        <p className="text-secondary mb-0">
          Temporary page to check Stage 2 components.
        </p>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-12 col-sm-6 col-xl-3">
          <StatCard icon={FaTrophy} label="Competitions" value="24" />
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <StatCard
            icon={FaBookmark}
            label="Saved"
            value={savedIds.length}
            variant="success"
          />
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <StatCard
            icon={FaClipboardList}
            label="Registered"
            value="3"
            variant="warning"
          />
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <StatCard
            icon={FaClock}
            label="Closing soon"
            value="2"
            variant="danger"
          />
        </div>
      </div>

      <div className="d-flex flex-wrap gap-2 mb-4">
        {[
          "draft",
          "pending",
          "approved",
          "rejected",
          "registered",
          "completed",
        ].map((s) => (
          <StatusBadge key={s} status={s} />
        ))}
      </div>

      <div className="mb-3">
        <SearchBar value={search} onChange={setSearch} />
      </div>
      <div className="mb-4">
        <FilterPanel
          filters={filters}
          onChange={handleFilterChange}
          onReset={() => setFilters(emptyFilters)}
        />
      </div>

      <div className="row g-3 mb-4">
        {mockCompetitions.map((c) => (
          <div key={c.id} className="col-12 col-md-6 col-xxl-4">
            <CompetitionCard
              competition={c}
              isSaved={savedIds.includes(c.id)}
              onToggleSave={toggleSave}
            />
          </div>
        ))}
      </div>

      <div className="ch-card mb-4" style={{ maxWidth: 420 }}>
        <FormField
          label="Example field"
          name="demo"
          placeholder="Type something"
        />
        <FormField
          label="Field with an error"
          name="demo2"
          error="This field is required."
        />
      </div>

      <LoadingSpinner />
    </>
  );
}

export function AuthPreview() {
  return (
    <>
      <h1 className="h4 mb-3">Auth layout preview</h1>
      <FormField
        label="Email"
        name="email"
        type="email"
        placeholder="you@university.edu.pk"
      />
      <FormField
        label="Password"
        name="password"
        type="password"
        error="Password is required."
      />
      <button className="btn btn-primary w-100">Login</button>
    </>
  );
}
