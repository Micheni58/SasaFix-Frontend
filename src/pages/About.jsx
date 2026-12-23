import { Link } from "react-router-dom";
import {
    ArrowDown,
    ArrowRight,
    BadgeCheck,
    BriefcaseBusiness,
    CalendarCheck,
    ChevronRight,
    CircleDollarSign,
    ClipboardList,
    Handshake,
    HeartHandshake,
    Search,
    Sparkles,
    Star,
    Users,
    Wallet,
    Wrench,
} from "lucide-react";
import Footer from "../components/Footer";
import HomeNavbar from "../components/HomeNavbar";
import ScrollToTopButton from "../components/ui/ScrollToTopButton";

const productFeatures = [
    {
        number: "01",
        icon: Search,
        title: "Discover local professionals",
        description:
            "Browse service categories and find professionals by location, rating, and budget.",
        color: "bg-sky-50 text-sky-700",
    },
    {
        number: "02",
        icon: ClipboardList,
        title: "Request a quote",
        description:
            "Describe the work you need, keep your request in one place, and compare responses.",
        color: "bg-violet-50 text-violet-700",
    },
    {
        number: "03",
        icon: CalendarCheck,
        title: "Book and stay organized",
        description:
            "Choose a provider, manage booking details, and follow progress from your account.",
        color: "bg-emerald-50 text-emerald-700",
    },
    {
        number: "04",
        icon: Wallet,
        title: "Handle payments with clarity",
        description:
            "Review the agreed service details and payment information before confirming.",
        color: "bg-amber-50 text-amber-700",
    },
    {
        number: "05",
        icon: Star,
        title: "Share your experience",
        description:
            "Leave a review after a job to help other customers make informed choices.",
        color: "bg-rose-50 text-rose-700",
    },
    {
        number: "06",
        icon: Wrench,
        title: "Grow as a provider",
        description:
            "Create a professional profile, manage availability, respond to jobs, and build a track record.",
        color: "bg-indigo-50 text-indigo-700",
    },
];

const principles = [
    {
        icon: BadgeCheck,
        title: "Confidence through information",
        description:
            "Profiles, service details, and customer reviews help people choose with more context.",
    },
    {
        icon: Handshake,
        title: "Clear expectations",
        description:
            "Requests, quotes, and booking details keep customers and providers aligned.",
    },
    {
        icon: HeartHandshake,
        title: "Opportunity for local pros",
        description:
            "A digital storefront helps independent professionals showcase their work and connect with customers.",
    },
];

