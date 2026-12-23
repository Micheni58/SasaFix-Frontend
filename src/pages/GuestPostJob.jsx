import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  BriefcaseBusiness,
  CheckCircle2,
  ChevronLeft,
  ClipboardList,
  Mail,
  Phone,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import Footer from "../components/Footer";
import HomeNavbar from "../components/HomeNavbar";
import ScrollToTopButton from "../components/ui/ScrollToTopButton";
import { useToast } from "../components/ui/ToastProvider";
import { createGuestRequest, verifyGuestRequest } from "../api/quoteService";
import { normalizeApiError } from "../api/errors";
import { getCategories } from "../services/discoveryApi";
import { readCategories } from "../utils/categories";

const inputClass = "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-sky-600 focus:ring-4 focus:ring-sky-100";
const FALLBACK_CATEGORIES = ["Plumbing", "Electrical", "Carpentry", "Cleaning", "Painting", "Gardening", "Moving & Delivery", "AC & Appliance Repair", "Security & CCTV", "Other"];

export default function GuestPostJob() {
  const navigate = useNavigate();
  const toast = useToast();
  const [searchParams] = useSearchParams();
  const requestedCategory = searchParams.get("category") || "";
  const [categories, setCategories] = useState([]);
  const [step, setStep] = useState(1);
  const [requestId, setRequestId] = useState(null);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [job, setJob] = useState({
    phone_number: "",
    service_category: requestedCategory,
    description: "",
    budget: "",
  });
  const [resendCountdown, setResendCountdown] = useState(0);
  const [resendPending, setResendPending] = useState(false);
  const [requestPayload, setRequestPayload] = useState(null);
  const [statusMessage, setStatusMessage] = useState("");

  useEffect(() => {
    let active = true;
    getCategories()
      .then((payload) => {
        if (active) setCategories(readCategories(payload));
      })
      .catch(() => {
        // A prefilled category remains usable if category lookup is temporarily unavailable.
      });
    return () => { active = false; };
  }, []);

  const categoryOptions = useMemo(() => {
    const available = categories.length
      ? categories.map((category) => typeof category === "string" ? category : category.name).filter(Boolean)
      : FALLBACK_CATEGORIES;
    if (requestedCategory && !available.includes(requestedCategory)) {
      return [requestedCategory, ...available];
    }
    return [...new Set(available)];
  }, [categories, requestedCategory]);

  const updateJob = (field) => (event) => {
    setJob((current) => ({ ...current, [field]: event.target.value }));
    setErrorMessage("");
  };

  const handleCreateRequest = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setErrorMessage("");
    try {
      const payload = {
        email: email.trim(),
        phone_number: job.phone_number.trim(),
        service_category: job.service_category,
        description: job.description.trim(),
        ...(job.budget.trim() ? { budget: Number(job.budget) } : {}),
      };
      const response = await createGuestRequest(payload);
      setRequestPayload(payload);
      setRequestId(response.request_id);
      setResendCountdown(60);
      setStep(2);
      setStatusMessage(`We sent a 6-digit code to ${email.trim()}.`);
      toast.info("Check your inbox", "We sent a verification code to your email.");
    } catch (error) {
      const message = normalizeApiError(error);
      setErrorMessage(message);
      toast.error("Request not sent", message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerify = async (event) => {
    event.preventDefault();
    if (!/^\d{6}$/.test(otp)) {
      setErrorMessage("Enter the 6-digit code from your email.");
      return;
    }

    setSubmitting(true);
    setErrorMessage("");
    try {
      const response = await verifyGuestRequest(requestId, otp);
      const accessToken = response.access_token;
      const returnedUser = response.user;
      const user = returnedUser && typeof returnedUser === "object"
        ? {
            ...returnedUser,
            role: returnedUser.role || "client",
            phone_number: returnedUser.phone_number || "",
          }
        : null;

      if (!accessToken || !user) {
        throw new Error("Invalid verification response: missing access_token or user.");
      }

      setErrorMessage("");
      setStatusMessage("Email verified successfully.");
      localStorage.setItem("access_token", accessToken);
      localStorage.setItem("user", JSON.stringify(user));
      toast.success("Email verified", "Your job request is ready. Providers can now send you quotes.");
      navigate(`/client/quotes/${requestId}`, { replace: true });
    } catch (error) {
      const message = normalizeApiError(error);
      setErrorMessage(message);
      toast.error("Verification failed", message);
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    let timer;
    if (resendCountdown > 0) {
      timer = setInterval(() => {
        setResendCountdown((prev) => Math.max(0, prev - 1));
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [resendCountdown]);

  const handleResend = async () => {
    if (submitting || resendPending || resendCountdown > 0 || !requestPayload) return;

    setResendPending(true);
    setErrorMessage("");
    setStatusMessage("");
    try {
      const response = await createGuestRequest(requestPayload);
      setRequestId(response.request_id);
      setResendCountdown(60);
      setStatusMessage("A new verification code was sent to your email.");
      toast.success("Verification code resent", "Check your email for the new code.");
    } catch (error) {
      const message = normalizeApiError(error);
      setErrorMessage(message);
      toast.error("Resend failed", message);
    } finally {
      setResendPending(false);
    }
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#f8fafc] text-slate-900">
      <HomeNavbar />
      <main className="relative isolate min-h-[calc(100vh-5rem)] overflow-hidden pt-24 sm:pt-28">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_85%_10%,rgba(46,150,212,0.12),transparent_30%),radial-gradient(circle_at_5%_80%,rgba(242,140,40,0.1),transparent_28%)]" />
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-8 sm:px-6 sm:py-12 lg:grid-cols-[0.8fr_1.2fr] lg:px-8 lg:py-16">
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <Link to="/services" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-[#056db3]">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to services
            </Link>
            <div className="mt-7 flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-100 text-sky-800">
              {step === 1 ? <ClipboardList className="h-5 w-5" aria-hidden="true" /> : <ShieldCheck className="h-5 w-5" aria-hidden="true" />}
            </div>
            <p className="mt-6 text-xs font-extrabold uppercase tracking-[0.18em] text-sky-700">Custom job request</p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              {step === 1 ? "Tell providers what you need." : "Verify your email."}
            </h1>
            <p className="mt-4 max-w-lg leading-7 text-slate-600">
              {step === 1
                ? "Share a few details about your job. We’ll send a one-time code to verify your email before providers can respond."
                : "One quick check helps us protect your request and gives you access to your quotes."}
            </p>
            <div className="mt-8 flex items-center gap-3">
              <span className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${step >= 1 ? "bg-[#056db3] text-white" : "bg-slate-200 text-slate-500"}`}>1</span>
              <span className={`h-0.5 w-10 ${step >= 2 ? "bg-[#056db3]" : "bg-slate-200"}`} />
              <span className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${step >= 2 ? "bg-[#056db3] text-white" : "bg-slate-200 text-slate-500"}`}>2</span>
              <span className="text-sm font-medium text-slate-500">{step === 1 ? "Job details" : "Email verification"}</span>
            </div>
            <div className="mt-8 flex items-start gap-3 rounded-2xl border border-sky-100 bg-white/80 p-4 shadow-sm">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" aria-hidden="true" />
              <p className="text-sm leading-6 text-slate-600">No account yet? That’s okay. We’ll create your client access after you verify your email.</p>
            </div>
          </aside>

          <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xl shadow-slate-900/5 sm:p-8 lg:p-9">
            {step === 1 ? (
              <form onSubmit={handleCreateRequest} className="space-y-5">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Job details</h2>
                  <p className="mt-1 text-sm text-slate-500">Tell us how providers can reach you and what needs doing.</p>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="guest-email" className="mb-1.5 block text-sm font-semibold text-slate-700">Email address</label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                      <input id="guest-email" name="email" type="email" autoComplete="email" required maxLength={254} value={email} onChange={(event) => { setEmail(event.target.value); setErrorMessage(""); }} className={`${inputClass} pl-10`} placeholder="you@example.com" />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="guest-phone" className="mb-1.5 block text-sm font-semibold text-slate-700">Phone number</label>
                    <div className="relative">
                      <Phone className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                      <input id="guest-phone" name="phone_number" type="tel" autoComplete="tel" required maxLength={30} value={job.phone_number} onChange={updateJob("phone_number")} className={`${inputClass} pl-10`} placeholder="0712345678 or +254712345678" pattern="(?:07|01|\\+254)[0-9]{8,12}" />
                    </div>
                  </div>
                </div>

                <div>
                  <label htmlFor="guest-category" className="mb-1.5 block text-sm font-semibold text-slate-700">Service category</label>
                  <div className="relative">
                    <BriefcaseBusiness className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                    <select id="guest-category" required value={job.service_category} onChange={updateJob("service_category")} className={`${inputClass} appearance-none pl-10`}>
                      <option value="">Choose a service</option>
                      {categoryOptions.map((category) => <option key={category} value={category}>{category}</option>)}
                      {!categoryOptions.length && requestedCategory && <option value={requestedCategory}>{requestedCategory}</option>}
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="guest-description" className="mb-1.5 block text-sm font-semibold text-slate-700">Job description</label>
                  <textarea id="guest-description" required minLength={20} maxLength={3000} rows={5} value={job.description} onChange={updateJob("description")} className={`${inputClass} resize-y leading-6`} placeholder="Describe the work, where it’s needed, and any details providers should know..." />
                  <p className="mt-1.5 text-xs text-slate-400">A clear description helps providers prepare useful quotes.</p>
                </div>

                <div>
                  <label htmlFor="guest-budget" className="mb-1.5 block text-sm font-semibold text-slate-700">Budget <span className="font-normal text-slate-400">(optional)</span></label>
                  <div className="relative max-w-sm">
                    <Wallet className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                    <input id="guest-budget" type="number" min="0" step="1" value={job.budget} onChange={updateJob("budget")} className={`${inputClass} pl-10`} placeholder="KES" />
                  </div>
                </div>

                {errorMessage && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-5 text-red-700">{errorMessage}</p>}

                <button type="submit" disabled={submitting} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#056db3] px-5 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#045b96] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto">
                  {submitting ? "Sending request…" : "Continue to verification"}
                  {!submitting && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
                </button>
                <p className="text-xs leading-5 text-slate-500">By continuing, you agree that providers may contact you about this job request. Never share passwords or payment PINs.</p>
              </form>
            ) : (
              <form onSubmit={handleVerify} className="space-y-6">
                <button type="button" onClick={() => { setStep(1); setErrorMessage(""); }} className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 transition hover:text-[#056db3]">
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" /> Edit job details
                </button>
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-50 text-sky-700">
                  <Mail className="h-6 w-6" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">Check your email</h2>
                  <p className="mt-2 text-sm leading-6 text-slate-600">We sent a 6-digit code to <span className="font-semibold text-slate-900">{email}</span>.</p>
                </div>
                <div>
                  <label htmlFor="guest-otp" className="mb-2 block text-sm font-semibold text-slate-700">Verification code</label>
                  <input
                    id="guest-otp"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    pattern="\\d{6}"
                    maxLength={6}
                    required
                    value={otp}
                    onChange={(event) => { setOtp(event.target.value.replace(/\D/g, "").slice(0, 6)); setErrorMessage(""); }}
                    className="w-full max-w-sm rounded-xl border border-slate-200 bg-slate-50 px-4 py-4 text-center font-mono text-2xl font-bold tracking-[0.5em] text-slate-900 outline-none transition focus:border-sky-600 focus:bg-white focus:ring-4 focus:ring-sky-100"
                    aria-describedby="otp-help"
                  />
                  <p id="otp-help" className="mt-2 text-xs text-slate-500">Enter all 6 digits. Check your spam folder if you don’t see the email.</p>
                  {statusMessage && <p role="status" className="mt-2 text-sm font-medium text-emerald-700">{statusMessage}</p>}
                </div>
                {errorMessage && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-5 text-red-700">{errorMessage}</p>}
                <button type="submit" disabled={submitting || otp.length !== 6} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#056db3] px-5 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#045b96] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto">
                  {submitting ? "Verifying…" : "Verify and submit job"}
                  {!submitting && <CheckCircle2 className="h-4 w-4" aria-hidden="true" />}
                </button>
                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={handleResend}
                    disabled={submitting || resendPending || resendCountdown > 0}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-sky-200 hover:bg-sky-50 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                  >
                    {resendPending ? "Resending…" : resendCountdown > 0 ? `Resend code (${resendCountdown}s)` : "Resend code"}
                    {!resendPending && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
                  </button>
                </div>
              </form>
            )}
          </section>
        </div>
      </main>
      <ScrollToTopButton />
      <Footer />
    </div>
  );
}
