import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BriefcaseBusiness,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardPlus,
  Search,
  Sparkles,
  Wrench,
} from "lucide-react";
import Footer from "../components/Footer";
import HomeNavbar from "../components/HomeNavbar";
import ScrollToTopButton from "../components/ui/ScrollToTopButton";
import { getCategories } from "../services/discoveryApi";
import { readCategories, getServiceImage } from "../utils/categories";

const ServiceSkeleton = () => (
  <div className="animate-pulse rounded-2xl border border-slate-200 bg-white p-5 shadow-sm" aria-hidden="true">
    <div className="h-40 rounded-xl bg-slate-200" />
    <div className="mt-5 h-5 w-2/3 rounded bg-slate-200" />
    <div className="mt-3 h-4 w-full rounded bg-slate-100" />
    <div className="mt-2 h-4 w-4/5 rounded bg-slate-100" />
    <div className="mt-6 grid grid-cols-2 gap-2">
      <div className="h-10 rounded-xl bg-slate-100" />
      <div className="h-10 rounded-xl bg-slate-100" />
    </div>
  </div>
);

export default function Services() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 9;

  useEffect(() => {
    let active = true;
    getCategories()
      .then((payload) => {
        if (active) setCategories(readCategories(payload));
      })
      .catch(() => {
        if (active) setError("We couldn’t load services right now. Please try again in a moment.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, []);

  const filteredCategories = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return categories;
    return categories.filter((category) =>
      `${category.name || ""} ${category.description || ""}`.toLowerCase().includes(query)
    );
  }, [categories, search]);

  const pageCount = Math.max(1, Math.ceil(filteredCategories.length / pageSize));
  const visibleCategories = filteredCategories.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const firstVisible = filteredCategories.length ? (currentPage - 1) * pageSize + 1 : 0;
  const lastVisible = Math.min(currentPage * pageSize, filteredCategories.length);

  useEffect(() => {
    if (currentPage > pageCount) setCurrentPage(pageCount);
  }, [currentPage, pageCount]);

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#f8fafc] text-slate-900">
      <HomeNavbar />
      <main>
        <section className="relative isolate overflow-hidden bg-[linear-gradient(145deg,#073b61,#0d6fad)] pb-12 pt-28 text-white sm:pb-16 sm:pt-36">
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_82%_20%,rgba(125,211,252,0.28),transparent_30%),radial-gradient(circle_at_10%_100%,rgba(242,140,40,0.2),transparent_32%)]" />
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-sky-100 backdrop-blur">
              <Sparkles className="h-4 w-4 text-amber-300" aria-hidden="true" /> Services available on SasaFix
            </span>
            <div className="mt-5 grid gap-8 lg:grid-cols-[1fr_0.65fr] lg:items-end">
              <div>
                <h1 className="max-w-3xl text-4xl font-extrabold tracking-tight sm:text-5xl">Find the service you need.</h1>
                <p className="mt-4 max-w-2xl text-base leading-7 text-sky-100/85 sm:text-lg">
                  Explore service categories offered by professionals on SasaFix. When you find the right category, sign in to discover providers—or post a custom job and invite providers in that category to quote.
                </p>
              </div>
              <label className="relative block">
                <span className="sr-only">Search services</span>
                <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                <input
                  type="search"
                  value={search}
                  onChange={(event) => {
                    setSearch(event.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder="Search services..."
                  className="w-full rounded-2xl border border-white/40 bg-white px-4 py-4 pl-12 text-sm text-slate-900 shadow-xl shadow-slate-950/10 outline-none placeholder:text-slate-400 focus:ring-4 focus:ring-sky-200/50"
                />
              </label>
            </div>
            <div className="mt-8 flex flex-wrap gap-3 text-sm text-sky-50/90">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-2"><CheckCircle2 className="h-4 w-4 text-emerald-200" aria-hidden="true" /> Browse before signing in</span>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-2"><ClipboardPlus className="h-4 w-4 text-amber-200" aria-hidden="true" /> Custom job requests supported</span>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-sky-700">Service directory</p>
              <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">Explore all services</h2>
            </div>
            {!loading && <p className="text-sm font-medium text-slate-500">{filteredCategories.length} {filteredCategories.length === 1 ? "category" : "categories"}</p>}
          </div>

          {error && (
            <div role="alert" className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>
          )}

          {loading ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => <ServiceSkeleton key={index} />)}
            </div>
          ) : filteredCategories.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {visibleCategories.map((category) => {
                const name = category.name;
                const description = category.description || `Explore ${name.toLowerCase()} services offered by local professionals.`;
                const categoryQuery = encodeURIComponent(category.value);
                const postJobPath = localStorage.getItem("access_token")
                  ? `/client/quotes/new?category=${categoryQuery}`
                  : `/guest-post-job?category=${categoryQuery}`;
                return (
                  <article key={category.id ?? category.slug ?? name} className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:border-sky-200 hover:shadow-xl hover:shadow-sky-950/5">
                    <div className="relative h-40 overflow-hidden bg-linear-to-br from-sky-800 to-[#034d80] sm:h-44">
                      <img
                        src={getServiceImage(category)}
                        alt=""
                        aria-hidden="true"
                        loading="lazy"
                        onError={(event) => { event.currentTarget.style.display = "none"; }}
                        className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-linear-to-t from-slate-950/75 via-slate-950/15 to-slate-950/5" />
                      <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3 sm:inset-x-5 sm:bottom-5">
                        <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/30 bg-white/15 text-white shadow-lg backdrop-blur-md">
                          {category.icon ? (
                            <span className="text-2xl" aria-hidden="true">{category.icon}</span>
                          ) : (
                            <BriefcaseBusiness className="h-5 w-5" aria-hidden="true" />
                          )}
                        </span>
                        {category.slug && <span className="rounded-full border border-white/25 bg-black/20 px-3 py-1 text-[11px] font-semibold text-white/90 backdrop-blur-md">SasaFix service</span>}
                      </div>
                    </div>
                    <div className="flex flex-1 flex-col p-5 sm:p-6">
                      <h3 className="text-lg font-bold text-slate-900">{name}</h3>
                      <p className="mt-2 flex-1 text-sm leading-6 text-slate-600">{description}</p>
                      <div className="mt-6 grid gap-2 sm:grid-cols-2">
                      <Link
                        to={`/client/find-services?category=${categoryQuery}`}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#056db3] px-3 py-2.5 text-center text-xs font-bold text-white transition hover:bg-[#045b96]"
                        aria-label={`Find providers for ${name}`}
                      >
                        Find providers <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                      <Link
                        to={postJobPath}
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-center text-xs font-bold text-slate-700 transition hover:border-sky-200 hover:bg-sky-50 hover:text-sky-800"
                        title="Post a job in this category"
                        aria-label="Post a job in this category"
                      >
                        <ClipboardPlus className="h-3.5 w-3.5" aria-hidden="true" /> Post a job
                      </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
              <Wrench className="mx-auto h-10 w-10 text-slate-300" aria-hidden="true" />
              <h3 className="mt-4 text-lg font-bold text-slate-900">{search ? "No matching services" : "Services are being updated"}</h3>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                {search ? "Try a different search term to find a category." : "Please check back soon for available service categories."}
              </p>
            </div>
          )}

          {!loading && filteredCategories.length > pageSize && (
            <nav aria-label="Service category pages" className="mt-8 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-slate-500">
                Showing <span className="font-semibold text-slate-800">{firstVisible}–{lastVisible}</span> of <span className="font-semibold text-slate-800">{filteredCategories.length}</span> services
              </p>
              <div className="flex items-center justify-between gap-3 sm:justify-end">
                <button
                  type="button"
                  onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                  disabled={currentPage === 1}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:border-sky-200 hover:bg-sky-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" /> Previous
                </button>
                <span aria-live="polite" className="min-w-20 text-center text-sm font-semibold text-slate-700">Page {currentPage} of {pageCount}</span>
                <button
                  type="button"
                  onClick={() => setCurrentPage((page) => Math.min(pageCount, page + 1))}
                  disabled={currentPage === pageCount}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:border-sky-200 hover:bg-sky-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </nav>
          )}

          <div className="mt-10 flex flex-col gap-5 rounded-3xl bg-sky-50 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Have a job that doesn’t fit a category?</h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">You can still describe the work in a custom request. Choose the closest category and providers who offer it can send you quotes.</p>
            </div>
            <Link to={localStorage.getItem("access_token") ? "/client/quotes/new" : "/guest-post-job"} className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#f28c28] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[#df761b]">
              Post a custom job <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>
      <ScrollToTopButton />
      <Footer />
    </div>
  );
}
