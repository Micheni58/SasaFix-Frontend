import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  SlidersHorizontal,
  Eye,
  Ban,
  Trash2,
  Users as UsersIcon,
  UserCheck,
  UserX,
  MapPin,
  CalendarDays,
  X,
  Check,
} from "lucide-react";
import Sidebar from "../../layout/Sidebar";
import Navbar from "../../components/Navbar";
import { useToast } from "../../components/ui/ToastProvider";
import adminUserService from "../../api/adminUserService";
import bookingService from "../../api/bookingService";

const API = import.meta.env.VITE_API_URL || "/api";
const authHeaders = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${localStorage.getItem("access_token")}`,
});

const BRAND = "#056db3";
const formatDateWords = (value) => {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-KE", { day: "numeric", month: "short", year: "numeric" });
};

const Avatar = ({ name, photoUrl }) => {
  const initials =
    name
      ?.split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) || "?";
  const colors = ["#7c3aed", "#0891b2", "#059669", "#d97706", "#dc2626", "#db2777", "#4f46e5"];
  const color = colors[name?.charCodeAt(0) % colors.length] || BRAND;
  return (
    <div
      className="w-9 h-9 rounded-full flex items-center justify-center overflow-hidden text-white text-sm font-bold shrink-0"
      style={{ backgroundColor: color }}
    >
      {photoUrl ? <img src={photoUrl} alt={name || "User"} className="h-full w-full object-cover" /> : initials}
    </div>
  );
};

const ConfirmModal = ({ msg, type, onConfirm, onCancel }) => (
  <div className="fixed inset-0 z-100 flex items-center justify-center overflow-y-auto bg-slate-950/55 p-4 backdrop-blur-sm">
    <div role="alertdialog" aria-modal="true" className="w-full max-w-sm rounded-2xl border border-gray-200 bg-white p-6 shadow-2xl">
      <div className={`mb-4 flex h-12 w-12 items-center justify-center rounded-2xl ${type === "delete" ? "bg-red-50 text-red-600" : "bg-amber-50 text-amber-600"}`}>
        {type === "delete" ? <Trash2 className="h-5 w-5" /> : <Ban className="h-5 w-5" />}
      </div>
      <h2 className="text-lg font-bold text-gray-900">{type === "delete" ? "Delete user?" : "Update user access?"}</h2>
      <p className="mb-6 mt-2 text-sm leading-6 text-gray-500">{msg}</p>
      <div className="flex gap-3">
        <button
          onClick={onCancel}
          className="flex-1 rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-600 transition hover:bg-gray-50"
        >
          Cancel
        </button>
        <button
          onClick={onConfirm}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
        >
          <Check className="h-4 w-4" />
          Confirm
        </button>
      </div>
    </div>
  </div>
);

function Users() {
  const navigate = useNavigate();
  const toast = useToast();
  const [users, setUsers] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selected, setSelected] = useState(new Set());
  const [confirm, setConfirm] = useState(null);
  useEffect(() => {
    if (!confirm) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previousOverflow; };
  }, [confirm]);
  const showToast = (msg, ok = true) => {
    if (ok) toast.success(msg);
    else toast.error("Action failed", msg);
  };

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await fetch(`${API}/users/`, { headers: authHeaders() });
        if (!response.ok) throw new Error("Failed to fetch users");
        const payload = await response.json();
        const data = payload?.data ?? payload;
        const userList = Array.isArray(data) ? data : data.users || data.items || data.results || [];
        setUsers(userList);
        setFiltered(userList);

        const providersMissingCount = userList.filter((user) => {
          const role = String(user.role || "").toLowerCase();
          const count = user.total_bookings ?? user.booking_count ?? user.bookings_count ?? user.totalBookings;
          return (role === "provider" || role === "service_provider") && (!Number.isFinite(Number(count)) || Number(count) === 0);
        });
        for (let start = 0; start < providersMissingCount.length; start += 5) {
          const batch = providersMissingCount.slice(start, start + 5);
          const results = await Promise.allSettled(batch.map(async (user) => {
            const aggregate = await adminUserService.getUserBookings(user.id, "provider");
            if (aggregate.bookings.length) return aggregate.bookings.length;
            const providerId = user.provider_id || user.details?.provider_id;
            if (!providerId) return 0;
            const bookings = await bookingService.listProviderBookings(providerId);
            return Array.isArray(bookings) ? bookings.length : 0;
          }));
          setUsers((current) => current.map((user) => {
            const index = batch.findIndex((candidate) => candidate.id === user.id);
            if (index < 0 || results[index].status !== "fulfilled") return user;
            return { ...user, total_bookings: results[index].value };
          }));
        }
      } catch (error) {
        console.error("Error fetching users:", error);
        showToast("Failed to load users.", false);
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    let result = [...users];
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (u) =>
          `${u.first_name} ${u.last_name}`.toLowerCase().includes(q) ||
          u.email?.toLowerCase().includes(q) ||
          u.phone_number?.includes(q),
      );
    }
    if (statusFilter === "active") result = result.filter((u) => u.is_active && !u.is_suspended);
    if (statusFilter === "suspended") result = result.filter((u) => u.is_suspended);
    if (statusFilter === "inactive") result = result.filter((u) => !u.is_active);
    setFiltered(result);
  }, [search, statusFilter, users]);

  const toggleSelect = (id) =>
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  const toggleAll = () => {
    setSelected(selected.size === filtered.length ? new Set() : new Set(filtered.map((u) => u.id)));
  };

  const suspendUser = async (userId) => {
    try {
      const res = await fetch(`${API}/users/${userId}/suspend`, { method: "PATCH", headers: authHeaders() });
      if (!res.ok) throw new Error();
      setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, is_suspended: !u.is_suspended } : u)));
      showToast("User status updated.");
    } catch (error) {
      console.error("Error suspending user:", error);
      showToast("Action failed.", false);
    }
    setConfirm(null);
  };

  const deleteUser = async (userId) => {
    try {
      const res = await fetch(`${API}/users/${userId}`, { method: "DELETE", headers: authHeaders() });
      if (!res.ok) throw new Error();
      setUsers((prev) => prev.filter((u) => u.id !== userId));
      showToast("User deleted.");
    } catch (error) {
      console.error("Error deleting user:", error);
      showToast("Delete failed.", false);
    }
    setConfirm(null);
  };

  const statusBadge = (user) => {
    if (user.is_suspended)
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700 ring-1 ring-inset ring-red-200">
          <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
          Suspended
        </span>
      );
    if (user.is_active)
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-2.5 py-1 text-xs font-semibold text-green-700 ring-1 ring-inset ring-green-200">
          <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
          Active
        </span>
      );
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-2.5 py-1 text-xs font-semibold text-gray-600 ring-1 ring-inset ring-gray-200">
        <span className="h-1.5 w-1.5 rounded-full bg-gray-400" />
        Inactive
      </span>
    );
  };

  const activeCount = users.filter((user) => user.is_active && !user.is_suspended).length;
  const suspendedCount = users.filter((user) => user.is_suspended).length;
  const inactiveCount = users.filter((user) => !user.is_active && !user.is_suspended).length;

  const actionButtons = (user, compact = false) => (
    <div className={`flex items-center ${compact ? "gap-1" : "gap-2"}`}>
      <button
        onClick={() => navigate(`/admin/users/${user.id}`)}
        className="inline-flex h-9 items-center gap-2 rounded-lg border border-gray-200 bg-white px-2.5 text-xs font-semibold text-gray-600 transition hover:border-[#056db3] hover:bg-blue-50 hover:text-[#056db3]"
        title={`View ${user.first_name || "user"} details`}
        aria-label={`View ${user.first_name || "user"} details`}
      >
        <Eye className="h-4 w-4" />
        {!compact && <span>View</span>}
      </button>
      <button
        onClick={() =>
          setConfirm({
            type: "suspend",
            msg: user.is_suspended
              ? `Unsuspend ${user.first_name}?`
              : `Suspend ${user.first_name}? They won't be able to log in.`,
            action: () => suspendUser(user.id),
          })
        }
        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-orange-200 bg-white text-orange-600 transition hover:bg-orange-50"
        title={user.is_suspended ? "Unsuspend user" : "Suspend user"}
        aria-label={user.is_suspended ? "Unsuspend user" : "Suspend user"}
      >
        {user.is_suspended ? <UserCheck className="h-4 w-4" /> : <Ban className="h-4 w-4" />}
      </button>
      <button
        onClick={() =>
          setConfirm({
            type: "delete",
            msg: `Permanently delete ${user.first_name} ${user.last_name}? This cannot be undone.`,
            action: () => deleteUser(user.id),
          })
        }
        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-red-200 bg-white text-red-600 transition hover:bg-red-50"
        title="Delete user"
        aria-label="Delete user"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );

  const userRoleBadge = (role) => {
    const normalized = String(role || "client").toLowerCase();
    const label = normalized === "service_provider" ? "Provider" : normalized;
    const classes = normalized.includes("provider")
      ? "bg-purple-50 text-purple-700 ring-purple-200"
      : normalized === "admin"
        ? "bg-amber-50 text-amber-700 ring-amber-200"
        : "bg-blue-50 text-[#056db3] ring-blue-200";
    return (
      <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold capitalize ring-1 ring-inset ${classes}`}>
        {label}
      </span>
    );
  };

  return (
    <div className="admin-layout-shell flex min-h-screen bg-[#f8fafc]">
      <Sidebar role="admin" />
      <div className="min-w-0 flex-1 ml-16 lg:ml-(--sidebar-w,18rem) transition-[margin] duration-300">
        <Navbar />
        <main className="w-full space-y-5 px-3 pb-8 pt-20 sm:space-y-6 sm:px-6">
          {confirm && <ConfirmModal msg={confirm.msg} type={confirm.type} onConfirm={confirm.action} onCancel={() => setConfirm(null)} />}

          <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <div className="mb-1 inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-[#056db3]">
                <UsersIcon className="h-3.5 w-3.5" /> User administration
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">Users</h1>
              <p className="mt-1 text-sm text-gray-500">
                Manage accounts, review activity, and keep the community safe.
              </p>
            </div>
            <div className="text-sm text-gray-500">
              <span className="font-semibold text-gray-900">{users.length.toLocaleString()}</span> total accounts
            </div>
          </header>

          <section aria-label="User account statistics" className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#056db3]">
                <UsersIcon className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs font-medium text-gray-500">All accounts</p>
                <p className="text-xl font-bold text-gray-900">{users.length.toLocaleString()}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-50 text-green-600">
                <UserCheck className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs font-medium text-gray-500">Active accounts</p>
                <p className="text-xl font-bold text-gray-900">{activeCount.toLocaleString()}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-red-600">
                <UserX className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs font-medium text-gray-500">Restricted / inactive</p>
                <p className="text-xl font-bold text-gray-900">
                  {(suspendedCount + inactiveCount).toLocaleString()}
                </p>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-gray-200 bg-white p-3 shadow-sm sm:p-4">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
              <label className="relative min-w-0 flex-1">
                <span className="sr-only">Search users</span>
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <input
                  className="h-11 w-full rounded-xl border border-gray-200 bg-gray-50 pl-10 pr-4 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-[#056db3] focus:bg-white focus:ring-4 focus:ring-blue-100"
                  placeholder="Search name, email, or phone…"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-gray-400 hover:bg-gray-200 hover:text-gray-700"
                    aria-label="Clear search"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </label>
              <label className="flex h-11 items-center gap-2 rounded-xl border border-gray-200 bg-white px-3 text-gray-500 focus-within:border-[#056db3]">
                <SlidersHorizontal className="h-4 w-4 shrink-0" />
                <span className="sr-only">Filter by account status</span>
                <select
                  className="min-w-0 flex-1 bg-transparent text-sm text-gray-700 outline-none"
                  value={statusFilter}
                  onChange={(event) => setStatusFilter(event.target.value)}
                >
                  <option value="all">All statuses</option>
                  <option value="active">Active</option>
                  <option value="suspended">Suspended</option>
                  <option value="inactive">Inactive</option>
                </select>
              </label>
              <div className="flex items-center justify-between gap-3 px-1 text-xs text-gray-500 lg:justify-end">
                <span>{loading ? "Loading users…" : `${filtered.length} of ${users.length} users`}</span>
                {selected.size > 0 && (
                  <span className="rounded-full bg-blue-50 px-2.5 py-1 font-semibold text-[#056db3]">
                    {selected.size} selected
                  </span>
                )}
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-gray-200 bg-white shadow-sm">
            {loading ? (
              <div className="space-y-3 p-4 sm:p-6">
                {Array.from({ length: 5 }, (_, index) => (
                  <div
                    key={index}
                    className="flex animate-pulse items-center gap-3 rounded-xl border border-gray-100 p-4"
                  >
                    <div className="h-10 w-10 rounded-full bg-gray-200" />
                    <div className="flex-1 space-y-2">
                      <div className="h-3 w-1/3 rounded bg-gray-200" />
                      <div className="h-3 w-1/2 rounded bg-gray-100" />
                    </div>
                    <div className="h-6 w-16 rounded-full bg-gray-100" />
                  </div>
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div className="flex flex-col items-center px-4 py-16 text-center">
                <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-100 text-gray-400">
                  <UsersIcon className="h-7 w-7" />
                </span>
                <h2 className="font-semibold text-gray-900">
                  {users.length ? "No matching users" : "No users yet"}
                </h2>
                <p className="mt-1 max-w-sm text-sm text-gray-500">
                  {users.length
                    ? "Try a different search or status filter."
                    : "New accounts will appear here when people join Sasafix."}
                </p>
                {(search || statusFilter !== "all") && (
                  <button
                    onClick={() => {
                      setSearch("");
                      setStatusFilter("all");
                    }}
                    className="mt-4 rounded-lg bg-[#056db3] px-4 py-2 text-sm font-semibold text-white hover:bg-[#045a94]"
                  >
                    Clear filters
                  </button>
                )}
              </div>
            ) : (
              <>
                {/* Mobile card view */}
                <div className="divide-y divide-gray-100 sm:hidden">
                  {filtered.map((user) => {
                    const name = `${user.first_name || ""} ${user.last_name || ""}`.trim() || user.name || "User";
                    return (
                      <article key={user.id} className="space-y-3 p-4">
                        <div className="flex min-w-0 items-center gap-3">
                          <Avatar name={name} photoUrl={user.profile_photo_url} />
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="truncate text-sm font-semibold text-gray-900">{name}</p>
                              {userRoleBadge(user.role)}
                            </div>
                            <p className="truncate text-xs text-gray-500">{user.email || "No email"}</p>
                          </div>
                          {statusBadge(user)}
                        </div>
                        <div className="grid grid-cols-2 gap-x-3 gap-y-2 text-xs">
                          <span className="text-gray-400">Phone</span>
                          <span className="truncate text-right text-gray-700">{user.phone_number || "—"}</span>
                          <span className="text-gray-400">Location</span>
                          <span className="flex min-w-0 items-center justify-end gap-1 truncate text-right text-gray-700">
                            <MapPin className="h-3 w-3 shrink-0 text-gray-400" />
                            {user.location || "—"}
                          </span>
                          <span className="text-gray-400">Joined</span>
                          <span className="text-right text-gray-700">{formatDateWords(user.created_at)}</span>
                          <span className="text-gray-400">Bookings</span>
                    <span className="text-right font-semibold text-gray-800">{user.total_bookings ?? user.booking_count ?? user.bookings_count ?? user.totalBookings ?? "—"}</span>
                        </div>
                        <div className="flex items-center justify-between border-t border-gray-100 pt-3">
                          <span className="text-xs text-gray-400">ID #{user.id}</span>
                          {actionButtons(user, true)}
                        </div>
                      </article>
                    );
                  })}
                </div>

                {/* Desktop table view */}
                <div className="hidden overflow-x-auto sm:block">
                  <table className="w-full min-w-270 text-left">
                    <thead className="bg-gray-50">
                      <tr className="border-b border-gray-100">
                        <th className="w-10 px-3 py-3.5">
                          <input
                            type="checkbox"
                            aria-label="Select all visible users"
                            checked={selected.size === filtered.length && filtered.length > 0}
                            onChange={toggleAll}
                            className="h-4 w-4 rounded border-gray-300"
                            style={{ accentColor: BRAND }}
                          />
                        </th>
                        {["User", "Contact", "Location", "Joined", "Bookings", "Status", ""].map((heading) => (
                          <th
                            key={heading || "actions"}
                            className="whitespace-nowrap px-3 py-3.5 text-xs font-semibold uppercase tracking-wide text-gray-500"
                          >
                            {heading}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {filtered.map((user) => {
                        const name = `${user.first_name || ""} ${user.last_name || ""}`.trim() || user.name || "User";
                        return (
                          <tr key={user.id} className="admin-users-table-row transition hover:bg-blue-100">
                            <td className="px-3 py-4">
                              <input
                                type="checkbox"
                                aria-label={`Select ${name}`}
                                checked={selected.has(user.id)}
                                onChange={() => toggleSelect(user.id)}
                                className="h-4 w-4 rounded border-gray-300"
                                style={{ accentColor: BRAND }}
                              />
                            </td>
                            <td className="min-w-52 px-3 py-4">
                              <div className="flex min-w-0 items-center gap-3">
                                <Avatar name={name} photoUrl={user.profile_photo_url} />
                                <div className="min-w-0">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <p className="truncate text-sm font-semibold text-gray-900">{name}</p>
                                    {userRoleBadge(user.role)}
                                  </div>
                                  <p className="mt-0.5 text-xs text-gray-400">ID #{user.id}</p>
                                </div>
                              </div>
                            </td>
                            <td className="max-w-52 px-3 py-4">
                              <p className="truncate text-sm text-gray-700">{user.email || "—"}</p>
                              <p className="mt-0.5 text-xs text-gray-400">{user.phone_number || "No phone"}</p>
                            </td>
                            <td className="max-w-40 px-3 py-4">
                              <span className="inline-flex max-w-40 items-center gap-1.5 truncate text-sm text-gray-600">
                                <MapPin className="h-3.5 w-3.5 shrink-0 text-gray-400" />
                                {user.location || "—"}
                              </span>
                            </td>
                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                              <span className="inline-flex items-center gap-1.5">
                                <CalendarDays className="h-3.5 w-3.5 text-gray-400" />
                                {formatDateWords(user.created_at)}
                              </span>
                            </td>
                            <td className="whitespace-nowrap px-3 py-4 text-sm font-semibold text-gray-700">
                              {user.total_bookings ?? user.booking_count ?? user.bookings_count ?? user.totalBookings ?? "—"}
                            </td>
                            <td className="whitespace-nowrap px-3 py-4">{statusBadge(user)}</td>
                            <td className="whitespace-nowrap px-3 py-4">{actionButtons(user)}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </section>

          {!loading && (
            <footer className="flex flex-wrap items-center justify-between gap-3 text-xs text-gray-400">
              <span>
                Showing {filtered.length} of {users.length} accounts
              </span>
              {selected.size > 0 && (
                <button
                  onClick={() => setSelected(new Set())}
                  className="inline-flex items-center gap-1 font-medium text-[#056db3] hover:underline"
                >
                  <X className="h-3.5 w-3.5" />
                  Clear selection ({selected.size})
                </button>
              )}
            </footer>
          )}
        </main>
      </div>
    </div>
  );
}

export default Users;
