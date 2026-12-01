import { useState, useMemo } from "react";
import { FaSearch } from "react-icons/fa";
import PageHeader from "../../components/PageHeader";
import SearchBar from "../../components/SearchBar";
import FilterPanel from "../../components/FilterPanel";
import CompetitionCard from "../../components/CompetitionCard";
import LoadingSpinner from "../../components/LoadingSpinner";
import ErrorAlert from "../../components/ErrorAlert";
import EmptyState from "../../components/EmptyState";
import useAsyncData from "../../hooks/useAsyncData";
import useSavedIds from "../../hooks/useSavedIds";
import { getApprovedCompetitions } from "../../services/competitionService";
import { filterCompetitions } from "../../utils/competitionFilters";

const emptyFilters = { category: "", mode: "", deadline: "", sort: "deadline" };

export default function BrowseCompetitions() {
  const { data, loading, error, reload } = useAsyncData(
    getApprovedCompetitions,
    [],
  );
  const { savedIds, toggleSave } = useSavedIds();
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState(emptyFilters);

  const results = useMemo(
    () => filterCompetitions(data || [], search, filters),
    [data, search, filters],
  );

  const handleFilterChange = (name, value) =>
    setFilters({ ...filters, [name]: value });
  const resetAll = () => {
    setSearch("");
    setFilters(emptyFilters);
  };

  return (
    <>
      <PageHeader
        title="Browse Competitions"
        subtitle="Hackathons, contests and workshops from universities across Pakistan."
      />

      <div className="mb-3">
        <SearchBar value={search} onChange={setSearch} />
      </div>
      <div className="mb-4">
        <FilterPanel
          filters={filters}
          onChange={handleFilterChange}
          onReset={resetAll}
        />
      </div>

      {error && <ErrorAlert message={error} onRetry={reload} />}
      {loading && !data && <LoadingSpinner label="Loading competitions..." />}

      {data && (
        <>
          <p className="text-secondary small">
            Showing {results.length} of {data.length} competitions
          </p>

          {results.length === 0 ? (
            <EmptyState
              icon={FaSearch}
              title="No competitions found"
              message="Try a different search or clear your filters."
              action={
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={resetAll}
                >
                  Clear search and filters
                </button>
              }
            />
          ) : (
            <div className="row g-3">
              {results.map((c) => (
                <div key={c.id} className="col-12 col-md-6 col-xxl-4">
                  <CompetitionCard
                    competition={c}
                    isSaved={savedIds.includes(c.id)}
                    onToggleSave={toggleSave}
                  />
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </>
  );
}
