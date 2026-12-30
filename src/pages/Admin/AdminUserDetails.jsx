import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  Ban,
  Briefcase,
  Calendar,
  ChevronRight,
  Clock,
  CreditCard,
  FileText,
  Mail,
  MapPin,
  Phone,
  Receipt,
  Star,
  Trash2,
  TrendingUp,
} from "lucide-react";
import Sidebar from "../../layout/Sidebar";
import Navbar from "../../components/Navbar";
import { useToast } from "../../components/ui/ToastProvider";
import transactionService from "../../api/transactionService";
import adminUserService from "../../api/adminUserService";
import bookingService from "../../api/bookingService";
import ratingService from "../../api/ratingService";
import reviewService from "../../api/reviewService";

const TABS = [
  ["overview", "Overview"],
  ["financial", "Financial"],
  ["bookings", "Bookings"],
  ["reviews", "Reviews"],
  ["subscriptions", "Subscriptions"],
  ["notes", "Notes & Audit"],
];

const statusStyles = {
  COMPLETED: "bg-green-100 text-green-700",
  SUCCESS: "bg-green-100 text-green-700",
  PAID: "bg-green-100 text-green-700",
  APPROVED: "bg-green-100 text-green-700",
  PENDING: "bg-amber-100 text-amber-700",
  FAILED: "bg-red-100 text-red-700",
  CANCELLED: "bg-red-100 text-red-700",
  ACTIVE: "bg-green-100 text-green-700",
  EXPIRED: "bg-gray-100 text-gray-600",
  SUSPENDED: "bg-red-100 text-red-700",
  IN_PROGRESS: "bg-blue-100 text-blue-700",
  ACCEPTED: "bg-blue-100 text-blue-700",
};

const typeStyles = {
  payment: "bg-blue-50 text-[#056db3]",
  refund: "bg-green-50 text-green-700",
  payout: "bg-purple-50 text-purple-700",
  correction: "bg-amber-50 text-amber-700",
};

const currency = (amount) =>
  `KES ${Number(amount || 0).toLocaleString("en-KE", { maximumFractionDigits: 2 })}`;

const dateText = (value, options = { day: "numeric", month: "short", year: "numeric" }) => {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString("en-KE", options);
};

const dateTimeText = (value) =>
  value
    ? dateText(value, {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      })
    : "—";

const fullName = (user) =>
  [user?.first_name, user?.last_name].filter(Boolean).join(" ").trim() ||
  user?.full_name ||
  user?.name ||
  "User";

const normalizedRole = (role) =>
  String(role || "client").toLowerCase() === "service_provider"
    ? "provider"
    : String(role || "client").toLowerCase();

const getStatus = (item) => String(item?.status || item?.payment_status || "UNKNOWN").toUpperCase();
const getAmount = (item) =>
  Number(item?.amount ?? item?.gross_amount ?? item?.grossAmount ?? item?.total_amount ?? 0);
const getDate = (item) =>
  item?.paid_at ||
  item?.paidAt ||
  item?.created_at ||
  item?.createdAt ||
  item?.scheduled_date ||
  item?.date ||
  item?.created_on ||
  item?.updated_at ||
  item?.updatedAt;

