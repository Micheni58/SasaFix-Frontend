// src/pages/ServiceDiscovery/FindServices.jsx

import { useState, useEffect, useRef } from "react";
import { Search, ClipboardPlus, ArrowRight, Map as MapIcon, SlidersHorizontal, X } from "lucide-react";
import { useSearchParams, Link } from "react-router-dom";

import FilterSidebar from "../../components/filters/FilterSidebar";
import ProviderCard from "../../components/cards/ProviderCard";
import MapComponent from "../../components/maps/MapComponent";

import { useProviderSearch } from "../../hooks/userProviderSearch";
import Sidebar from "../../layout/Sidebar";
import Navbar from "../../components/Navbar";

const CARD_GRID = "grid grid-cols-3 gap-2 sm:gap-4 lg:grid-cols-[repeat(var(--provider-grid-columns,3),minmax(0,1fr))]";

const CARD_CELL = "w-full min-w-0 h-full";

const ProviderCardSkeleton = () => (
  <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm" aria-hidden="true">
    <div className="flex items-start justify-between gap-3">
      <div className="loading-skeleton h-14 w-14 rounded-full" />
      <div className="loading-skeleton h-6 w-20 rounded-full" />
    </div>
    <div className="mt-5 space-y-3">
      <div className="loading-skeleton h-5 w-2/3 rounded" />
      <div className="loading-skeleton h-4 w-1/2 rounded" />
      <div className="loading-skeleton h-4 w-3/4 rounded" />
      <div className="loading-skeleton h-4 w-1/3 rounded" />
    </div>
    <div className="mt-6 flex items-end justify-between border-t border-gray-100 pt-4">
      <div className="space-y-2">
        <div className="loading-skeleton h-3 w-16 rounded" />
        <div className="loading-skeleton h-5 w-24 rounded" />
      </div>
      <div className="loading-skeleton h-10 w-28 rounded-md" />
    </div>
  </div>
);

