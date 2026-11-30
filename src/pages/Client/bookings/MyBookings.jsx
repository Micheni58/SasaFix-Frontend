// src/pages/Client/bookings/MyBookings.jsx

import { useState, useEffect } from "react";
import {
  Calendar,
  Clock3,
  EllipsisVertical,
  MapPin,
  XCircle,
  Loader2,
  RefreshCw,
  Inbox,
  CheckCircle,
  Clock,
  MessageCircle,
} from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import bookingService from "../../../api/bookingService";
import Sidebar from "../../../layout/Sidebar";
import Navbar from "../../../components/Navbar";
import { useToast } from "../../../components/ui/ToastProvider";
import ConfirmationModal from "../../../components/ui/ConfirmationModal";

const tabs = ["Upcoming", "In Progress", "Completed", "Rescheduled", "Cancelled", "Paid"];

const statusStyles = {
  "New Requests": "bg-amber-100 text-amber-800",
  "Pending": "bg-amber-100 text-amber-800",
  "Upcoming": "bg-amber-100 text-amber-800",
  "Accepted": "bg-sky-100 text-sky-800",
  "In Progress": "bg-indigo-100 text-indigo-800",
  "Completed": "bg-green-100 text-green-800",
  "Rescheduled": "bg-purple-100 text-purple-800",
  "Reschedule Requested": "bg-purple-100 text-purple-800",
  "Reschedule Proposed": "bg-purple-100 text-purple-800",
  "Reschedule Confirmed": "bg-purple-100 text-purple-800",
  "Paid": "bg-emerald-100 text-emerald-800",
  "Cancelled": "bg-red-100 text-red-800",
};

const emptyStateConfigs = {
  "Upcoming": {
    icon: Calendar,
    title: "No Upcoming Bookings",
    description: "You don't have any upcoming bookings. Find a trusted provider and book your first service.",
    color: "bg-purple-50",
    iconColor: "text-purple-500",
    actionLabel: "Find a service",
    actionTo: "/client/find-services",
  },
  "In Progress": {
    icon: Clock3,
    title: "No Bookings In Progress",
    description: "You don't have any bookings currently in progress.",
    color: "bg-amber-50",
    iconColor: "text-amber-500",
  },
  "Completed": {
    icon: CheckCircle,
    title: "No Completed Bookings",
    description: "You haven't completed any bookings yet.",
    color: "bg-green-50",
    iconColor: "text-green-500",
  },
  "Rescheduled": {
    icon: Clock,
    title: "No Rescheduled Bookings",
    description: "You don't have any rescheduled bookings. When a booking is rescheduled, it will appear here.",
    color: "bg-purple-50",
    iconColor: "text-purple-500",
  },
  "Cancelled": {
    icon: XCircle,
    title: "No Cancelled Bookings",
    description: "You don't have any cancelled bookings.",
    color: "bg-red-50",
    iconColor: "text-red-500",
  },
  "Paid": {
    icon: CheckCircle,
    title: "No Paid Bookings",
    description: "You don't have any paid bookings yet. Once you complete and pay for a service, it will appear here.",
    color: "bg-emerald-50",
    iconColor: "text-emerald-500",
  },
};

