import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowDown,
  BadgeCheck,
  Bell,
  BriefcaseBusiness,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Handshake,
  HeartHandshake,
  Layers3,
  Lock,
  MapPin,
  MessageSquareText,
  Search,
  ShieldCheck,
  Star,
  Sparkles,
  Users,
  Wrench,
  Zap,
} from "lucide-react";
import Footer from "../components/Footer";
import HomeNavbar from "../components/HomeNavbar";
import ServiceSearch from "../components/ServiceSearch";
import ScrollToTopButton from "../components/ui/ScrollToTopButton";
import apiClient from "../api/apiClient"; // Adjust path if your apiClient is elsewhere

const categories = [
  { name: "Plumbing", icon: Wrench, color: "bg-sky-50 text-sky-600" },
  { name: "Electrician", icon: Zap, color: "bg-amber-50 text-amber-600" },
  { name: "Cleaning", icon: Bell, color: "bg-violet-50 text-violet-600" },
  { name: "Painting", icon: BriefcaseBusiness, color: "bg-rose-50 text-rose-600" },
  { name: "Carpentry", icon: Wrench, color: "bg-orange-50 text-orange-600" },
  { name: "Gardening", icon: CheckCircle2, color: "bg-emerald-50 text-emerald-600" },
  { name: "Moving", icon: Layers3, color: "bg-indigo-50 text-indigo-600" },
  { name: "Appliance Repair", icon: Zap, color: "bg-cyan-50 text-cyan-600" },
];

const faqs = [
  {
    question: "How do I find a service provider?",
    answer: "Browse by service category or search for the work you need. Open provider profiles to review their service information and ratings before deciding who to contact.",
  },
  {
    question: "Can I request and compare quotes?",
    answer: "Yes. Create a quote request with details about the job, then review provider responses in your quote requests area.",
  },
  {
    question: "How do I book a service?",
    answer: "Choose a provider and follow the booking steps shown in your account. Review the service details and agreed price before confirming.",
  },
  {
    question: "How do payments work?",
    answer: "Available payment instructions are shown during checkout. For M-Pesa, follow the on-screen prompt and confirm the amount before completing payment.",
  },
  {
    question: "How can I offer services on SasaFix?",
    answer: "Create a provider account to set up your professional profile, add services, manage availability, and respond to customer requests.",
  },
];