export default function About() {
    return (
        <div className="min-h-screen overflow-x-hidden bg-[#f8fafc] text-slate-900">
            <HomeNavbar />

            <main>
                <section className="relative isolate overflow-hidden bg-[#073b61] pt-28 text-white sm:pt-36">
                    <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_78%_22%,rgba(46,150,212,0.42),transparent_30%),radial-gradient(circle_at_12%_90%,rgba(242,140,40,0.2),transparent_32%)]" />
                    <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 pb-16 sm:px-6 sm:pb-20 lg:grid-cols-[1.1fr_0.9fr] lg:px-8 lg:pb-24">
                        <div>
                            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold tracking-wide text-sky-100 backdrop-blur">
                                <Sparkles className="h-4 w-4 text-amber-300" aria-hidden="true" />
                                A better way to get things done
                            </span>
                            <h1 className="mt-6 max-w-3xl text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
                                Great work starts with the right connection.
                            </h1>
                            <p className="mt-6 max-w-2xl text-base leading-7 text-sky-100/85 sm:text-lg sm:leading-8">
                                SasaFix brings people who need services together with local professionals ready to provide them—from the first search to the finished job.
                            </p>
                            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                                <Link
                                    to="/client/find-services"
                                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#f28c28] px-5 py-3 font-bold text-white shadow-lg shadow-black/10 transition hover:-translate-y-0.5 hover:bg-[#df761b]"
                                >
                                    Find a professional <ArrowRight className="h-4 w-4" aria-hidden="true" />
                                </Link>
                                <Link
                                    to="/signup/details"
                                    state={{ role: "service_provider" }}
                                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-3 font-bold text-white backdrop-blur transition hover:bg-white/15"
                                >
                                    Join as a provider <ChevronRight className="h-4 w-4" aria-hidden="true" />
                                </Link>
                            </div>
                            <a href="#our-approach" className="mt-10 inline-flex items-center gap-2 text-sm font-medium text-sky-100/75 transition hover:text-white">
                                Get to know SasaFix <ArrowDown className="h-4 w-4" aria-hidden="true" />
                            </a>
                        </div>

                        <div className="relative mx-auto w-full max-w-lg">
                            <div className="absolute -inset-5 rounded-4xl bg-sky-300/10 blur-2xl" />
                            <div className="relative rounded-4xl border border-white/15 bg-white/10 p-4 shadow-2xl backdrop-blur-xl sm:p-6">
                                <div className="flex items-center justify-between border-b border-white/15 pb-4">
                                    <div>
                                        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sky-100/70">One marketplace</p>
                                        <h2 className="mt-1 text-xl font-bold">Two sides. Shared opportunity.</h2>
                                    </div>
                                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#f28c28] text-white shadow-lg">
                                        <HeartHandshake className="h-5 w-5" aria-hidden="true" />
                                    </span>
                                </div>

                                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                                    <article className="rounded-2xl border border-white/20 bg-white/10 p-4">
                                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-200/20 text-sky-100">
                                            <Users className="h-5 w-5" aria-hidden="true" />
                                        </span>
                                        <h3 className="mt-4 font-bold">For customers</h3>
                                        <p className="mt-1 text-sm leading-5 text-sky-100/75">Find the right help for the work you need done.</p>
                                        <ul className="mt-4 space-y-2 border-t border-white/15 pt-3 text-xs font-medium text-white/90">
                                            <li className="flex items-start gap-2"><Search className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-200" aria-hidden="true" /> Discover local professionals</li>
                                            <li className="flex items-start gap-2"><ClipboardList className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-200" aria-hidden="true" /> Compare quotes and manage bookings</li>
                                        </ul>
                                    </article>

                                    <article className="rounded-2xl border border-white/20 bg-white/10 p-4">
                                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-200/20 text-orange-100">
                                            <BriefcaseBusiness className="h-5 w-5" aria-hidden="true" />
                                        </span>
                                        <h3 className="mt-4 font-bold">For professionals</h3>
                                        <p className="mt-1 text-sm leading-5 text-sky-100/75">Showcase your skills and connect with customers.</p>
                                        <ul className="mt-4 space-y-2 border-t border-white/15 pt-3 text-xs font-medium text-white/90">
                                            <li className="flex items-start gap-2"><BadgeCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-orange-200" aria-hidden="true" /> Build your service profile</li>
                                            <li className="flex items-start gap-2"><CalendarCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-orange-200" aria-hidden="true" /> Respond to work and manage availability</li>
                                        </ul>
                                    </article>
                                </div>

                                <div className="mt-4 flex items-center gap-3 rounded-2xl border border-white/15 bg-white/10 p-4">
                                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15 text-emerald-200">
                                        <Handshake className="h-5 w-5" aria-hidden="true" />
                                    </span>
                                    <div>
                                        <p className="text-sm font-bold">Better connections, built together</p>
                                        <p className="mt-0.5 text-xs text-sky-100/70">A shared space for local services and opportunity.</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="h-1 w-full bg-linear-to-r from-[#f28c28] via-sky-400 to-[#f28c28]" />
                </section>

                <section id="our-approach" className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[0.8fr_1.2fr] lg:px-8 lg:py-24">
                    <div>
                        <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-sky-700">Why we’re here</p>
                        <h2 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">Local services should feel simpler.</h2>
                    </div>
                    <div className="space-y-5 text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">
                        <p>
                            Finding help for a home or everyday job can take too much time. At the same time, skilled local professionals need a straightforward way to be discovered and manage their work.
                        </p>
                        <p>
                            SasaFix is a service marketplace designed to bring those needs together. Customers can discover providers, make requests, review quotes, and keep track of bookings. Providers can present their services and manage opportunities in one place.
                        </p>
                        <div className="flex items-start gap-3 rounded-2xl border border-sky-100 bg-white p-5 shadow-sm sm:p-6">
                            <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
                                <CircleDollarSign className="h-5 w-5" aria-hidden="true" />
                            </span>
                            <p className="text-sm leading-6 text-slate-600 sm:text-base">
                                <span className="font-bold text-slate-900">Our aim:</span> make service discovery and coordination more convenient, transparent, and accessible for both sides of the job.
                            </p>
                        </div>
                    </div>
                </section>

                <section className="bg-white py-16 sm:py-20 lg:py-24">
                    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                        <div className="mx-auto max-w-2xl text-center">
                            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-sky-700">The product today</p>
                            <h2 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">The essentials to make a good connection.</h2>
                            <p className="mt-4 leading-7 text-slate-500">SasaFix brings the core parts of finding and managing a service together in one place.</p>
                        </div>
                        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {productFeatures.map(({ number, icon: Icon, title, description, color }) => (
                                <article key={number} className="group rounded-2xl border border-slate-200/80 bg-[#f8fafc] p-6 transition duration-200 hover:-translate-y-1 hover:border-sky-200 hover:bg-white hover:shadow-xl hover:shadow-sky-950/5 sm:p-7">
                                    <div className="flex items-center justify-between">
                                        <span className={`flex h-12 w-12 items-center justify-center rounded-2xl ${color}`}>
                                            <Icon className="h-5 w-5" aria-hidden="true" />
                                        </span>
                                        <span className="text-xs font-extrabold tracking-widest text-slate-300">{number}</span>
                                    </div>
                                    <h3 className="mt-6 text-lg font-bold text-slate-900">{title}</h3>
                                    <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
                                </article>
                            ))}
                        </div>
                    </div>
                </section>

                <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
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
                            {principles.map(({ icon: Icon, title, description }, index) => (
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

                <section className="px-4 pb-16 sm:px-6 sm:pb-20 lg:px-8 lg:pb-24">
                      <div className="mx-auto max-w-7xl overflow-hidden rounded-4xl bg-[linear-gradient(125deg,#073b61,#0d6fad)] px-6 py-10 text-white shadow-xl shadow-sky-950/10 sm:px-10 sm:py-14 lg:px-14">
                        <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center">
                            <div className="max-w-2xl">
                                <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-sky-100">
                                    <HeartHandshake className="h-4 w-4 text-amber-300" aria-hidden="true" />
                                    Better work, closer to home
                                </span>
                                <h2 className="mt-5 text-3xl font-extrabold tracking-tight sm:text-4xl">Ready to make your next service connection?</h2>
                                <p className="mt-3 leading-7 text-sky-100/80">Whether you need a hand or have a skill to share, there’s a place for you on SasaFix.</p>
                            </div>
                            <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
                                <Link to="/client/find-services" className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 font-bold text-[#073b61] transition hover:bg-sky-50">
                                    Explore services <ArrowRight className="h-4 w-4" aria-hidden="true" />
                                </Link>
                                <Link to="/signup/details" state={{ role: "service_provider" }} className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/25 px-5 py-3 font-bold text-white transition hover:bg-white/10">
                                    Become a provider <ChevronRight className="h-4 w-4" aria-hidden="true" />
                                </Link>
                            </div>
                        </div>
                    </div>
                </section>
            </main>

            <ScrollToTopButton />
            <Footer />
        </div>
    );
}