function formatBookingDate(date) {
  if (!date) return "N/A";
  return new Intl.DateTimeFormat("en-KE", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
}

function getProviderName(booking) {
  if (booking.providerName && booking.providerName !== "Provider" && !booking.providerName.includes("Provider #")) {
    return booking.providerName;
  }
  if (booking.worker && booking.worker !== "Provider" && !booking.worker.includes("Provider #")) {
    return booking.worker;
  }
  if (booking.raw?.provider_full_name) {
    return booking.raw.provider_full_name;
  }
  if (booking.raw?.provider_name) {
    return booking.raw.provider_name;
  }
  if (booking.raw?.service_provider?.name) {
    return booking.raw.service_provider.name;
  }
  if (booking.raw?.service_provider?.full_name) {
    return booking.raw.service_provider.full_name;
  }
  if (booking.raw?.service_provider?.user?.full_name) {
    return booking.raw.service_provider.user.full_name;
  }
  if (booking.serviceProviderId || booking.raw?.service_provider_id) {
    return `Provider #${booking.serviceProviderId || booking.raw?.service_provider_id}`;
  }
  return "Provider";
}

function getProviderPhoto(booking) {
  // Check every possible location the URL might be nested
  return (
    booking.providerPhotoUrl ||
    booking.raw?.provider_photo_url ||
    booking.raw?.service_provider?.profile_photo_url ||
    booking.raw?.service_provider?.user?.profile_photo_url ||
    null
  );
}

function getProviderInitials(booking) {
  const fullName = getProviderName(booking);
  return getInitials(fullName);
}

function SkeletonRow() {
  return (
    <tr className="border-b border-gray-100 align-middle">
      <td className="px-6 py-5">
        <div className="space-y-2">
          <div className="h-5 w-32 animate-pulse rounded bg-gray-200"></div>
          <div className="h-4 w-48 animate-pulse rounded bg-gray-100"></div>
        </div>
      </td>
      <td className="px-4 py-5">
        <div className="flex items-center gap-3">
          <div className="h-11 w-11 animate-pulse rounded-full bg-gray-200"></div>
          <div className="h-5 w-28 animate-pulse rounded bg-gray-200"></div>
        </div>
      </td>
      <td className="px-4 py-5">
        <div className="space-y-2">
          <div className="h-4 w-24 animate-pulse rounded bg-gray-200"></div>
          <div className="h-4 w-20 animate-pulse rounded bg-gray-200"></div>
        </div>
      </td>
      <td className="px-4 py-5">
        <div className="h-4 w-32 animate-pulse rounded bg-gray-200"></div>
      </td>
      <td className="px-4 py-5">
        <div className="h-8 w-24 animate-pulse rounded-full bg-gray-200"></div>
      </td>
      <td className="px-4 py-5">
        <div className="space-y-2">
          <div className="h-5 w-20 animate-pulse rounded bg-gray-200"></div>
          <div className="h-3 w-24 animate-pulse rounded bg-gray-100"></div>
        </div>
      </td>
      <td className="px-4 py-5">
        <div className="flex items-center gap-4">
          <div className="h-10 w-20 animate-pulse rounded-xl bg-gray-200"></div>
          <div className="h-8 w-8 animate-pulse rounded-md bg-gray-200"></div>
        </div>
      </td>
    </tr>
  );
}

function SkeletonLoader() {
  return (
    <>
      <div className="divide-y divide-gray-100 sm:hidden">
        {[...Array(3)].map((_, index) => (
          <div key={index} className="space-y-3 p-4">
            <div className="flex items-center gap-3">
              <div className="h-11 w-11 animate-pulse rounded-full bg-gray-200" />
              <div className="min-w-0 flex-1 space-y-2">
                <div className="h-4 w-2/3 animate-pulse rounded bg-gray-200" />
                <div className="h-3 w-1/2 animate-pulse rounded bg-gray-100" />
              </div>
            </div>
            <div className="h-12 animate-pulse rounded-lg bg-gray-100" />
            <div className="h-9 animate-pulse rounded-lg bg-gray-200" />
          </div>
        ))}
      </div>
      <div className="hidden overflow-x-auto sm:block">
      <table className="w-full table-auto min-w-200">
        <thead className="border-b border-gray-200 bg-gray-50">
          <tr>
            <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wide text-gray-600">Service</th>
            <th className="px-4 py-4 text-left text-xs font-semibold uppercase tracking-wide text-gray-600">Worker</th>
            <th className="px-4 py-4 text-left text-xs font-semibold uppercase tracking-wide text-gray-600">Date &amp; Time</th>
            <th className="px-4 py-4 text-left text-xs font-semibold uppercase tracking-wide text-gray-600">Location</th>
            <th className="px-4 py-4 text-left text-xs font-semibold uppercase tracking-wide text-gray-600">Status</th>
            <th className="px-4 py-4 text-left text-xs font-semibold uppercase tracking-wide text-gray-600">Amount</th>
            <th className="px-4 py-4 text-left text-xs font-semibold uppercase tracking-wide text-gray-600">Actions</th>
          </tr>
        </thead>
        <tbody>
          {[...Array(5)].map((_, index) => (
            <SkeletonRow key={index} />
          ))}
        </tbody>
      </table>
      </div>
    </>
  );
}

function EmptyState({ icon: Icon, title, description, color, iconColor, actionLabel, actionTo }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div className={`rounded-full ${color} p-6 mb-6`}>
        <Icon className={`h-16 w-16 ${iconColor}`} />
      </div>
      <h3 className="text-2xl font-bold text-gray-800 mb-3">{title}</h3>
      <p className="text-gray-500 max-w-md">{description}</p>
      {actionLabel && actionTo && (
        <Link
          to={actionTo}
          className="mt-5 rounded-lg bg-[#056db3] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#045a94]"
        >
          {actionLabel}
        </Link>
      )}
    </div>
  );
}

