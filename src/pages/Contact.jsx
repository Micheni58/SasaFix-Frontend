import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Mail, MessageSquareText, ShieldCheck } from "lucide-react";
import Footer from "../components/Footer";
import HomeNavbar from "../components/HomeNavbar";
import ScrollToTopButton from "../components/ui/ScrollToTopButton";
import apiClient from "../api/apiClient";

const SUPPORT_EMAIL = "info@sasafix.co.ke";

export default function Contact() {
  const [notice, setNotice] = useState({ type: "", message: "" });
  const [sending, setSending] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const formElement = event.currentTarget;
    const formData = new FormData(formElement);
    const payload = Object.fromEntries(formData.entries());

    setSending(true);
    setNotice({ type: "", message: "" });
    try {
      await apiClient.post("/contact", payload);
      setNotice({ type: "success", message: "Thanks for reaching out. Your message has been sent to the SasaFix team." });
      formElement.reset();
    } catch (error) {
      setNotice({
        type: "error",
        message: error.response?.data?.detail || "We couldn't send your message right now. Please try again shortly.",
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#f8fafc] text-slate-900">
      <HomeNavbar />

      <main>
        <section className="relative isolate overflow-hidden bg-[linear-gradient(145deg,#073b61,#0d6fad)] pb-12 pt-28 text-white sm:pb-16 sm:pt-36">
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_82%_20%,rgba(125,211,252,0.28),transparent_30%),radial-gradient(circle_at_10%_100%,rgba(242,140,40,0.2),transparent_32%)]" />
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-sky-100 backdrop-blur">
              <MessageSquareText className="h-4 w-4 text-amber-300" aria-hidden="true" /> We’re here to help
            </span>
            <h1 className="mt-5 max-w-3xl text-4xl font-extrabold tracking-tight sm:text-5xl">Let’s talk.</h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-sky-100/85 sm:text-lg">
              Have a question about finding a service, using your account, or joining as a professional? Send our team a message.
            </p>
          </div>
        </section>

        <section className="mx-auto grid max-w-7xl gap-6 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-[0.8fr_1.2fr] lg:px-8 lg:py-16">
          <aside className="rounded-3xl bg-[#073b61] p-6 text-white shadow-xl shadow-sky-950/10 sm:p-8">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-sky-200">Contact information</p>
            <h2 className="mt-3 text-2xl font-bold">Reach the SasaFix team</h2>
            <p className="mt-3 text-sm leading-6 text-sky-100/75">
              Choose the topic that best matches your question and include any details that will help us understand how to assist.
            </p>

            <div className="mt-7 flex items-center gap-4 rounded-2xl border border-white/15 bg-white/10 p-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/15 text-sky-100">
                <Mail className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block text-xs font-medium text-sky-100/65">Email us</span>
                <span className="mt-0.5 block break-all text-sm font-semibold">{SUPPORT_EMAIL}</span>
              </span>
            </div>

            <div className="mt-6 border-t border-white/15 pt-6">
              <h3 className="text-sm font-bold">A few helpful details</h3>
              <ul className="mt-3 space-y-3 text-sm leading-5 text-sky-100/75">
                <li>For booking questions, include the booking or quote request reference if available.</li>
                <li>For account issues, tell us the email address on the account—but never send your password.</li>
              </ul>
            </div>

            <div className="mt-6 flex items-start gap-3 rounded-2xl border border-emerald-200/20 bg-emerald-200/10 p-4">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-200" aria-hidden="true" />
              <p className="text-xs leading-5 text-sky-50/80">For your security, don’t include passwords, M-Pesa PINs, or other sensitive payment credentials in your message.</p>
            </div>
          </aside>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-900/5 sm:p-8">
            <div className="mb-6">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-sky-700">Send a message</p>
              <h2 className="mt-2 text-2xl font-bold text-slate-900">How can we help?</h2>
              <p className="mt-2 text-sm leading-6 text-slate-500">Complete the form and your message will be sent securely through SasaFix.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="contact-name" className="mb-1.5 block text-sm font-semibold text-slate-700">Your name</label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    required
                    maxLength={100}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-sky-600 focus:ring-4 focus:ring-sky-100"
                    placeholder="Name"
                  />
                </div>
                <div>
                  <label htmlFor="contact-email" className="mb-1.5 block text-sm font-semibold text-slate-700">Email address</label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    maxLength={254}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-sky-600 focus:ring-4 focus:ring-sky-100"
                    placeholder="you@example.com"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="contact-topic" className="mb-1.5 block text-sm font-semibold text-slate-700">What is this about?</label>
                <select
                  id="contact-topic"
                  name="topic"
                  defaultValue="General question"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-600 focus:ring-4 focus:ring-sky-100"
                >
                  <option>General question</option>
                  <option>Booking or quote request</option>
                  <option>Account support</option>
                  <option>Provider onboarding</option>
                  <option>Payment question</option>
                  <option>Feedback or suggestion</option>
                </select>
              </div>

              <div>
                <label htmlFor="contact-message" className="mb-1.5 block text-sm font-semibold text-slate-700">Message</label>
                <textarea
                  id="contact-message"
                  name="message"
                  required
                  minLength={10}
                  maxLength={3000}
                  rows={6}
                  className="w-full resize-y rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-sm leading-6 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-sky-600 focus:ring-4 focus:ring-sky-100"
                  placeholder="Tell us a little more about what you need..."
                />
              </div>

              <button
                type="submit"
                disabled={sending}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#056db3] px-5 py-3.5 text-sm font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[#045b96] focus:outline-none focus:ring-4 focus:ring-sky-200 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                {sending ? "Sending…" : "Send message"}
                {!sending && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
              </button>
              {notice.message && (
                <p
                  role="status"
                  className={`text-sm leading-6 ${notice.type === "success" ? "text-emerald-700" : "text-red-600"}`}
                >
                  {notice.message}
                </p>
              )}
              <p className="text-xs leading-5 text-slate-500">
                Need account help? You can also <Link to="/login" className="font-semibold text-[#056db3] underline underline-offset-2">sign in</Link> and visit Help &amp; Support in your profile.
              </p>
            </form>
          </div>
        </section>
      </main>

      <ScrollToTopButton />
      <Footer />
    </div>
  );
}
