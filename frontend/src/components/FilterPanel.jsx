import {
  CATEGORIES,
  MODES,
  DEADLINE_OPTIONS,
  SORT_OPTIONS,
} from "../config/constants";

export default function FilterPanel({ filters, onChange, onReset }) {
  return (
    <div className="ch-card ch-filter-panel">
      <div className="row g-3 align-items-end">
        <div className="col-12 col-md-6 col-xl-3">
          <label className="form-label" htmlFor="filter-category">
            Category
          </label>
          <select
            id="filter-category"
            className="form-select"
            value={filters.category}
            onChange={(e) => onChange("category", e.target.value)}
          >
            <option value="">All categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="col-12 col-md-6 col-xl-3">
          <label className="form-label" htmlFor="filter-mode">
            Mode
          </label>
          <select
            id="filter-mode"
            className="form-select"
            value={filters.mode}
            onChange={(e) => onChange("mode", e.target.value)}
          >
            <option value="">Online and on-site</option>
            {MODES.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>

        <div className="col-12 col-md-6 col-xl-3">
          <label className="form-label" htmlFor="filter-deadline">
            Deadline
          </label>
          <select
            id="filter-deadline"
            className="form-select"
            value={filters.deadline}
            onChange={(e) => onChange("deadline", e.target.value)}
          >
            {DEADLINE_OPTIONS.map((d) => (
              <option key={d.value} value={d.value}>
                {d.label}
              </option>
            ))}
          </select>
        </div>

        <div className="col-12 col-md-6 col-xl-3">
          <label className="form-label" htmlFor="filter-sort">
            Sort by
          </label>
          <div className="d-flex gap-2">
            <select
              id="filter-sort"
              className="form-select"
              value={filters.sort}
              onChange={(e) => onChange("sort", e.target.value)}
            >
              {SORT_OPTIONS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
            <button
              type="button"
              className="btn btn-outline-secondary"
              onClick={onReset}
            >
              Reset
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