export default function Home() {
  const [topProviders, setTopProviders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch real top-rated providers from the backend
    const fetchProviders = async () => {
      try {
        // Replace with your actual endpoint for fetching top providers
        const response = await apiClient.get("/providers?limit=5&sort=rating");
        setTopProviders(response.data || []);
      } catch (error) {
        console.error("Failed to load providers:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchProviders();
  }, []);

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#f8fafc] text-[#1A202C]">
      <HomeNavbar />

      <main>
        {/* HERO SECTION */}
        <section className="relative isolate overflow-hidden bg-[linear-gradient(160deg,#034d80_0%,#2e96d4_100%)] pb-12 pt-24 text-white sm:pb-14 sm:pt-28">
          <div className="absolute inset-0 -z-10 opacity-30 bg-[radial-gradient(circle_at_85%_25%,white_0,transparent_20%),radial-gradient(circle_at_5%_100%,#0d6fad_0,transparent_30%)]" />
          <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 sm:px-6 lg:grid-cols-5 lg:gap-10 lg:px-8">
            <div className="lg:col-span-3">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold backdrop-blur">
                <Sparkles className="h-4 w-4 text-amber-300" /> Verified local professionals
              </span>
              <h1 className="mt-5 max-w-3xl text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl">
                Find trusted local professionals in Kenya
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-7 text-white/80 sm:text-lg">
                Connect with verified plumbers, electricians, cleaners, and more—right when you need them.
              </p>
              <div className="mt-6 max-w-2xl">
                <ServiceSearch />
              </div>
              
              {/* Trust Bar */}
              <div className="mt-6 flex flex-wrap gap-x-7 gap-y-3 text-sm font-semibold text-white/90">
                <span className="flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/15">
                    <CheckCircle2 className="h-4 w-4" />
                  </span>
                  Verified Providers
                </span>
                <span className="flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/15">
                    <Lock className="h-4 w-4" />
                  </span>
                  M-Pesa checkout
                </span>
                <span className="flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/15">
                    <Star className="h-3.5 w-3.5 fill-[#F28C28] text-[#F28C28]" />
                  </span>
                  100% Satisfaction
                </span>
              </div>
              <a href="#services" className="mt-8 inline-flex items-center gap-2 text-sm font-medium text-sky-100/80 transition hover:text-white">
                Explore services <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>

            {/* SasaFix journey card */}
            <div className="relative mx-auto w-full max-w-lg lg:col-span-2">
              <div className="absolute -inset-5 rounded-4xl bg-sky-200/20 blur-2xl" />
              <div className="relative rounded-4xl border border-white/25 bg-white/10 p-4 text-white shadow-2xl shadow-slate-950/20 backdrop-blur-xl sm:p-6">
                <div className="flex items-center justify-between border-b border-white/20 pb-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sky-100/80">The SasaFix journey</p>
                    <p className="mt-1 text-lg font-bold">From need to done</p>
                  </div>
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#f28c28] text-white shadow-lg">
                    <MapPin className="h-5 w-5" aria-hidden="true" />
                  </span>
                </div>
                <div className="mt-5 space-y-3">
                  {[
                    { icon: Search, title: "Find", text: "Search for a service or browse professionals near you." },
                    { icon: MessageSquareText, title: "Connect", text: "Send a request, compare quotes, and agree on the details." },
                    { icon: CheckCircle2, title: "Get it done", text: "Manage the booking and share feedback when the work is complete." }
                  ].map(({ icon: Icon, title, text }, index) => (
                    <div key={title} className="flex gap-4 rounded-2xl border border-white/25 bg-white/15 p-4 transition-colors hover:border-white/40 hover:bg-white/20">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/20 text-white">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-bold tracking-widest text-amber-200">0{index + 1}</span>
                          <h2 className="font-bold">{title}</h2>
                        </div>
                        <p className="mt-1 text-sm leading-5 text-sky-50/85">{text}</p>
                      </div>
                      <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-emerald-200" aria-hidden="true" />
                    </div>
                  ))}
                </div>
                <div className="mt-4 flex items-center gap-3 rounded-2xl border border-white/20 bg-white/15 p-4 text-white backdrop-blur-sm">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/20 text-emerald-100">
                    <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-bold">A clearer service experience</p>
                    <p className="mt-0.5 text-xs text-sky-50/75">Useful details at every step.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* M-PESA TRUST BANNER */}
        <div className="border-b border-slate-200 bg-white py-4">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-4 gap-y-2 px-4 text-center sm:px-6 lg:px-8">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div className="text-left">
              <p className="text-sm font-bold text-slate-800">Simple, secure M-Pesa checkout</p>
              <p className="text-xs text-slate-500">Review and confirm your payment at checkout.</p>
            </div>
            <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-extrabold tracking-wide text-emerald-800">
              M-PESA
            </span>
          </div>
        </div>

        {/* SERVICE DISCOVERY + SEO */}
        <section id="services" className="bg-white py-16 sm:py-20 lg:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
              <div>
                <p className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.2em] text-sky-700">
                  <Sparkles className="h-4 w-4 text-[#f28c28]" aria-hidden="true" /> Local services, easier to find
                </p>
                <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">Find trusted service providers in Kenya</h2>
              </div>
              <p className="leading-7 text-slate-600">
                Browse local professionals for plumbing, electrical work, cleaning, painting, carpentry, gardening, moving, and appliance repair. Explore provider profiles and ratings, then send a request or arrange a booking that suits your needs.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:gap-4">
              {categories.map(({ name, icon: Icon, color }) => (
                <Link
                  key={name}
                  to={`/client/find-services?category=${encodeURIComponent(name)}`}
                  className="group flex min-h-24 items-center gap-3 rounded-2xl border border-slate-200 bg-[#f8fafc] p-4 transition duration-200 hover:-translate-y-0.5 hover:border-sky-200 hover:bg-white hover:shadow-lg hover:shadow-sky-950/5 sm:p-5"
                >
                  <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${color}`}>
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1 font-semibold text-slate-800">{name}</span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-1 group-hover:text-sky-700" aria-hidden="true" />
                </Link>
              ))}
            </div>
            <div className="mt-8 flex flex-col gap-4 rounded-2xl bg-sky-50 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <p className="max-w-3xl text-sm leading-6 text-slate-600">
                Whether you need help with a home project or an everyday task, SasaFix makes it easier to discover local service providers, compare options, and connect with the right professional.
              </p>
              <Link to="/client/find-services" className="inline-flex shrink-0 items-center gap-2 font-bold text-[#034d80] transition hover:gap-3">
                Browse all services <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>

        {/* HOW IT WORKS (With UI Mockups) */}
        <section className="bg-white py-18">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <p className="text-sm font-bold uppercase tracking-widest text-[#2e96d4]">Simple and secure</p>
              <h2 className="mt-3 text-3xl font-extrabold sm:text-4xl">How Sasafix works</h2>
            </div>
            
            <div className="mt-12 grid gap-8 md:grid-cols-3">
              {[
                { icon: Search, title: "Search", desc: "Find a service near you", src: "/findservices.jpeg", alt: "SasaFix service discovery screenshot" },
                { icon: Calendar, title: "Book", desc: "Schedule at your convenience", src: "/bookings.jpeg", alt: "SasaFix bookings screenshot" },
                { icon: ShieldCheck, title: "Pay", desc: "Secure M-Pesa payment", src: "/prompt.jpeg", alt: "SasaFix M-Pesa payment screenshot" }
              ].map(({ icon: Icon, title, desc, src, alt }, index) => (
                <div key={title} className="relative text-center">
                  <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-sky-50 text-xl font-extrabold text-[#034d80]">
                    <Icon className="h-7 w-7" />
                  </span>
                  <span className="absolute left-[calc(50%+44px)] top-8 hidden h-px w-[calc(100%-88px)] bg-sky-100 md:block" />
                  <p className="mt-5 text-xs font-extrabold text-[#2e96d4]">STEP 0{index + 1}</p>
                  <h3 className="mt-2 text-xl font-bold">{title}</h3>
                  <p className="mt-2 text-slate-500">{desc}</p>

                  <div className="mx-auto mt-6 aspect-9/16 w-full max-w-50 overflow-hidden rounded-3xl border-4 border-slate-800 bg-slate-100 shadow-xl shadow-slate-950/10">
                    <img
                      src={src}
                      alt={alt}
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* TOP RATED PROVIDERS (Dynamic) */}
        <section className="mx-auto max-w-7xl px-4 py-18 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm font-bold uppercase tracking-widest text-[#2e96d4]">Trusted experts</p>
              <h2 className="mt-3 text-3xl font-extrabold sm:text-4xl">Top-rated professionals near you</h2>
            </div>
            <Link to="/client/find-services" className="text-sm font-bold text-[#034d80] hover:text-[#2e96d4]">
              Explore all professionals →
            </Link>
          </div>
          
          <div className="mt-9 flex snap-x gap-5 overflow-x-auto pb-4">
            {loading ? (
              // Loading Skeletons
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="min-w-65 animate-pulse rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
                  <div className="h-16 w-16 rounded-full bg-slate-200" />
                  <div className="mt-4 h-4 w-3/4 rounded bg-slate-200" />
                  <div className="mt-2 h-3 w-1/2 rounded bg-slate-200" />
                  <div className="mt-5 h-8 w-full rounded bg-slate-200" />
                </div>
              ))
            ) : topProviders.length > 0 ? (
              // Real Providers
              topProviders.map((provider) => (
                <article key={provider.id} className="min-w-65 snap-start rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
                  {provider.profile_photo_url ? (
                    <img src={provider.profile_photo_url} alt={provider.first_name} className="h-16 w-16 rounded-full object-cover" />
                  ) : (
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-100 text-lg font-extrabold text-[#034d80]">
                      {provider.first_name?.[0]}{provider.last_name?.[0]}
                    </div>
                  )}
                  <h3 className="mt-4 font-bold">{provider.first_name} {provider.last_name}</h3>
                  <p className="mt-1 text-sm text-slate-500">{provider.service_category || "Professional"}</p>
                  <p className="mt-3 flex items-center gap-1 text-sm font-bold text-slate-700">
                    <Star className="h-4 w-4 fill-[#F28C28] text-[#F28C28]" />
                    {provider.average_rating ? provider.average_rating.toFixed(1) : "New"} 
                    <span className="font-normal text-slate-400">({provider.reviews_count || 0} jobs)</span>
                  </p>
                  <Link to={`/provider/${provider.id}`} className="mt-5 block rounded-lg bg-[#034d80] py-2.5 text-center text-sm font-bold text-white transition hover:bg-[#023c65]">
                    View Profile
                  </Link>
                </article>
              ))
            ) : (
              // Empty State (Cold Start)
              <div className="w-full rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center">
                <Users className="mx-auto h-10 w-10 text-slate-400" />
                <h3 className="mt-3 font-bold text-slate-700">We're onboarding professionals</h3>
                <p className="mt-1 text-sm text-slate-500">Be the first to experience Sasafix when we launch in your area.</p>
                <Link to="/signup/details" state={{ role: "service_provider" }} className="mt-4 inline-block rounded-lg bg-[#034d80] px-6 py-2 text-sm font-bold text-white">
                  Join as a Provider
                </Link>
              </div>
            )}
          </div>
        </section>

        {/* PRINCIPLES SECTION */}
        <section className="mx-auto max-w-7xl bg-white px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
            <div className="lg:sticky lg:top-28">
              <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-sky-700">What matters to us</p>
              <h2 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">Built around trust, clarity, and opportunity.</h2>
              <p className="mt-4 leading-7 text-slate-600">A useful marketplace is more than a directory. It should help both customers and professionals move forward with confidence.</p>
              <Link to="/signup" className="mt-6 inline-flex items-center gap-2 font-bold text-[#034d80] transition hover:gap-3">
                Be part of the community <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <div className="space-y-4">
              {[
                { icon: BadgeCheck, title: "Confidence through information", description: "Profiles, service details, and customer reviews help people choose with more context." },
                { icon: Handshake, title: "Clear expectations", description: "Requests, quotes, and booking details keep customers and providers aligned." },
                { icon: HeartHandshake, title: "Opportunity for local pros", description: "A digital storefront helps independent professionals showcase their work and connect with customers." }
              ].map(({ icon: Icon, title, description }, index) => (
                <article key={title} className="flex gap-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#073b61] text-white">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-sky-700">Principle 0{index + 1}</p>
                    <h3 className="mt-1 font-bold text-slate-900">{title}</h3>
                    <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* CLEAR NEXT STEPS */}
        <section className="bg-white px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <div className="mx-auto max-w-7xl">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-sky-700">Get started</p>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">What brings you to SasaFix?</h2>
              <p className="mt-3 leading-7 text-slate-600">Choose a path and take the next step when you’re ready.</p>
            </div>
            <div className="mt-10 grid gap-5 md:grid-cols-2">
              <article className="group rounded-3xl border border-sky-100 bg-sky-50/70 p-6 transition hover:border-sky-200 hover:bg-white hover:shadow-xl hover:shadow-sky-950/5 sm:p-8">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-sky-700 shadow-sm">
                  <Search className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-5 text-xl font-bold text-slate-900">I need a service</h3>
                <p className="mt-2 max-w-md text-sm leading-6 text-slate-600">Browse local providers, compare profiles, or tell providers what you need with a quote request.</p>
                <Link to="/client/find-services" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#034d80] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#023c65]">
                  Find a professional <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </Link>
              </article>
              <article className="group rounded-3xl border border-orange-100 bg-orange-50/70 p-6 transition hover:border-orange-200 hover:bg-white hover:shadow-xl hover:shadow-orange-950/5 sm:p-8">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-orange-700 shadow-sm">
                  <BriefcaseBusiness className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-5 text-xl font-bold text-slate-900">I offer a service</h3>
                <p className="mt-2 max-w-md text-sm leading-6 text-slate-600">Set up a professional profile, list your services, manage availability, and connect with customers.</p>
                <Link to="/signup/details" state={{ role: "service_provider" }} className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#f28c28] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#df761b]">
                  Join as a provider <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </Link>
              </article>
            </div>
          </div>
        </section>

        {/* FREQUENTLY ASKED QUESTIONS */}
        <section className="bg-[#f8fafc] px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.75fr_1.25fr]">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-sky-700">FAQs</p>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">A few helpful answers.</h2>
              <p className="mt-4 leading-7 text-slate-600">Have another question? Our team can help you find the right information.</p>
              <Link to="/contact" className="mt-6 inline-flex items-center gap-2 font-bold text-[#034d80] transition hover:gap-3">
                Contact our team <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <div className="space-y-3">
              {faqs.map(({ question, answer }) => (
                <details key={question} className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm open:border-sky-200 sm:p-6">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-slate-900 [&::-webkit-details-marker]:hidden">
                    {question}
                    <ChevronDown className="h-5 w-5 shrink-0 text-sky-700 transition-transform group-open:rotate-180" aria-hidden="true" />
                  </summary>
                  <p className="mt-4 max-w-2xl border-t border-slate-100 pt-4 text-sm leading-6 text-slate-600">{answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>

      <section className="relative isolate overflow-hidden border-t border-slate-200 bg-[linear-gradient(135deg,#eef8ff_0%,#f8fafc_48%,#fff7ed_100%)] py-14 sm:py-18">
        <div className="absolute -right-20 -top-24 -z-10 h-64 w-64 rounded-full bg-sky-200/40 blur-3xl" />
        <div className="absolute -bottom-28 -left-16 -z-10 h-64 w-64 rounded-full bg-orange-200/30 blur-3xl" />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="overflow-hidden rounded-3xl border border-white/80 bg-white/85 p-6 shadow-xl shadow-slate-900/5 backdrop-blur sm:p-9 lg:p-10">
            <div className="flex flex-col gap-7 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex items-start gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-sky-100 text-sky-800">
                  <MapPin className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-sky-700">SasaFix near you</p>
                  <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">Find a professional in your area</h2>
                  <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600">Explore service providers across Kenya. Choose a city or neighborhood to get started.</p>
                </div>
              </div>
              <Link to="/client/find-services" className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#034d80] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[#023c65]">
                Find local services <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <div className="mt-7 border-t border-slate-100 pt-6">
              <p className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">Popular locations</p>
              <div className="flex flex-wrap gap-2.5">
                {["Nairobi", "Mombasa", "Kisumu", "Nakuru", "Eldoret", "Thika", "Westlands", "Karen", "Kilimani", "Lavington"].map((city) => (
                  <Link
                    key={city}
                    to={`/client/find-services?location=${encodeURIComponent(city)}`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-medium text-slate-600 transition hover:border-sky-200 hover:bg-sky-50 hover:text-[#056db3]"
                  >
                    <MapPin className="h-3.5 w-3.5 text-sky-600" aria-hidden="true" />
                    {city}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <ScrollToTopButton />
      <Footer />
    </div>
  );
}