function getRescheduleInitiator(booking) {
  const rawInitiator = (
    booking?.rescheduleInitiatedBy ||
    booking?.raw?.reschedule_initiated_by ||
    booking?.initiated_by ||
    booking?.raw?.initiated_by ||
    ""
  ).toString().trim().toLowerCase();
  return rawInitiator;
}

function getBookingRoute(booking) {
  const rawStatus = (booking?.raw?.status ?? booking?.status ?? "pending")
    .toString()
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "_")
    .replace(/-/g, "_");

  const initiator = getRescheduleInitiator(booking);
  const isProviderInitiated = ["provider", "service_provider", "service-provider"].includes(initiator);
  const isClientInitiated = ["client", "customer"].includes(initiator);

  const isRescheduleState = [
    "reschedule_requested",
    "reschedule_proposed",
    "reschedule_confirmed",
    "rescheduled"
  ].includes(rawStatus);

  if (isRescheduleState) {
    if (isClientInitiated) {
      return `/client/my-bookings/reschedule-requested/${booking.id}`;
    }
    if (isProviderInitiated) {
      return `/client/my-bookings/reschedule-proposed/${booking.id}`;
    }
    if (rawStatus === "reschedule_proposed" || rawStatus === "reschedule_confirmed") {
      return `/client/my-bookings/reschedule-proposed/${booking.id}`;
    }
    return `/client/my-bookings/reschedule-requested/${booking.id}`;
  }

  const routeMap = {
    "upcoming": `/client/my-bookings/upcoming/${booking.id}`,
    "pending": `/client/my-bookings/upcoming/${booking.id}`,
    "accepted": `/client/my-bookings/upcoming/${booking.id}`,
    "new requests": `/client/my-bookings/upcoming/${booking.id}`,
    "in_progress": `/client/my-bookings/in-progress/${booking.id}`,
    "completed": `/client/my-bookings/completed/${booking.id}`,
    "paid": `/client/my-bookings/paid/${booking.id}`,
    "cancelled": `/client/my-bookings/cancelled/${booking.id}`,
  };

  return routeMap[rawStatus] || `/client/my-bookings/${booking.id}`;
}

function getDisplayStatus(booking) {
  const status = booking.status || "Pending";
  if (status === "Reschedule Requested" ||
      status === "Reschedule Proposed" ||
      status === "Reschedule Confirmed") {
    return "Rescheduled";
  }
  return status;
}

function getStatusSubtext(booking) {
  const status = booking.status || "Pending";
  const initiator = getRescheduleInitiator(booking);

  if (status === "Reschedule Requested") {
    return initiator === "client"
      ? " Waiting for provider response"
      : " Provider requested reschedule";
  }
  if (status === "Reschedule Proposed") {
    return initiator === "provider" || initiator === "service_provider"
      ? " Please respond to the new time"
      : "Provider proposed new time";
  }
  if (status === "Reschedule Confirmed") {
    return " Reschedule confirmed";
  }
  return null;
}