function Avatar({ name, photoUrl, size = "h-16 w-16" }) {
  const initials =
    name
      ?.split(/\s+/)
      .filter(Boolean)
      .map((part) => part[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) || "?";
  const colors = ["#7c3aed", "#0891b2", "#059669", "#d97706", "#dc2626", "#db2777", "#4f46e5"];
  const color = colors[(name?.charCodeAt(0) || 0) % colors.length];
  return (
    <div
      className={`${size} flex shrink-0 items-center justify-center overflow-hidden rounded-full text-sm font-bold text-white`}
      style={{ backgroundColor: color }}
    >
      {photoUrl ? <img src={photoUrl} alt={name || "User"} className="h-full w-full object-cover" /> : initials}
    </div>
  );
}

function StatusBadge({ status }) {
  const key = String(status || "Inactive").toUpperCase();
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
        statusStyles[key] || "bg-gray-100 text-gray-600"
      }`}
    >
      {status || "Unknown"}
    </span>
  );
}

function StatCard({ icon: Icon, iconBg = "bg-blue-50 text-[#056db3]", label, value, sub }) {
  return (
    <div className={`flex min-w-0 items-start gap-4 rounded-lg p-4 shadow-sm sm:p-5 ${iconBg}`}>
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-white/70">
        <Icon className="h-5 w-5 shrink-0 text-[#056db3]" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-gray-600">{label}</p>
        <p className="mt-1 wrap-break-word font-mono text-lg font-bold leading-tight text-gray-900 sm:text-xl">
          {value}
        </p>
        {sub && <p className="mt-1 wrap-break-word text-xs text-gray-500">{sub}</p>}
      </div>
    </div>
  );
}

function StatCardSkeleton() {
  return (
    <div className="flex min-h-24 items-start gap-4 rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
      <div className="h-11 w-11 shrink-0 animate-pulse rounded-lg bg-gray-200" />
      <div className="flex-1 space-y-2">
        <div className="h-3 w-24 animate-pulse rounded bg-gray-200" />
        <div className="h-6 w-28 animate-pulse rounded bg-gray-200" />
      </div>
    </div>
  );
}

function TransactionRowSkeleton() {
  return (
    <tr className="border-b border-gray-100">
      {Array.from({ length: 5 }, (_, i) => (
        <td key={i} className="px-3 py-3 sm:px-4">
          <div className="h-4 w-20 animate-pulse rounded bg-gray-200" />
        </td>
      ))}
    </tr>
  );
}

function TabSkeleton({ rows = 4 }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="h-20 animate-pulse rounded-xl border border-gray-200 bg-gray-200" />
      ))}
    </div>
  );
}

function EmptyState({ icon: Icon, title, description, children }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-gray-200 bg-white px-5 py-12 text-center">
      <div className="mb-3 rounded-full bg-blue-50 p-4">
        <Icon className="h-8 w-8 text-[#056db3]" />
      </div>
      <h3 className="font-semibold text-gray-800">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-gray-500">{description}</p>
      {children}
    </div>
  );
}

function ConfirmModal({ title, message, confirmLabel, destructive = false, loading, onConfirm, onCancel }) {
  const cancelRef = useRef(null);
  useEffect(() => {
    cancelRef.current?.focus();
  }, []);
  return (
    <div
      className="fixed inset-0 z-100 flex items-center justify-center overflow-y-auto bg-slate-950/55 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !loading) onCancel();
      }}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="user-confirm-title"
        className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-5 shadow-2xl sm:p-6"
      >
        <h2 id="user-confirm-title" className="text-lg font-bold text-gray-900">
          {title}
        </h2>
        <p className="mt-2 text-sm text-gray-600">{message}</p>
        <div className="mt-6 flex gap-3">
          <button
            ref={cancelRef}
            onClick={onCancel}
            disabled={loading}
            className="flex-1 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className={`flex-1 rounded-lg px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50 ${
              destructive ? "bg-red-600 hover:bg-red-700" : "bg-[#056db3] hover:bg-[#045a94]"
            }`}
          >
            {loading ? "Working…" : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

function ErrorBanner({ message, onRetry }) {
  if (!message) return null;
  return (
    <div
      role="alert"
      className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between"
    >
      <p className="text-sm text-red-700">{message}</p>
      <button
        onClick={onRetry}
        className="self-start rounded-lg bg-red-600 px-3 py-2 text-sm font-medium text-white hover:bg-red-700"
      >
        Try again
      </button>
    </div>
  );
}

function Signal({ label, value, tone = "gray" }) {
  const color = tone === "green" ? "bg-green-500" : tone === "red" ? "bg-red-500" : "bg-gray-300";
  return (
    <div className="flex items-center justify-between gap-3 text-sm">
      <span className="flex min-w-0 items-center gap-2 text-gray-600">
        <span className={`h-2 w-2 shrink-0 rounded-full ${color}`} />
        {label}
      </span>
      <span className="shrink-0 text-right text-gray-700">{value}</span>
    </div>
  );
}

function AdminUserDetails() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [user, setUser] = useState(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileError, setProfileError] = useState("");
  const [activeTab, setActiveTab] = useState("overview");
  const [cache, setCache] = useState({});
  const [tabLoading, setTabLoading] = useState(false);
  const [tabError, setTabError] = useState("");
  const [noteText, setNoteText] = useState("");
  const [noteSaving, setNoteSaving] = useState(false);
  const [confirm, setConfirm] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [referenceTime, setReferenceTime] = useState(null);
  const inflight = useRef(new Set());

  useEffect(() => {
    if (!confirm) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previousOverflow; };
  }, [confirm]);

  const role = normalizedRole(user?.role);
  const displayName = fullName(user);
  const bookingRole = role === "provider" ? "provider" : "client";
  const currentBookingKey = `bookings-${bookingRole}`;
  const activeKey = activeTab === "bookings" ? currentBookingKey : activeTab;

  const fetchProfile = useCallback(async () => {
    setProfileLoading(true);
    setProfileError("");
    try {
      const details = await adminUserService.getUserDetails(userId);
      if (!details || !details.id) {
        setUser(null);
        setProfileError("not-found");
      } else {
        setUser(details);
      }
    } catch (error) {
      if (error.status === 404) {
        setUser(null);
        setProfileError("not-found");
      } else {
        setProfileError(error.message || "Could not load this user.");
      }
    } finally {
      setProfileLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  useEffect(() => {
    setReferenceTime(Date.now());
  }, []);

  const fetchBookingsForRole = useCallback(
    async (targetRole) => {
      const aggregated = await adminUserService.getUserBookings(userId, targetRole);
      const fromAggregate = Array.isArray(aggregated.bookings) ? aggregated.bookings : [];
      if (fromAggregate.length > 0) return fromAggregate;

      try {
        if (targetRole === "provider") {
          const providerId = user?.details?.provider_id || user?.provider_id;
          if (providerId) {
            const fallback = await bookingService.listProviderBookings(providerId);
            return Array.isArray(fallback) ? fallback : [];
          }
        } else {
          const fallback = await bookingService.listClientBookings(userId);
          return Array.isArray(fallback) ? fallback : [];
        }
      } catch (error) {
        console.warn("Booking fallback failed", error);
      }
      return [];
    },
    [userId, user]
  );

  const fetchReviewsPayload = useCallback(async () => {
    const providerId = user?.details?.provider_id || user?.provider_id;

    const [ratings, reviews] = role === "provider" && providerId
      ? await Promise.all([
          ratingService.getProviderRatings(providerId),
          reviewService.getProviderReviews(providerId),
        ])
      : await Promise.all([
          ratingService.getClientRatings(userId),
          reviewService.getClientReviews(userId),
        ]);
    const scoresByBooking = new Map(
      ratings.map((rating) => [String(rating.bookingId ?? rating.raw?.booking_id), Number(rating.score ?? rating.raw?.score ?? 0)])
    );
    const reviewsWithRatings = reviews.map((review) => {
      const raw = review.raw || {};
      const score = Number(review.rating ?? review.score ?? review.stars ?? raw.rating ?? raw.score ?? raw.stars ?? scoresByBooking.get(String(review.bookingId ?? raw.booking_id)) ?? 0);
      return { ...review, rating: score };
    });
    return { reviews: reviewsWithRatings, ratings, mode: role === "provider" ? "received" : "written" };
  }, [role, userId, user]);

  const fetchTab = useCallback(
    async (key, force = false) => {
      if (!user || (!force && cache[key] !== undefined) || inflight.current.has(key)) return;
      inflight.current.add(key);
      setTabLoading(true);
      setTabError("");
      try {
        let result;
        if (key === "overview") {
          const [bookings, transactions, reviewsPayload] = await Promise.all([
            fetchBookingsForRole(role),
            transactionService.getTransactionHistory(userId),
            role === "provider" ? fetchReviewsPayload() : Promise.resolve({ reviews: [], ratings: [] }),
          ]);
          result = {
            bookings,
            transactions: transactions.transactions || [],
            reviews: reviewsPayload.reviews || [],
            ratings: reviewsPayload.ratings || [],
          };
        } else if (key === "financial") {
          const response = await transactionService.getTransactionHistory(userId);
          result = response.transactions || [];
        } else if (key.startsWith("bookings-")) {
          result = await fetchBookingsForRole(key.replace("bookings-", ""));
        } else if (key === "reviews") {
          result = await fetchReviewsPayload();
        } else if (key === "subscriptions") {
          const [subscriptionData, transactions] = await Promise.all([
            adminUserService.getUserSubscriptions(userId),
            transactionService.getTransactionHistory(userId),
          ]);
          result = {
            ...subscriptionData,
            transactions: transactions.transactions || [],
          };
        } else if (key === "notes") {
          const [notes, audit] = await Promise.all([
            adminUserService.getUserNotes(userId),
            adminUserService.getUserAudit(userId),
          ]);
          result = { notes, audit };
        }
        setCache((previous) => ({ ...previous, [key]: result }));
      } catch (error) {
        setTabError(error.message || `Could not load ${key.replace("-", " ")}.`);
      } finally {
        inflight.current.delete(key);
        setTabLoading(false);
      }
    },
    [user, cache, userId, role, fetchBookingsForRole, fetchReviewsPayload]
  );

  useEffect(() => {
    if (user && activeTab) fetchTab(activeKey);
  }, [user, activeTab, activeKey, fetchTab]);

  const transactions = cache.financial || [];
  const successfulTransactions = transactions.filter((item) =>
    ["COMPLETED", "SUCCESS", "PAID"].includes(getStatus(item))
  );
  const pendingTransactions = transactions.filter((item) => getStatus(item) === "PENDING");
  const totalGross = successfulTransactions.reduce(
    (sum, item) => sum + Number(item.grossAmount ?? item.gross_amount ?? item.amount ?? 0),
    0
  );
  const totalNet = successfulTransactions.reduce(
    (sum, item) => sum + Number(item.netAmount ?? item.net_amount ?? item.amount ?? 0),
    0
  );
  const totalCommission = successfulTransactions.reduce(
    (sum, item) => sum + Number(item.commissionAmount ?? item.commission_amount ?? 0),
    0
  );
  const lifetimeValue = role === "provider" ? totalNet : totalGross;

  const overviewData = cache.overview || { bookings: [], transactions: [], reviews: [], ratings: [] };
  const overviewBookings = overviewData.bookings || [];
  const overviewTransactions = overviewData.transactions || [];
  const overviewReviews = overviewData.reviews || [];
  const overviewRatings = overviewData.ratings || [];

  const overviewCompletedTransactions = overviewTransactions.filter((item) =>
    ["COMPLETED", "SUCCESS", "PAID"].includes(getStatus(item))
  );
  const overviewSpent = overviewCompletedTransactions.reduce(
    (sum, item) => sum + Number(item.grossAmount ?? item.gross_amount ?? item.amount ?? 0),
    0
  );
  const overviewEarned = overviewCompletedTransactions.reduce(
    (sum, item) => sum + Number(item.netAmount ?? item.net_amount ?? item.amount ?? 0),
    0
  );

  const profileStats = user?.stats || {};
  const createdAt = user?.created_at || user?.createdAt;
  const createdTimestamp = createdAt ? new Date(createdAt).getTime() : Number.NaN;
  const ageDays =
    Number.isFinite(createdTimestamp) && referenceTime !== null
      ? Math.max(0, Math.floor((referenceTime - createdTimestamp) / 86400000))
      : null;

  const bookingTotal = Number(profileStats.total_bookings ?? user?.total_bookings ?? overviewBookings.length);
  const reviewCount = Number(
    profileStats.reviews_written ?? profileStats.reviews_received ?? user?.reviews_written ?? overviewReviews.length
  );
  const avgRating = Number(profileStats.average_rating ?? user?.average_rating ?? 0);
  const failedPaymentCount = Number(profileStats.failed_payments ?? 0);
  const disputeCount = Number(profileStats.disputes ?? 0);
  const failedTransactions = transactions.filter((item) => getStatus(item) === "FAILED").length;
  const overviewFailedTransactions = overviewTransactions.filter((item) => getStatus(item) === "FAILED").length;

  const earnedValue = role === "provider"
    ? Number(profileStats.total_earned ?? profileStats.total_net ?? overviewEarned)
    : 0;
  const spentValue = role !== "provider"
    ? Number(profileStats.total_spent ?? profileStats.total_gross ?? overviewSpent)
    : 0;

  const statusBadge = (status) => <StatusBadge status={status} />;
  const transactionsByDate = (items) =>
    [...items].sort((a, b) => new Date(getDate(b) || 0) - new Date(getDate(a) || 0));

  const handleUserAction = async (action) => {
    setActionLoading(true);
    try {
      if (action === "suspend") {
        await fetch(`/api/users/${userId}/suspend`, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("access_token")}`,
          },
        }).then(async (response) => {
          if (!response.ok) throw new Error("Could not update user status.");
          return response;
        });
        setUser((previous) =>
          previous ? { ...previous, is_suspended: !previous.is_suspended } : previous
        );
        toast.success(user?.is_suspended ? "User unsuspended" : "User suspended");
      } else {
        const response = await fetch(`/api/users/${userId}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${localStorage.getItem("access_token")}` },
        });
        if (!response.ok) throw new Error("Could not delete user.");
        toast.success("User deleted");
        navigate("/admin/users");
      }
    } catch (error) {
      toast.error("Action failed", error.message || "Please try again.");
    } finally {
      setActionLoading(false);
      setConfirm(null);
    }
  };

  const addNote = async () => {
    const note = noteText.trim();
    if (!note) return;
    setNoteSaving(true);
    try {
      const saved = await adminUserService.addUserNote(userId, note);
      setCache((previous) => ({
        ...previous,
        notes: { notes: [saved, ...(previous.notes?.notes || [])], audit: previous.notes?.audit || [] },
      }));
      setNoteText("");
      toast.success("Note added");
    } catch (error) {
      toast.error("Could not add note", error.message || "Please try again.");
    } finally {
      setNoteSaving(false);
    }
  };

  const overviewActivity = useMemo(() => {
    const items = [];

    overviewBookings.forEach((item) => {
      items.push({
        kind: bookingRole === "provider" ? "job" : "booking",
        title: item.service_name || item.service || item.service?.name || "Booking",
        status: item.status,
        date: getDate(item),
        amount: getAmount(item),
        id: `b-${item.id}`,
      });
    });

    overviewTransactions.forEach((item) => {
      items.push({
        kind: String(item.type || "payment").toLowerCase(),
        title: item.description || item.raw?.description || "Transaction",
        status: item.status,
        date: getDate(item),
        amount: getAmount(item),
        id: `t-${item.id}`,
      });
    });

    if (role === "provider") {
      overviewReviews.forEach((review) => {
        items.push({
          kind: "review",
          title: `Review from ${review.client_name || review.reviewer_name || "Client"}`,
          status: review.rating ? `${review.rating}★` : review.score ? `${review.score}★` : "review",
          date: review.created_at || review.createdAt || review.date,
          amount: 0,
          id: `r-${review.id}`,
        });
      });
      overviewRatings.forEach((rating) => {
        items.push({
          kind: "rating",
          title: "Rating received",
          status: `${rating.score || 0}★`,
          date: rating.created_at || rating.createdAt,
          amount: 0,
          id: `ra-${rating.id}`,
        });
      });
    }

    return items
      .sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0))
      .slice(0, 6);
  }, [overviewBookings, overviewTransactions, overviewReviews, overviewRatings, role, bookingRole]);

  const accountAgeLabel = ageDays === null ? "—" : `${ageDays} days`;
  const emailVerified = Boolean(user?.email_verified ?? user?.is_email_verified);
  const phone = user?.phone_number || user?.phone;
  const location = user?.location || user?.address || user?.city;
  const profilePhoto = user?.profile_photo_url || user?.profile_photo;

  const renderOverview = () => (
    <div className="space-y-4 sm:space-y-6">
      <ErrorBanner message={tabError} onRetry={() => fetchTab("overview", true)} />
      {tabLoading && cache.overview === undefined ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => (
            <StatCardSkeleton key={index} />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard icon={Briefcase} label="Total Bookings" value={bookingTotal} />
          <StatCard
            icon={Receipt}
            label={role === "provider" ? "Total Earned" : "Total Spent"}
            value={currency(role === "provider" ? earnedValue : spentValue)}
          />
          <StatCard
            icon={Star}
            label={role === "provider" ? "Average Rating" : "Reviews Written"}
            value={role === "provider" ? (avgRating ? avgRating.toFixed(1) : "—") : reviewCount}
          />
          <StatCard icon={Calendar} label="Account Age" value={accountAgeLabel} />
        </div>
      )}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5">
          <h2 className="mb-4 text-lg font-bold text-gray-900">Recent Activity</h2>
          {tabLoading && cache.overview === undefined ? (
            <TabSkeleton rows={3} />
          ) : overviewActivity.length === 0 ? (
            <EmptyState
              icon={Clock}
              title="No recent activity"
              description="Bookings, jobs, payments and reviews will appear here."
            />
          ) : (
            <div className="space-y-3">
              {overviewActivity.map((item) => (
                <div
                  key={item.id}
                  className="flex min-w-0 items-center justify-between gap-3 border-b border-gray-100 pb-3 last:border-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-gray-800">{item.title}</p>
                    <p className="text-xs text-gray-400">
                      {dateText(item.date)} · <span className="capitalize">{item.kind}</span>
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    {item.amount > 0 && (
                      <p className="text-sm font-semibold text-gray-800">{currency(item.amount)}</p>
                    )}
                    <p className="text-xs text-gray-500">{item.status || "—"}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
        <section className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5">
          <h2 className="mb-4 text-lg font-bold text-gray-900">Account Health</h2>
          <div className="space-y-3">
            <Signal
              label="Email verified"
              value={emailVerified ? "Verified" : "Not verified"}
              tone={emailVerified ? "green" : "red"}
            />
            <Signal label="Phone present" value={phone ? "Present" : "Missing"} tone={phone ? "green" : "gray"} />
            <Signal
              label="Profile photo"
              value={profilePhoto ? "Added" : "Missing"}
              tone={profilePhoto ? "green" : "gray"}
            />
            <Signal
              label="Suspended ever"
              value={user?.is_suspended || user?.was_suspended ? "Yes" : "No"}
              tone={user?.is_suspended || user?.was_suspended ? "red" : "green"}
            />
            <Signal
              label="Failed payments"
              value={failedPaymentCount || failedTransactions || overviewFailedTransactions}
              tone={failedPaymentCount || failedTransactions || overviewFailedTransactions ? "red" : "green"}
            />
            <Signal label="Disputes" value={disputeCount} tone={disputeCount ? "red" : "green"} />
          </div>
        </section>
      </div>
    </div>
  );

  const renderFinancial = () => {
    const rows = transactionsByDate(transactions);
    return (
      <div className="space-y-4 sm:space-y-6">
        <ErrorBanner message={tabError} onRetry={() => fetchTab("financial", true)} />
        {tabLoading && cache.financial === undefined ? (
          <div
            className={`grid grid-cols-1 gap-3 sm:grid-cols-2 ${
              role === "provider" ? "lg:grid-cols-4" : "lg:grid-cols-3"
            }`}
          >
            {Array.from({ length: role === "provider" ? 4 : 3 }, (_, index) => (
              <StatCardSkeleton key={index} />
            ))}
          </div>
        ) : (
          <div
            className={`grid grid-cols-1 gap-3 sm:grid-cols-2 ${
              role === "provider" ? "lg:grid-cols-4" : "lg:grid-cols-3"
            }`}
          >
            <StatCard icon={TrendingUp} label="Lifetime Total" value={currency(lifetimeValue)} />
            <StatCard icon={Receipt} label="Total Transactions" value={transactions.length} />
            <StatCard icon={Clock} label="Pending Transactions" value={pendingTransactions.length} />
            {role === "provider" && (
              <StatCard icon={CreditCard} label="Total Commission Paid" value={currency(totalCommission)} />
            )}
          </div>
        )}
        <section className="rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-4 py-4 sm:px-5">
            <h2 className="font-bold text-gray-900">Recent Transactions</h2>
            <Link
              to={`/admin/transactions?user_id=${encodeURIComponent(userId)}`}
              className="inline-flex items-center gap-1 text-sm font-medium text-[#056db3] hover:underline"
            >
              View full transaction history
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
          {tabLoading && cache.financial === undefined ? (
            <div className="w-full overflow-x-auto">
              <table className="w-full min-w-125">
                <tbody>
                  {Array.from({ length: 5 }, (_, index) => (
                    <TransactionRowSkeleton key={index} />
                  ))}
                </tbody>
              </table>
            </div>
          ) : rows.length === 0 ? (
            <EmptyState icon={Receipt} title="No transactions yet" description="This user has no transaction history." />
          ) : (
            <div className="w-full overflow-x-auto">
              <table className="w-full min-w-125 text-left text-xs sm:text-sm">
                <thead className="border-b border-gray-100 bg-gray-50 text-xs font-semibold uppercase text-gray-500">
                  <tr>
                    <th className="px-3 py-3 sm:px-4">Type</th>
                    <th className="px-3 py-3 sm:px-4">Description</th>
                    <th className="px-3 py-3 sm:px-4">Date</th>
                    <th className="px-3 py-3 sm:px-4">Status</th>
                    <th className="px-3 py-3 text-right sm:px-4">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {rows.slice(0, 10).map((tx, index) => (
                    <tr key={tx.id || index}>
                      <td className="px-3 py-3 sm:px-4">
                        <span
                          className={`rounded px-2 py-1 text-xs capitalize ${
                            typeStyles[String(tx.type || "payment").toLowerCase()] ||
                            "bg-gray-50 text-gray-600"
                          }`}
                        >
                          {tx.type || "payment"}
                        </span>
                      </td>
                      <td className="max-w-56 px-3 py-3 text-gray-800 sm:px-4">
                        <p className="truncate">{tx.description || tx.raw?.description || "Transaction"}</p>
                        <p className="text-xs text-gray-400">
                          {role === "provider"
                            ? tx.clientName || tx.raw?.client_name || ""
                            : tx.providerName || tx.raw?.provider_name || ""}
                        </p>
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 text-gray-500 sm:px-4">
                        {dateText(getDate(tx))}
                      </td>
                      <td className="px-3 py-3 sm:px-4">
                        <span
                          className={`rounded-full px-2 py-1 text-xs font-semibold ${
                            statusStyles[getStatus(tx)] || "bg-gray-100 text-gray-700"
                          }`}
                        >
                          {getStatus(tx)}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 text-right font-mono font-semibold text-gray-800 sm:px-4">
                        {currency(tx.grossAmount ?? tx.gross_amount ?? tx.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    );
  };

  const renderBookings = () => {
    const list = cache[currentBookingKey] || [];
    const completed = list.filter((booking) =>
      ["COMPLETED", "PAID", "SUCCESS", "APPROVED"].includes(getStatus(booking))
    ).length;
    const cancelled = list.filter((booking) => getStatus(booking) === "CANCELLED").length;
    const completionRate = list.length ? Math.round((completed / list.length) * 100) : 0;
    const counterparties = Object.values(
      list.reduce((acc, booking) => {
        const counterparty =
          bookingRole === "client"
            ? booking.provider_name ||
              booking.providerName ||
              booking.worker ||
              booking.service_provider?.name ||
              `Provider #${booking.serviceProviderId || booking.service_provider_id || "—"}`
            : booking.client_name ||
              booking.clientName ||
              booking.client ||
              booking.client?.full_name ||
              `Client #${booking.clientId || booking.client_id || "—"}`;
        acc[counterparty] = acc[counterparty] || { name: counterparty, count: 0 };
        acc[counterparty].count += 1;
        return acc;
      }, {})
    )
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    return (
      <div className="space-y-4 sm:space-y-6">
        <ErrorBanner message={tabError} onRetry={() => fetchTab(currentBookingKey, true)} />
        {tabLoading && cache[currentBookingKey] === undefined ? (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <section className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm lg:col-span-2">
              <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {Array.from({ length: 4 }, (_, index) => (
                  <StatCardSkeleton key={index} />
                ))}
              </div>
              <div className="w-full overflow-x-auto">
                <table className="w-full min-w-125">
                  <tbody>
                    {Array.from({ length: 5 }, (_, index) => (
                      <TransactionRowSkeleton key={index} />
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
            <TabSkeleton rows={2} />
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm lg:col-span-2">
              <div className="grid grid-cols-2 gap-3 border-b border-gray-100 p-4 sm:grid-cols-4">
                <MiniStat label="Total bookings" value={list.length} />
                <MiniStat label="Completed" value={completed} />
                <MiniStat label="Cancelled" value={cancelled} />
                <MiniStat label="Completion rate" value={`${completionRate}%`} />
              </div>
              {list.length === 0 ? (
                <EmptyState
                  icon={Briefcase}
                  title="No bookings found"
                  description={`No bookings found for this user as ${bookingRole}.`}
                />
              ) : (
                <div className="w-full overflow-x-auto">
                  <table className="w-full min-w-125 text-left text-xs sm:text-sm">
                    <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                      <tr>
                        <th className="px-3 py-3 sm:px-4">Service</th>
                        <th className="px-3 py-3 sm:px-4">Counterparty</th>
                        <th className="px-3 py-3 sm:px-4">Date</th>
                        <th className="px-3 py-3 sm:px-4">Status</th>
                        <th className="px-3 py-3 text-right sm:px-4">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {list.map((booking, index) => (
                        <tr key={booking.id || index} className="hover:bg-gray-50">
                          <td className="px-3 py-3 sm:px-4">
                            <Link
                              className="font-medium text-[#056db3] hover:underline"
                              to={`/admin/bookings-payments/${booking.id}`}
                            >
                              {booking.service_name || booking.service || booking.service?.name || "Service"}
                            </Link>
                          </td>
                          <td className="max-w-40 truncate px-3 py-3 text-gray-700 sm:px-4">
                            {bookingRole === "client"
                              ? booking.provider_name ||
                                booking.providerName ||
                                booking.worker ||
                                booking.service_provider?.name ||
                                "Provider"
                              : booking.client_name ||
                                booking.clientName ||
                                booking.client ||
                                booking.client?.full_name ||
                                "Client"}
                          </td>
                          <td className="whitespace-nowrap px-3 py-3 text-gray-500 sm:px-4">
                            {dateText(getDate(booking))}
                          </td>
                          <td className="px-3 py-3 sm:px-4">
                            <span
                              className={`rounded-full px-2 py-1 text-xs font-semibold ${
                                statusStyles[getStatus(booking)] || "bg-gray-100 text-gray-700"
                              }`}
                            >
                              {getStatus(booking)}
                            </span>
                          </td>
                          <td className="whitespace-nowrap px-3 py-3 text-right font-mono text-gray-800 sm:px-4">
                            {currency(getAmount(booking))}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
            <section className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5">
              <h2 className="mb-4 font-bold text-gray-900">Top counterparties</h2>
              {counterparties.length ? (
                <div className="space-y-3">
                  {counterparties.map((entry) => (
                    <div key={entry.name} className="flex items-center gap-3">
                      <Avatar name={entry.name} size="h-9 w-9" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-gray-800">{entry.name}</p>
                        <p className="text-xs text-gray-500">{entry.count} bookings</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500">No counterparties yet.</p>
              )}
            </section>
          </div>
        )}
      </div>
    );
  };

  const renderReviews = () => {
    const data = cache.reviews || { reviews: [], ratings: [], mode: role === "provider" ? "received" : "written" };
    const reviews = data.reviews || [];
    const ratings = data.ratings || [];

    const reviewScores = reviews
      .map((review) => Number(review.rating ?? review.score ?? review.stars ?? 0))
      .filter((score) => score > 0);
    const ratingScores = ratings.map((rating) => Number(rating.score || 0)).filter((score) => score > 0);
    const combinedScores = [...reviewScores, ...ratingScores];
    const average = combinedScores.length
      ? combinedScores.reduce((sum, score) => sum + score, 0) / combinedScores.length
      : 0;
    const distribution = [5, 4, 3, 2, 1].map((star) => ({
      star,
      count: combinedScores.filter((score) => Math.round(score) === star).length,
    }));

    const reviewList = (
      <div className="space-y-3">
        {reviews.map((review, index) => {
          const score = Number(review.rating ?? review.score ?? review.stars ?? 0);
          const author =
            role === "provider"
              ? review.client_name || review.reviewer_name || review.author_name || "Client"
              : review.provider_name || review.subject_name || "Provider";
          return (
            <article
              key={review.id || index}
              className="rounded-xl border border-gray-100 bg-white p-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="font-semibold text-gray-800">{author}</p>
                  <p className="text-xs text-gray-400">
                    {dateText(review.created_at || review.createdAt || review.date)}
                  </p>
                </div>
                <div className="flex items-center gap-1" aria-label={`${score} out of 5 stars`}>
                  {Array.from({ length: 5 }, (_, starIndex) => (
                    <Star
                      key={starIndex}
                      className={`h-4 w-4 ${
                        starIndex < score ? "fill-amber-400 text-amber-400" : "text-gray-300"
                      }`}
                    />
                  ))}
                </div>
              </div>
              <p className="mt-3 line-clamp-3 whitespace-pre-wrap text-sm text-gray-600">
                {review.comment || review.review || review.content || "No written comment."}
              </p>
            </article>
          );
        })}
      </div>
    );

    return (
      <div className="space-y-4 sm:space-y-6">
        <ErrorBanner message={tabError} onRetry={() => fetchTab("reviews", true)} />
        {tabLoading && cache.reviews === undefined ? (
          <TabSkeleton rows={3} />
        ) : role === "provider" ? (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <section className="h-fit rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
              <h2 className="font-bold text-gray-900">Rating summary</h2>
              <p className="mt-4 text-4xl font-bold text-gray-900">
                {average ? average.toFixed(1) : "—"}
                <span className="ml-1 text-base font-normal text-gray-400">/ 5</span>
              </p>
              <div className="mt-2 flex gap-1">
                {Array.from({ length: 5 }, (_, index) => (
                  <Star
                    key={index}
                    className={`h-5 w-5 ${
                      index < Math.round(average) ? "fill-amber-400 text-amber-400" : "text-gray-300"
                    }`}
                  />
                ))}
              </div>
              <div className="mt-5 space-y-2">
                {distribution.map(({ star, count }) => (
                  <div key={star} className="flex items-center gap-2 text-xs text-gray-500">
                    <span className="w-3">{star}</span>
                    <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-gray-100">
                      <div
                        className="h-full bg-[#056db3]"
                        style={{ width: `${combinedScores.length ? (count / combinedScores.length) * 100 : 0}%` }}
                      />
                    </div>
                    <span className="w-5 text-right">{count}</span>
                  </div>
                ))}
              </div>
              <p className="mt-4 text-xs text-gray-400">
                {combinedScores.length} rating{combinedScores.length === 1 ? "" : "s"} ·{" "}
                {reviews.length} written review{reviews.length === 1 ? "" : "s"}
              </p>
            </section>
            <section className="lg:col-span-2">
              {reviews.length ? (
                reviewList
              ) : (
                <EmptyState
                  icon={Star}
                  title="No reviews yet"
                  description="Reviews for this provider will appear here."
                />
              )}
            </section>
          </div>
        ) : (
          <section className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5">
            <h2 className="mb-4 font-bold text-gray-900">Reviews written</h2>
            {reviews.length ? (
              reviewList
            ) : (
              <EmptyState
                icon={Star}
                title="No reviews yet"
                description="Reviews written by this client will appear here."
              />
            )}
          </section>
        )}
      </div>
    );
  };

  const renderSubscriptions = () => {
    const data = cache.subscriptions || {
      current: null,
      history: [],
      payments: [],
      transactions: [],
    };
    const current = data.current;
    const history = data.history || [];
    const payments = data.payments || [];
    const subscriptionTransactions = (data.transactions || []).filter((tx) =>
      ["payout", "subscription"].includes(String(tx.type || "").toLowerCase())
    );

    const expiresAt = current?.expires_at || current?.end_date || current?.expiry_date;
    const expiryTimestamp = expiresAt ? new Date(expiresAt).getTime() : Number.NaN;
    const daysRemaining =
      Number.isFinite(expiryTimestamp) && referenceTime !== null
        ? Math.max(0, Math.ceil((expiryTimestamp - referenceTime) / 86400000))
        : null;

    const hasAnySubscriptionActivity =
      Boolean(current) || history.length > 0 || payments.length > 0 || subscriptionTransactions.length > 0;

    return (
      <div className="space-y-4 sm:space-y-6">
        <ErrorBanner message={tabError} onRetry={() => fetchTab("subscriptions", true)} />
        {tabLoading && cache.subscriptions === undefined ? (
          <TabSkeleton rows={3} />
        ) : !hasAnySubscriptionActivity ? (
          <EmptyState
            icon={CreditCard}
            title="No subscription activity"
            description="This user has no subscription plan, payment history, or subscription-related transactions."
          />
        ) : (
          <>
            <section className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5">
              <h2 className="mb-4 font-bold text-gray-900">Current plan</h2>
              {current ? (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <p className="text-xs text-gray-400">Plan</p>
                    <p className="font-semibold text-gray-800">
                      {current.plan_name || current.plan?.name || current.name || "Subscription"}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">Status</p>
                    <div className="mt-1">{statusBadge(getStatus(current))}</div>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">Start / expiry</p>
                    <p className="text-sm text-gray-700">
                      {dateText(current.started_at || current.start_date)} – {dateText(expiresAt)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">Amount / auto-renew</p>
                    <p className="text-sm text-gray-700">
                      {currency(current.amount)} · {current.auto_renew ? "Auto-renew on" : "Auto-renew off"}
                    </p>
                    {daysRemaining !== null && (
                      <p className="text-xs text-gray-400">{daysRemaining} days remaining</p>
                    )}
                  </div>
                </div>
              ) : (
                <p className="text-sm text-gray-500">No active plan — showing plan history and payments below.</p>
              )}
            </section>
            <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
              <div className="border-b border-gray-100 px-4 py-4 sm:px-5">
                <h2 className="font-bold text-gray-900">Payment history</h2>
              </div>
              {payments.length ? (
                <div className="w-full overflow-x-auto">
                  <table className="w-full min-w-125 text-left text-sm">
                    <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                      <tr>
                        {["Date", "Plan", "Amount", "M-Pesa reference", "Status"].map((label) => (
                          <th key={label} className="px-3 py-3 sm:px-4">
                            {label}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {payments.map((payment, index) => (
                        <tr key={payment.id || index}>
                          <td className="whitespace-nowrap px-3 py-3 text-gray-500 sm:px-4">
                            {dateText(getDate(payment))}
                          </td>
                          <td className="px-3 py-3 text-gray-700 sm:px-4">
                            {payment.plan_name || payment.plan?.name || "Subscription"}
                          </td>
                          <td className="whitespace-nowrap px-3 py-3 text-gray-800 sm:px-4">
                            {currency(getAmount(payment))}
                          </td>
                          <td className="px-3 py-3 text-gray-500 sm:px-4">
                            {payment.mpesa_reference || payment.reference || "—"}
                          </td>
                          <td className="px-3 py-3 sm:px-4">{statusBadge(getStatus(payment))}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="p-5 text-sm text-gray-500">No subscription payments.</div>
              )}
            </section>
            {subscriptionTransactions.length > 0 && (
              <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                <div className="border-b border-gray-100 px-4 py-4 sm:px-5">
                  <h2 className="font-bold text-gray-900">Subscription-related transactions</h2>
                </div>
                <div className="w-full overflow-x-auto">
                  <table className="w-full min-w-125 text-left text-sm">
                    <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                      <tr>
                        {["Date", "Type", "Description", "Status", "Amount"].map((label) => (
                          <th key={label} className="px-3 py-3 sm:px-4">
                            {label}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {subscriptionTransactions.map((tx, index) => (
                        <tr key={tx.id || index}>
                          <td className="whitespace-nowrap px-3 py-3 text-gray-500 sm:px-4">
                            {dateText(getDate(tx))}
                          </td>
                          <td className="px-3 py-3 capitalize text-gray-700 sm:px-4">{tx.type || "—"}</td>
                          <td className="max-w-56 truncate px-3 py-3 text-gray-700 sm:px-4">
                            {tx.description || tx.raw?.description || "Transaction"}
                          </td>
                          <td className="px-3 py-3 sm:px-4">{statusBadge(getStatus(tx))}</td>
                          <td className="whitespace-nowrap px-3 py-3 text-right font-mono text-gray-800 sm:px-4">
                            {currency(tx.grossAmount ?? tx.gross_amount ?? tx.amount)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}
            <section className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5">
              <h2 className="mb-4 font-bold text-gray-900">Plan history</h2>
              {history.length ? (
                <ol className="space-y-4">
                  {history.map((item, index) => (
                    <li key={item.id || index} className="flex gap-3">
                      <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-[#056db3]" />
                      <div>
                        <p className="text-sm font-medium text-gray-800">
                          {item.from_plan || item.previous_plan || "—"}{" "}
                          <ChevronRight className="inline h-3 w-3" />{" "}
                          {item.to_plan || item.plan_name || item.plan?.name || "—"}
                        </p>
                        <p className="text-xs text-gray-400">
                          {dateTimeText(item.created_at || item.changed_at || item.date)}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="text-sm text-gray-500">No plan history.</p>
              )}
            </section>
          </>
        )}
      </div>
    );
  };

  const renderNotes = () => {
    const noteData = cache.notes || { notes: [], audit: [] };
    const notes = noteData.notes || [];
    const audit = noteData.audit || [];
    return (
      <div className="space-y-4 sm:space-y-6">
        <ErrorBanner message={tabError} onRetry={() => fetchTab("notes", true)} />
        {tabLoading && cache.notes === undefined ? (
          <TabSkeleton rows={3} />
        ) : (
          <>
            <section className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5">
              <div className="mb-4 flex items-center gap-2">
                <FileText className="h-5 w-5 text-[#056db3]" />
                <h2 className="font-bold text-gray-900">Admin Notes</h2>
              </div>
              <label className="sr-only" htmlFor="admin-user-note">
                Add an admin note
              </label>
              <textarea
                id="admin-user-note"
                rows={3}
                value={noteText}
                onChange={(event) => setNoteText(event.target.value)}
                placeholder="Write an internal note…"
                className="w-full rounded-lg border border-gray-200 p-3 text-sm outline-none focus:border-[#056db3]"
              />
              <div className="mt-3 flex justify-end">
                <button
                  onClick={addNote}
                  disabled={noteSaving || !noteText.trim()}
                  className="rounded-lg bg-[#056db3] px-4 py-2 text-sm font-semibold text-white hover:bg-[#045a94] disabled:opacity-50"
                >
                  {noteSaving ? "Adding…" : "Add note"}
                </button>
              </div>
              <div className="mt-5 space-y-3">
                {notes.length ? (
                  notes.map((note, index) => (
                    <article key={note.id || index} className="rounded-lg bg-gray-50 p-3">
                      <div className="flex flex-wrap justify-between gap-2">
                        <p className="text-sm font-semibold text-gray-800">
                          {note.author_name || note.author?.name || note.created_by_name || "Admin"}
                        </p>
                        <time className="text-xs text-gray-400">
                          {dateTimeText(note.created_at || note.createdAt)}
                        </time>
                      </div>
                      <p className="mt-2 whitespace-pre-wrap text-sm text-gray-600">
                        {note.note || note.content || note.text}
                      </p>
                    </article>
                  ))
                ) : (
                  <div className="py-4 text-center text-sm text-gray-500">
                    <FileText className="mx-auto mb-2 h-6 w-6 text-gray-300" />
                    No notes yet
                  </div>
                )}
              </div>
            </section>
            <section className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5">
              <div className="mb-4 flex items-center gap-2">
                <Clock className="h-5 w-5 text-[#056db3]" />
                <h2 className="font-bold text-gray-900">Audit log</h2>
              </div>
              {audit.length ? (
                <ol className="space-y-4">
                  {audit.map((entry, index) => (
                    <li key={entry.id || index} className="flex gap-3">
                      <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-[#056db3]" />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap justify-between gap-2">
                          <p className="text-sm font-semibold text-gray-800">
                            {entry.actor_name || entry.admin_name || entry.user_name || "Admin"} ·{" "}
                            {entry.action || entry.event || "Updated account"}
                          </p>
                          <time className="text-xs text-gray-400">
                            {dateTimeText(entry.created_at || entry.timestamp)}
                          </time>
                        </div>
                        {entry.metadata && (
                          <pre className="mt-1 whitespace-pre-wrap wrap-break-word text-xs text-gray-500">
                            {typeof entry.metadata === "string"
                              ? entry.metadata
                              : JSON.stringify(entry.metadata, null, 2)}
                          </pre>
                        )}
                      </div>
                    </li>
                  ))}
                </ol>
              ) : (
                <div className="py-6 text-center text-sm text-gray-500">
                  <Clock className="mx-auto mb-2 h-6 w-6 text-gray-300" />
                  No audit entries
                </div>
              )}
            </section>
          </>
        )}
      </div>
    );
  };

  const renderTab = () => {
    if (activeTab === "overview") return renderOverview();
    if (activeTab === "financial") return renderFinancial();
    if (activeTab === "bookings") return renderBookings();
    if (activeTab === "reviews") return renderReviews();
    if (activeTab === "subscriptions") return renderSubscriptions();
    return renderNotes();
  };

  if (profileLoading) {
    return (
      <PageShell>
        <div className="space-y-4 sm:space-y-6">
          <div className="h-36 animate-pulse rounded-xl bg-gray-200" />
          <div className="h-12 animate-pulse rounded-xl bg-gray-200" />
          <TabSkeleton rows={4} />
        </div>
      </PageShell>
    );
  }

  if (profileError === "not-found" || (!user && !profileError)) {
    return (
      <PageShell>
        <EmptyState
          icon={AlertCircle}
          title="User not found"
          description="This account may have been removed or the link is invalid."
        >
          <button
            onClick={() => navigate("/admin/users")}
            className="mt-4 rounded-lg bg-[#056db3] px-4 py-2 text-sm font-semibold text-white"
          >
            Back to Users
          </button>
        </EmptyState>
      </PageShell>
    );
  }

  if (profileError && !user) {
    return (
      <PageShell>
        <ErrorBanner message={profileError} onRetry={fetchProfile} />
      </PageShell>
    );
  }

  const roleBadgeClass =
    role === "provider"
      ? "bg-green-100 text-green-700"
      : role === "admin"
        ? "bg-purple-100 text-purple-700"
        : "bg-blue-100 text-[#056db3]";
  const statusValue = user?.is_suspended ? "Suspended" : user?.is_active === false ? "Inactive" : "Active";

  return (
    <PageShell>
      <div className="space-y-4 sm:space-y-6">
        {profileError && <ErrorBanner message={profileError} onRetry={fetchProfile} />}
        <section className="flex flex-col items-start gap-4 rounded-xl border border-gray-200 bg-white p-5 shadow-sm md:flex-row md:items-center">
          <Avatar name={displayName} photoUrl={profilePhoto} />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">{displayName}</h1>
              <span className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${roleBadgeClass}`}>
                {role}
              </span>
              {statusBadge(statusValue)}
            </div>
            <div className="mt-4 grid grid-cols-1 gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
              <InfoLine icon={Mail} value={user?.email} />
              <InfoLine icon={Phone} value={phone} />
              <InfoLine icon={MapPin} value={location} />
              <InfoLine icon={Calendar} value={dateText(createdAt)} />
              <InfoLine icon={Clock} value={dateTimeText(user?.last_login || user?.last_login_at)} />
            </div>
          </div>
          <div className="flex w-full flex-col gap-2 md:w-auto md:min-w-40">
            <button
              onClick={() => navigate("/admin/users")}
              className="flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Users
            </button>
            <button
              onClick={() =>
                setConfirm({
                  action: "suspend",
                  title: user?.is_suspended ? "Unsuspend user?" : "Suspend user?",
                  message: user?.is_suspended
                    ? `Restore access for ${displayName}?`
                    : `${displayName} will not be able to log in while suspended.`,
                  label: user?.is_suspended ? "Unsuspend" : "Suspend",
                  destructive: !user?.is_suspended,
                })
              }
              className="flex items-center justify-center gap-2 rounded-lg border border-orange-200 px-3 py-2 text-sm font-medium text-orange-700 hover:bg-orange-50"
            >
              <Ban className="h-4 w-4" />
              {user?.is_suspended ? "Unsuspend" : "Suspend"}
            </button>
            <button
              onClick={() =>
                setConfirm({
                  action: "delete",
                  title: "Delete user permanently?",
                  message: `Permanently delete ${displayName}? This cannot be undone.`,
                  label: "Delete user",
                  destructive: true,
                })
              }
              className="flex items-center justify-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
            >
              <Trash2 className="h-4 w-4" />
              Delete
            </button>
          </div>
        </section>

        <nav
          aria-label="User detail sections"
          className="flex gap-1 overflow-x-auto rounded-xl border border-gray-200 bg-white px-2 py-1 shadow-sm"
        >
          {TABS.map(([key, label]) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className={`whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium ${
                activeTab === key
                  ? "bg-blue-50 text-[#056db3]"
                  : "text-gray-500 hover:bg-gray-50"
              }`}
            >
              {label}
            </button>
          ))}
        </nav>

        {renderTab()}

        {confirm && (
          <ConfirmModal
            title={confirm.title}
            message={confirm.message}
            confirmLabel={confirm.label}
            destructive={confirm.destructive}
            loading={actionLoading}
            onCancel={() => !actionLoading && setConfirm(null)}
            onConfirm={() => handleUserAction(confirm.action)}
          />
        )}
      </div>
    </PageShell>
  );
}

function PageShell({ children }) {
  return (
    <div className="flex min-h-screen bg-[#f8fafc]">
      <Sidebar role="admin" />
      <div className="min-w-0 flex-1 ml-16 lg:ml-(--sidebar-w,18rem) transition-[margin] duration-300">
        <Navbar />
        <main className="mx-auto max-w-7xl space-y-4 px-3 pb-10 pt-20 sm:space-y-6 sm:px-6">{children}</main>
      </div>
    </div>
  );
}

function InfoLine({ icon: Icon, value }) {
  return (
    <div className="flex min-w-0 items-center gap-2 text-gray-500">
      <Icon className="h-4 w-4 shrink-0 text-gray-400" />
      <span className="min-w-0 wrap-break-word">{value || "—"}</span>
    </div>
  );
}

function MiniStat({ label, value }) {
  return (
    <div className="rounded-lg bg-gray-50 p-3">
      <p className="text-xs text-gray-500">{label}</p>
      <p className="mt-1 font-semibold text-gray-800">{value}</p>
    </div>
  );
}

export default AdminUserDetails;