const FindServices = () => {
  const {
    providers,
    premiumProviders,
    categories,
    loading,
    error,
    filters,
    total,
    totalPages,
    set,
    setLocation,
    clearLocation,
    reset,
    goToPage,
  } = useProviderSearch();

  const [searchParams] = useSearchParams();

  const [showMap, setShowMap] = useState(false);
  const [showFilters, setShowFilters] = useState(false); // mobile filter toggle
  const [searchTerm, setSearchTerm] = useState(searchParams.get("search") || "");

  // Guard against infinite re-render loops if `set` is not memoized in the hook
  const lastSearchRef = useRef(null);

  useEffect(() => {
    const search = searchParams.get("search") || "";
    const category = searchParams.get("category") || "";
    const searchKey = JSON.stringify([search, category]);

    // Keep URL-driven searches and categories in sync without repeated updates.
    if (lastSearchRef.current === searchKey) return;
    lastSearchRef.current = searchKey;

    setSearchTerm(search);
    set("search", search);
    set("category", category);
  }, [searchParams, set]);

  useEffect(() => {
    if (!showFilters) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setShowFilters(false);
    };
    window.addEventListener("keydown", closeOnEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [showFilters]);

  const handleSearch = (event) => {
    event.preventDefault();
    set("search", searchTerm.trim());
    // Reset to page 1 on a new search to avoid empty paginated results
    set("page", 1);
  };

  const page = filters.page;

  const userLocation = filters.latitude
    ? { latitude: filters.latitude, longitude: filters.longitude }
    : null;

  return (
    <div className="service-discovery-page flex min-h-screen overflow-x-hidden bg-[#f8fafc]">
      <Sidebar role="client" />

      {/* ml-16 = always-visible mobile strip; desktop follows --sidebar-w (set by Sidebar.jsx) */}
      <div className="flex-1 ml-16 lg:ml-(--sidebar-w,18rem) transition-[margin] duration-300 min-w-0">
        <Navbar />

        <main className="mx-auto w-full min-w-0 max-w-[1600px] px-4 pb-6 pt-20 sm:px-6">
          {/* Header */}
          <section className="mb-5">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
              <h1 className="text-2xl font-bold text-gray-900">
                {filters.search
                  ? `Search Results for "${filters.search}"`
                  : "Find Services"}
              </h1>

              <p className="text-sm text-gray-500">
                {filters.search
                  ? `Showing providers matching "${filters.search}"`
                  : "Discover verified workers in your area"}
              </p>
            </div>

            <div className="flex flex-col gap-3 lg:flex-row lg:items-stretch lg:gap-4">
              {/* Search bar */}
              <form onSubmit={handleSearch} className="w-full lg:min-w-65 lg:flex-1">
                <label htmlFor="provider-search" className="sr-only">
                  Search services or providers
                </label>
                <div className="flex h-full items-center gap-2 rounded-lg border border-gray-200 bg-white p-2 shadow-sm focus-within:border-[#056db3] focus-within:ring-2 focus-within:ring-blue-100">
                  <Search size={19} className="ml-2 shrink-0 text-gray-400" aria-hidden="true" />
                  <input
                    id="provider-search"
                    type="search"
                    value={searchTerm}
                    onChange={(event) => setSearchTerm(event.target.value)}
                    placeholder="Search services or providers"
                    className="h-10 min-w-0 flex-1 border-0 bg-transparent px-2 text-sm text-gray-900 outline-none placeholder:text-gray-400"
                  />
                  <button
                    type="submit"
                    className="h-10 shrink-0 rounded-md bg-[#056db3] px-4 text-sm font-semibold text-white transition hover:bg-[#045b96] focus:outline-none focus:ring-2 focus:ring-[#056db3] focus:ring-offset-2"
                  >
                    Search
                  </button>
                </div>
              </form>

              {/* Banner */}
              <Link
                to="/client/quotes/new"
                className="group flex shrink-0 items-center gap-3 rounded-xl bg-linear-to-r from-[#056db3] to-[#0a8fe8] px-4 py-2.5 text-white shadow-sm transition hover:shadow-md"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/20">
                  <ClipboardPlus className="h-4 w-4 text-yellow-300" aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold leading-tight">
                    Can't find what you need?
                  </p>
                  <p className="text-xs leading-tight text-blue-50">
                    Post a job for custom quotes
                  </p>
                </div>
                <ArrowRight
                  className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </section>

          {/* Main Grid: stacked on mobile, side-by-side from lg up */}
          <div className="flex flex-col items-stretch gap-3 sm:gap-5 lg:flex-row lg:items-start">
            {/* Mobile-only filter toggle */}
            <button
              onClick={() => setShowFilters((prev) => !prev)}
              aria-expanded={showFilters}
              aria-controls="mobile-provider-filters"
              className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 shadow-sm transition hover:border-[#056db3] hover:text-[#056db3] lg:hidden"
            >
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              Filters
            </button>

            {/* Persistent desktop filters */}
            <div className="hidden lg:block lg:w-auto lg:shrink-0">
              <FilterSidebar
                filters={filters}
                categories={categories}
                onSet={set}
                onSetLocation={setLocation}
                onClearLocation={clearLocation}
                onReset={reset}
              />
            </div>

            {/* Content */}
            <div className="min-w-0 flex-1">
              {/* Results header + map toggle */}
              <div className="mb-4 flex items-center justify-between gap-3">
                <h2 className="text-lg font-semibold text-gray-900">
                  {loading ? (
                    <span role="status" aria-label="Loading provider count">
                      <span className="loading-skeleton inline-block h-5 w-32 rounded-md align-middle" aria-hidden="true" />
                    </span>
                  ) : (
                    `All Workers (${total})`
                  )}
                </h2>

                <button
                  onClick={() => setShowMap(!showMap)}
                  className={`flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm transition
                  ${
                    showMap
                      ? "border-[#056db3] bg-[#056db3] text-white"
                      : "border-gray-300 bg-white text-gray-700 hover:border-[#056db3] hover:text-[#056db3]"
                  }`}
                >
                  <MapIcon className="h-4 w-4" aria-hidden="true" />
                  {showMap ? "List View" : "Map View"}
                </button>
              </div>

              {/* Error */}
              {error && (
                <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-red-600">
                  {error}
                </div>
              )}

              <div
                className={
                  showMap ? "xl:grid xl:grid-cols-[minmax(0,1fr)_420px] xl:gap-5" : ""
                }
              >
                <div className="min-w-0">
                  {/* Premium */}
                  {premiumProviders.length > 0 && (
                    <div className="mb-8">
                      <div className="mb-4 flex items-center gap-3">
                        <span className="rounded-full border border-yellow-300 bg-yellow-50 px-3 py-1 text-xs font-semibold text-yellow-700">
                          Premium Workers
                        </span>
                        <span className="text-sm text-gray-500">
                          Top-rated and highly recommended
                        </span>
                      </div>

                      <div className={CARD_GRID}>
                        {premiumProviders.map((provider) => (
                          <div key={provider.id} className={CARD_CELL}>
                            <ProviderCard provider={provider} featured />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Loading */}
                  {loading && (
                    <div
                      className={CARD_GRID}
                      role="status"
                      aria-label="Loading service providers"
                      aria-busy="true"
                    >
                      {Array.from({ length: 6 }).map((_, index) => (
                        <div key={index} className={CARD_CELL}>
                          <ProviderCardSkeleton />
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Providers */}
                  {!loading && providers.length > 0 && (
                    <div className={CARD_GRID}>
                      {providers.map((provider) => (
                        <div key={provider.id} className={CARD_CELL}>
                          <ProviderCard provider={provider} />
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Empty State */}
                  {!loading && !error && providers.length === 0 && (
                    <div className="rounded-xl border border-gray-200 bg-white px-6 py-12 text-center shadow-sm">
                      <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-blue-50">
                        <Search className="h-8 w-8 text-[#056db3]" aria-hidden="true" />
                      </div>

                      <h3 className="mb-2 text-lg font-semibold text-gray-900">
                        No providers found
                      </h3>

                      <p className="mb-5 text-gray-500">
                        {filters.search
                          ? `No providers matched "${filters.search}".`
                          : "Try changing your search or filters."}
                      </p>

                      <button
                        onClick={reset}
                        className="rounded-lg bg-[#056db3] px-5 py-2 text-white transition hover:bg-[#045b96] focus:outline-none focus:ring-2 focus:ring-[#056db3] focus:ring-offset-2"
                      >
                        Clear Filters
                      </button>
                    </div>
                  )}

                  {/* Pagination */}
                  {!loading && totalPages > 1 && (
                    <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
                      <PagBtn
                        label="Previous"
                        disabled={page === 1}
                        onClick={() => goToPage(page - 1)}
                      />

                      {buildPages(page, totalPages).map((item, index) =>
                        item === "..." ? (
                          <span key={`gap-${index}`} className="px-2 text-gray-400">
                            ...
                          </span>
                        ) : (
                          <PagBtn
                            key={item}
                            label={item}
                            active={item === page}
                            onClick={() => goToPage(item)}
                          />
                        )
                      )}

                      <PagBtn
                        label="Next"
                        disabled={page === totalPages}
                        onClick={() => goToPage(page + 1)}
                      />
                    </div>
                  )}
                </div>

                {/* Map */}
                {showMap && (
                  <div className="mb-6 h-96 overflow-hidden rounded-xl border border-gray-200 bg-white xl:sticky xl:top-24 xl:mb-0 xl:h-[calc(100vh-7rem)]">
                    <MapComponent providers={providers} userLocation={userLocation} />
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Mobile filter bottom sheet keeps results in view while filters are changed. */}
          {showFilters && (
            <div
              className="fixed inset-0 z-70 flex items-end bg-slate-950/45 backdrop-blur-sm lg:hidden"
              onMouseDown={(event) => {
                if (event.target === event.currentTarget) setShowFilters(false);
              }}
            >
              <section
                id="mobile-provider-filters"
                role="dialog"
                aria-modal="true"
                aria-labelledby="mobile-filter-title"
                className="flex max-h-[88dvh] w-full flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl"
              >
                <header className="flex shrink-0 items-center justify-between border-b border-gray-100 px-5 py-4">
                  <div>
                    <h2 id="mobile-filter-title" className="text-lg font-bold text-gray-900">Filters</h2>
                    <p className="mt-0.5 text-xs text-gray-500">Narrow down the workers you see</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowFilters(false)}
                    aria-label="Close filters"
                    className="rounded-full bg-gray-100 p-2 text-gray-600 transition hover:bg-gray-200"
                  >
                    <X className="h-5 w-5" aria-hidden="true" />
                  </button>
                </header>

                <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4">
                  <FilterSidebar
                    filters={filters}
                    categories={categories}
                    onSet={set}
                    onSetLocation={setLocation}
                    onClearLocation={clearLocation}
                    onReset={reset}
                    showHeader={false}
                  />
                </div>

                <footer className="shrink-0 border-t border-gray-100 bg-white p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
                  <button
                    type="button"
                    onClick={() => setShowFilters(false)}
                    className="w-full rounded-xl bg-[#056db3] px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#045b96]"
                  >
                    Show {total} {total === 1 ? "worker" : "workers"}
                  </button>
                </footer>
              </section>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

const PagBtn = ({ label, active = false, disabled = false, onClick }) => (
  <button
    disabled={disabled}
    onClick={onClick}
    className={`rounded-lg px-4 py-2 text-sm font-medium transition
    ${
      active
        ? "bg-[#056db3] text-white"
        : disabled
        ? "cursor-not-allowed bg-gray-100 text-gray-400"
        : "border border-gray-300 bg-white text-gray-700 hover:border-[#056db3] hover:text-[#056db3]"
    }`}
  >
    {label}
  </button>
);

const buildPages = (current, total) => {
  const pages = [];

  for (let i = 1; i <= total; i++) {
    if (i === 1 || i === total || Math.abs(current - i) <= 1) {
      if (pages.length && pages[pages.length - 1] !== i - 1) {
        pages.push("...");
      }
      pages.push(i);
    }
  }

  return pages;
};

export default FindServices;