function getMobileStatusMessage(booking, needsClientResponse) {
  if (needsClientResponse) return "The provider proposed a new time. Review and respond to the proposal.";

  switch (booking.status) {
    case "Pending":
    case "Upcoming":
    case "Accepted":
    case "New Requests":
      return booking.status === "Pending" || booking.status === "New Requests"
        ? "Waiting for the provider to respond to your request."
        : "Your service is scheduled with the provider.";
    case "In Progress":
      return "The provider is currently working on your service.";
    case "Completed":
      return "The work is complete. Payment is due for this booking.";
    case "Paid":
      return "Payment is complete. View your booking receipt and details.";
    case "Cancelled":
      return "This booking has been cancelled.";
    case "Reschedule Requested":
      return "Your request to change the booking time is waiting for the provider.";
    case "Reschedule Proposed":
      return "The provider proposed a new time for your booking.";
    case "Reschedule Confirmed":
    case "Rescheduled":
      return "The booking time has been updated.";
    default:
      return "View the booking for its latest details and status.";
  }
}

function MyBookings() {
  const [activeTab, setActiveTab] = useState("Upcoming");
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [openMenuId, setOpenMenuId] = useState(null);
  const [bookingToCancel, setBookingToCancel] = useState(null);
  const location = useLocation();
  const navigate = useNavigate();
  const toast = useToast();

  const fetchBookings = async (showRefresh = false) => {
    if (showRefresh) setRefreshing(true);
    else setLoading(true);

    const userData = JSON.parse(localStorage.getItem("user") || "{}");
    const clientId = userData.id || localStorage.getItem("userId");

    if (!clientId) {
      setLoading(false);
      return;
    }

    try {
      const data = await bookingService.listClientBookings(Number(clientId));
      setBookings(data || []);
    } catch (err) {
      console.info("No bookings available");
      setBookings([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const requestCancelBooking = (booking) => {
    if (booking.status === "In Progress") {
      toast.warning("Cancellation unavailable", "In-progress bookings cannot be cancelled right now.");
      setOpenMenuId(null);
      return;
    }
    setBookingToCancel(booking);
    setOpenMenuId(null);
  };

  const handleCancelBooking = async () => {
    if (!bookingToCancel) return;
    setActionLoading(true);
    try {
      await bookingService.cancelBooking(bookingToCancel.id);
      await fetchBookings();
      toast.success("Booking cancelled");
    } catch (error) {
      console.error(error);
      toast.error("Failed to cancel booking");
    } finally {
      setActionLoading(false);
      setBookingToCancel(null);
      setOpenMenuId(null);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  useEffect(() => {
    if (location.state?.rescheduleUpdated) {
      fetchBookings();
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location.state]);

  const filteredBookings = bookings.filter((booking) => {
    const status = booking.status || "Pending";
    if (activeTab === "Upcoming") {
      return status === "Upcoming" || status === "Pending" || status === "Accepted" || status === "New Requests";
    }
    if (activeTab === "Rescheduled") {
      return status === "Rescheduled" || status === "Reschedule Requested" || status === "Reschedule Proposed" || status === "Reschedule Confirmed";
    }
    return status === activeTab;
  });

  const tabCounts = {
    Upcoming: bookings.filter((booking) => {
      const status = booking.status || "Pending";
      return status === "Upcoming" || status === "Pending" || status === "Accepted" || status === "New Requests";
    }).length,
    "In Progress": bookings.filter((booking) => booking.status === "In Progress").length,
    "Completed": bookings.filter((booking) => booking.status === "Completed").length,
    "Rescheduled": bookings.filter((booking) => {
      const status = booking.status || "Pending";
      return status === "Rescheduled" || status === "Reschedule Requested" || status === "Reschedule Proposed" || status === "Reschedule Confirmed";
    }).length,
    "Cancelled": bookings.filter((booking) => booking.status === "Cancelled").length,
    "Paid": bookings.filter((booking) => booking.status === "Paid").length,
  };

  const pendingClientActions = bookings.filter((b) => {
    const status = b.status || "Pending";
    const initiator = getRescheduleInitiator(b);
    return status === "Reschedule Proposed" && ["provider", "service_provider", "service-provider"].includes(initiator);
  }).length;

  const getEmptyState = (tab) => emptyStateConfigs[tab] || emptyStateConfigs["Upcoming"];

  return (
    <div className="flex min-h-screen w-full overflow-x-hidden bg-[#f8fafc]">
      <Sidebar role="client" />
      <div className="min-w-0 flex-1 ml-16 lg:ml-(--sidebar-w,18rem) transition-[margin] duration-300">
        <Navbar />
        <main className="min-w-0 pt-20 px-3 pb-6 sm:px-6">
          <div className="mx-auto w-full min-w-0 max-w-7xl">
            <section className="mb-6 flex items-center justify-between flex-wrap gap-4">
              <div>
                <h1 className="text-2xl font-semibold text-gray-800 sm:text-3xl">My Bookings</h1>
                <p className="mt-1 text-sm text-gray-600">View and manage all your service bookings</p>
              </div>
              <button
                onClick={() => fetchBookings(true)}
                disabled={refreshing}
                className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors disabled:opacity-50"
              >
                <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} />
                Refresh
              </button>
            </section>

            <section className="mb-6 overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
              <div className="flex min-w-max">
                {tabs.map((tab) => {
                  const count = tabCounts[tab] || 0;
                  const isRescheduledTab = tab === "Rescheduled";
                  const needsAction = isRescheduledTab && pendingClientActions > 0;

                  return (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setActiveTab(tab)}
                      className={`flex items-center gap-2 border-b-[3px] px-6 py-3.5 text-base font-semibold transition-colors whitespace-nowrap ${
                        activeTab === tab
                          ? "border-[#056db3] bg-blue-50 text-[#056db3]"
                          : "border-transparent text-gray-600 hover:bg-gray-50"
                      }`}
                    >
                      <span>{tab}</span>
                      <span
                        className={`inline-flex h-6 min-w-6 items-center justify-center rounded-full px-1.5 text-xs font-semibold ${
                          activeTab === tab
                            ? "bg-[#056db3] text-white"
                            : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {count}
                      </span>
                      {needsAction && (
                        <span className="ml-1 text-xs text-purple-600 font-medium">
                          ({pendingClientActions} need action)
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
              {loading ? (
                <SkeletonLoader />
              ) : filteredBookings.length === 0 ? (
                <EmptyState
                  icon={getEmptyState(activeTab).icon}
                  title={getEmptyState(activeTab).title}
                  description={getEmptyState(activeTab).description}
                  color={getEmptyState(activeTab).color}
                  iconColor={getEmptyState(activeTab).iconColor}
                  actionLabel={getEmptyState(activeTab).actionLabel}
                  actionTo={getEmptyState(activeTab).actionTo}
                />
              ) : (
                <>
                <div className="hidden overflow-x-auto sm:block">
                  <table className="w-full table-auto">
                    <thead className="border-b border-gray-200 bg-gray-50">
                      <tr>
                        <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wide text-gray-600">Service</th>
                        <th className="px-4 py-4 text-left text-xs font-semibold uppercase tracking-wide text-gray-600">Worker</th>
                        <th className="px-4 py-4 text-left text-xs font-semibold uppercase tracking-wide text-gray-600">Date &amp; Time</th>
                        <th className="px-4 py-4 text-left text-xs font-semibold uppercase tracking-wide text-gray-600">Location</th>
                        <th className="px-4 py-4 text-left text-xs font-semibold uppercase tracking-wide text-gray-600">Status</th>
                        <th className="px-4 py-4 text-left text-xs font-semibold uppercase tracking-wide text-gray-600">Amount</th>
                        <th className="px-4 py-4 text-left text-xs font-semibold uppercase tracking-wide text-gray-600">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredBookings.map((booking) => {
                        const providerName = getProviderName(booking);
                        const providerInitials = getProviderInitials(booking);
                        const providerPhoto = getProviderPhoto(booking);
                        const bookingRoute = getBookingRoute(booking);
                        const displayStatus = getDisplayStatus(booking);
                        const statusSubtext = getStatusSubtext(booking);
                        const isRescheduleState = ["Reschedule Requested", "Reschedule Proposed", "Reschedule Confirmed"].includes(booking.status);

                        const initiator = getRescheduleInitiator(booking);
                        const needsClientResponse = booking.status === "Reschedule Proposed" &&
                                                     ["provider", "service_provider", "service-provider"].includes(initiator);

                        return (
                          <tr key={booking.id} className="border-b border-gray-100 align-middle hover:bg-gray-50 transition-colors">
                            <td className="px-6 py-5">
                              <div className="max-w-50">
                                <p className="text-base font-semibold text-gray-800 truncate">{booking.service}</p>
                                <p className="mt-1 text-sm leading-6 text-gray-500 truncate">{booking.details}</p>
                              </div>
                            </td>
                            <td className="px-4 py-5">
                              <div className="flex items-center gap-3">
                                {/* Avatar: photo if available, initials otherwise */}
                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#056db3] text-sm font-semibold text-white shadow-sm ring-2 ring-[#056db3]/15 overflow-hidden">
                                  {providerPhoto ? (
                                    <img
                                      src={providerPhoto}
                                      alt={providerName}
                                      className="h-full w-full object-cover"
                                    />
                                  ) : (
                                    providerInitials
                                  )}
                                </div>
                                <div className="max-w-30 text-sm font-semibold leading-6 text-gray-800 truncate">
                                  {providerName}
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-5">
                              <div className="space-y-2 text-gray-600">
                                <div className="flex items-center gap-2">
                                  <Calendar className="h-3.5 w-3.5 text-gray-500 shrink-0" />
                                  <span className="text-sm whitespace-nowrap">{formatBookingDate(booking.date)}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <Clock3 className="h-3.5 w-3.5 text-gray-500 shrink-0" />
                                  <span className="text-sm whitespace-nowrap">{booking.time}</span>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-5">
                              <div className="flex items-center gap-2 text-gray-600">
                                <MapPin className="h-3.5 w-3.5 text-gray-500 shrink-0" />
                                <span className="max-w-32.5 text-sm leading-6 truncate">{booking.location}</span>
                              </div>
                            </td>
                            <td className="px-4 py-5 whitespace-nowrap">
                              <div className="flex flex-col items-start gap-0.5">
                                <span className={`inline-flex rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyles[displayStatus] || "bg-gray-100 text-gray-700"}`}>
                                  {displayStatus}
                                </span>
                                {statusSubtext && (
                                  <span className={`text-xs font-medium ${needsClientResponse ? "text-purple-600" : "text-gray-500"}`}>
                                    {statusSubtext}
                                  </span>
                                )}
                                {isRescheduleState && booking.raw?.proposed_scheduled_date && (
                                  <span className="text-xs text-gray-400 mt-0.5">
                                    Proposed: {formatBookingDate(booking.raw.proposed_scheduled_date)}
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className="px-4 py-5">
                              <div>
                                <div className="text-sm font-bold text-gray-800 whitespace-nowrap">{booking.amount || 'KES 0'}</div>
                                <div className="text-xs text-gray-500 mt-1">{(() => {
                                    const amt = booking.amountRaw || booking.raw?.amount || 0;
                                    const isPremium = !!(booking.raw?.service_provider?.premium || booking.raw?.service_provider?.is_premium);
                                    const fee = amt ? Math.round(amt * (isPremium ? 0.05 : 0.1)) : 0;
                                    return `Platform fee: KES ${fee.toLocaleString()}`;
                                  })()}</div>
                              </div>
                            </td>
                            <td className="px-4 py-5 relative">
                              <div className="flex items-center gap-4 whitespace-nowrap">
                                <Link
                                  to={bookingRoute}
                                  className={`rounded-xl border-2 px-4 py-2 text-sm font-semibold transition-colors ${
                                    needsClientResponse
                                      ? "border-purple-800 text-purple-800 hover:bg-purple-50"
                                      : "border-[#056db3] text-[#056db3] hover:bg-blue-50"
                                  }`}
                                >
                                  {needsClientResponse ? "Respond" : "View"}
                                </Link>
                                <button
                                  onClick={() => setOpenMenuId(openMenuId === booking.id ? null : booking.id)}
                                  className="p-2 rounded-md hover:bg-gray-100"
                                  aria-label="More actions"
                                >
                                  <EllipsisVertical className="h-4 w-4 text-gray-600" />
                                </button>
                              </div>
                              {openMenuId === booking.id && (
                                <div className="absolute right-0 top-full z-40 mt-2 w-44 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-lg">
                                  <Link
                                    to={`/client/messages?provider=${booking.serviceProviderId || booking.raw?.service_provider_id || ''}`}
                                    className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
                                    onClick={() => setOpenMenuId(null)}
                                  >
                                    <span className="h-4 w-4 text-gray-600">💬</span>
                                    Message
                                  </Link>
                                  {booking.status !== "Completed" &&
                                   booking.status !== "Paid" &&
                                   booking.status !== "Rescheduled" &&
                                   booking.status !== "Reschedule Requested" &&
                                   booking.status !== "Reschedule Proposed" &&
                                   booking.status !== "Reschedule Confirmed" &&
                                   booking.status !== "Cancelled" && (
                                    <button
                                      onClick={() => requestCancelBooking(booking)}
                                      className="w-full text-left px-3 py-2 text-sm text-red-600 hover:bg-gray-50"
                                    >
                                      Cancel
                                    </button>
                                  )}
                                </div>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                <div className="divide-y divide-gray-100 sm:hidden">
                  {filteredBookings.map((booking) => {
                    const providerName = getProviderName(booking);
                    const providerPhoto = getProviderPhoto(booking);
                    const bookingRoute = getBookingRoute(booking);
                    const displayStatus = getDisplayStatus(booking);
                    const statusSubtext = getStatusSubtext(booking);
                    const isRescheduleState = [
                      "Reschedule Requested",
                      "Reschedule Proposed",
                      "Reschedule Confirmed",
                    ].includes(booking.status);
                    const isProviderInitiated = ["provider", "service_provider", "service-provider"]
                      .includes(getRescheduleInitiator(booking));
                    const needsClientResponse = booking.status === "Reschedule Proposed" && isProviderInitiated;
                    const canCancel = ![
                      "Completed",
                      "Paid",
                      "Rescheduled",
                      "Reschedule Requested",
                      "Reschedule Proposed",
                      "Reschedule Confirmed",
                      "Cancelled",
                    ].includes(booking.status);
                    const amount = booking.amount || "KES 0";
                    const rawAmount = Number(booking.amountRaw || booking.raw?.amount || 0);
                    const isPremium = !!(
                      booking.raw?.service_provider?.premium ||
                      booking.raw?.service_provider?.is_premium
                    );
                    const platformFee = rawAmount
                      ? Math.round(rawAmount * (isPremium ? 0.05 : 0.1))
                      : 0;
                    const actionLabel = needsClientResponse
                      ? "Respond"
                      : booking.status === "Completed"
                        ? "Pay now"
                        : booking.status === "Paid"
                          ? "View receipt"
                          : "View booking";

                    return (
                      <article key={`mobile-${booking.id}`} className="relative space-y-3 p-4">
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#056db3] text-sm font-semibold text-white shadow-sm ring-2 ring-[#056db3]/15">
                            {providerPhoto ? (
                              <img src={providerPhoto} alt={providerName} className="h-full w-full object-cover" />
                            ) : (
                              getProviderInitials(booking)
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="wrap-break-word font-semibold text-gray-800">
                              {booking.service || "Service unavailable"}
                            </p>
                            <p className="wrap-break-word text-sm text-gray-500">{providerName}</p>
                          </div>
                          <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyles[displayStatus] || "bg-gray-100 text-gray-700"}`}>
                            {displayStatus}
                          </span>
                        </div>

                        {booking.details && (
                          <p className="wrap-break-word text-sm leading-relaxed text-gray-600">
                            {booking.details}
                          </p>
                        )}

                        <div className="grid grid-cols-2 gap-x-3 gap-y-2 text-sm">
                          <span className="text-gray-500">Date &amp; time</span>
                          <span className="wrap-break-word text-right text-gray-700">
                            {formatBookingDate(booking.date)}{booking.time ? ` · ${booking.time}` : ""}
                          </span>
                          <span className="text-gray-500">Location</span>
                          <span className="wrap-break-word text-right text-gray-700">
                            {booking.location || "Not specified"}
                          </span>
                          <span className="text-gray-500">Amount</span>
                          <span className="wrap-break-word text-right font-semibold text-gray-800">
                            {amount}
                          </span>
                          <span className="text-gray-500">Platform fee</span>
                          <span className="text-right text-gray-600">KES {platformFee.toLocaleString()}</span>
                          {isRescheduleState && booking.raw?.proposed_scheduled_date && (
                            <>
                              <span className="text-gray-500">Proposed date</span>
                              <span className="text-right text-gray-700">
                                {formatBookingDate(booking.raw.proposed_scheduled_date)}
                              </span>
                            </>
                          )}
                        </div>

                        <div className={`rounded-lg p-3 text-sm ${
                          needsClientResponse || booking.status === "Completed"
                            ? "bg-blue-50 text-blue-800"
                            : "bg-gray-50 text-gray-600"
                        }`}>
                          <p className="font-medium">{getMobileStatusMessage(booking, needsClientResponse)}</p>
                          {statusSubtext && <p className="mt-1 text-xs opacity-80">{statusSubtext.trim()}</p>}
                        </div>

                        <div className="flex items-center gap-2 pt-1">
                          <Link
                            to={bookingRoute}
                            className="flex-1 rounded-lg bg-[#056db3] px-4 py-2.5 text-center text-sm font-semibold text-white transition-colors hover:bg-[#045a94]"
                          >
                            {actionLabel}
                          </Link>
                          <button
                            type="button"
                            onClick={() => setOpenMenuId(openMenuId === booking.id ? null : booking.id)}
                            className="rounded-lg border border-gray-200 p-2.5 text-gray-600 hover:bg-gray-50"
                            aria-label="More booking actions"
                            aria-expanded={openMenuId === booking.id}
                          >
                            <EllipsisVertical className="h-5 w-5" />
                          </button>
                        </div>

                        {openMenuId === booking.id && (
                          <div className="absolute right-4 bottom-14 z-20 w-48 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-lg">
                            <Link
                              to={`/client/messages?provider=${booking.serviceProviderId || booking.raw?.service_provider_id || ""}`}
                              className="flex items-center gap-2 px-3 py-2.5 text-sm text-gray-700 hover:bg-gray-50"
                              onClick={() => setOpenMenuId(null)}
                            >
                              <MessageCircle className="h-4 w-4" />
                              Message provider
                            </Link>
                            {canCancel && (
                              <button
                                type="button"
                                onClick={() => requestCancelBooking(booking)}
                                className="w-full px-3 py-2.5 text-left text-sm text-red-600 hover:bg-gray-50"
                              >
                                Cancel booking
                              </button>
                            )}
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
                </>
              )}
            </section>
          </div>
        </main>
      </div>
      <ConfirmationModal
        isOpen={Boolean(bookingToCancel)}
        onClose={() => setBookingToCancel(null)}
        onConfirm={handleCancelBooking}
        title="Cancel this booking?"
        message="Are you sure you want to cancel this booking? The provider will be notified."
        confirmLabel="Cancel booking"
        isDestructive
        isLoading={actionLoading}
      />
    </div>
  );
}

function getInitials(name) {
  if (!name) return "--";
  if (name.length <= 2 && name === name.toUpperCase()) {
    return name;
  }
  const normalized = name.toString().trim().replace(/\s+/g, " ");
  const parts = normalized.split(" ").filter(Boolean);
  if (parts.length === 0) return "--";
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default MyBookings;