import { useState, useEffect, useRef, memo, useCallback } from "react";
import { useLocation } from "react-router-dom";
import { Plus, Trash2, Pencil, X, Check, Loader2, Clock3 } from "lucide-react";
import { Star } from "lucide-react";
import Sidebar from "../layout/Sidebar";
import Navbar from "../components/Navbar";
import { getSidebarRole, getStoredProviderId } from "../utils/sidebarRole";
import authService from "../services/api";
import apiClient from "../api/apiClient";
import providerServiceApi from "../api/providerServiceApi";
import { useToast } from "../components/ui/ToastProvider";
import ThemeSettings from "../components/profile/ThemeSettings";
import PriceSuggestion from "../components/ai/PriceSuggestion";
import ReviewAnalysis from "../components/ai/ReviewAnalysis";
import { Skeleton } from "../components/ui/Skeleton";

const BRAND = "#056db3";
const BRAND_DARK = "#04599a";
const BRAND_LIGHT = "#e8f3fb";

const Ico = ({ d, d2, circle, size = 18 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    {d && <path d={d} />}
    {d2 && <path d={d2} />}
    {circle && <circle cx={circle[0]} cy={circle[1]} r={circle[2]} />}
  </svg>
);

const UserIcon = () => (
  <Ico d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" circle={[12, 7, 4]} />
);

const BriefIcon = () => (
  <Ico
    d="M20 7H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2z"
    d2="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"
  />
);

const WrenchIcon = () => (
  <Ico d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
);

const CalIcon = () => (
  <Ico
    d="M19 4H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2z"
    d2="M16 2v4M8 2v4M3 10h18"
  />
);

const PinIcon = () => (
  <Ico
    d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"
    circle={[12, 10, 3]}
  />
);

const LockIcon = () => (
  <Ico
    d="M19 11H5a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2z"
    d2="M7 11V7a5 5 0 0 1 10 0v4"
  />
);

const HelpIcon = () => (
  <Ico
    circle={[12, 12, 10]}
    d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3M12 17h.01"
  />
);

const EyeOpen = () => (
  <Ico d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" circle={[12, 12, 3]} />
);

const EyeClosed = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
    <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
    <line x1="1" y1="1" x2="23" y2="23" />
  </svg>
);

const inputCls =
  "w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-800 bg-white outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

const Label = ({ children }) => (
  <label className="block text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wide">
    {children}
  </label>
);

const PasswordField = ({
  label,
  value,
  onChange,
  show,
  toggleShow,
  placeholder,
}) => (
  <div className="mb-4">
    <Label>{label}</Label>

    <div className="relative">
      <input
        className={`${inputCls} pr-10`}
        type={show ? "text" : "password"}
        value={value}
        placeholder={placeholder}
        onChange={onChange}
      />

      <button
        type="button"
        onClick={toggleShow}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
      >
        {show ? <EyeOpen /> : <EyeClosed />}
      </button>
    </div>
  </div>
);

const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

const SERVICE_CATEGORIES = [
  "Plumbing",
  "Electrical",
  "Carpentry",
  "Cleaning",
  "Painting",
  "Gardening",
  "Moving & Delivery",
  "AC & Appliance Repair",
  "Security & CCTV",
  "Beauty & Wellness",
  "Tutoring",
  "Other",
];

const StarIcon = () => <Star className="h-[18px] w-[18px]" strokeWidth={1.6} />;

const NAV = [
  { id: "personal", label: "Personal Info", icon: <UserIcon /> },
  { id: "professional", label: "Professional Info", icon: <BriefIcon /> },
  { id: "reviews", label: "Reviews & Insights", icon: <StarIcon /> },
  { id: "services", label: "My Services", icon: <WrenchIcon /> },
  { id: "availability", label: "Availability", icon: <CalIcon /> },
  { id: "location", label: "Location", icon: <PinIcon /> },
  { id: "security", label: "Security", icon: <LockIcon /> },
  { id: "theme", label: "Theme", icon: <Ico circle={[12, 12, 4]} d="M12 2v2m0 16v2m10-10h-2M4 12H2m17.07 7.07-1.42-1.42M6.35 6.35 4.93 4.93m14.14 0-1.42 1.42M6.35 17.65l-1.42 1.42" /> },
  { id: "help", label: "Help & Support", icon: <HelpIcon /> },
];

// ─────────────────────────────────────────────────────────────
// Personal Info
// ─────────────────────────────────────────────────────────────

const PersonalInfo = ({ user, onSaved }) => {
  const toast = useToast();
  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    email: "",
    phone_number: "",
  });

  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef();
  const [avatar, setAvatar] = useState(null);

  useEffect(() => {
    if (user) {
      setForm({
        first_name: user.first_name || "",
        last_name: user.last_name || "",
        email: user.email || "",
        phone_number: user.phone_number || "",
      });

      setAvatar(user.profile_photo_url || null);
    }
  }, [user]);

  const initials =
    `${user?.first_name?.[0] || ""}${user?.last_name?.[0] || ""}`.toUpperCase() ||
    "?";

  const handleSave = async () => {
    setSaving(true);

    try {
      const res = await apiClient.patch("/users/me", form, {
        validateStatus: () => true,
      });

      if (res.status < 200 || res.status >= 300) {
        const e = res.data;
        throw new Error(e.detail || "Failed to save changes");
      }

      const updated = res.data;

      const mergedUser = {
        ...user,
        ...updated,
        provider_id: updated.provider_id ?? user?.provider_id,
        service_provider_id:
          updated.service_provider_id ?? user?.service_provider_id,
      };

      localStorage.setItem("user", JSON.stringify(mergedUser));

      onSaved?.(mergedUser);

      toast.success(
        "Changes saved",
        "Your personal information has been updated.",
      );
    } catch (e) {
      toast.error("Save failed", e.message || "Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handlePhotoChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error("File too large", "Maximum size is 5MB.");
      e.target.value = "";
      return;
    }

    const preview = URL.createObjectURL(file);
    setAvatar(preview); // instant preview
    setUploading(true);

    try {
      const body = new FormData();
      body.append("file", file);

      const res = await fetch("http://localhost:8000/api/users/me/photo", {
        method: "POST",
        headers: {
          // No Content-Type here: the browser sets the multipart boundary
          Authorization: `Bearer ${localStorage.getItem("access_token")}`,
        },
        body,
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(
          Array.isArray(err.detail)
            ? err.detail.map((d) => d.msg).join(", ")
            : err.detail || "Upload failed",
        );
      }

      const { profile_photo_url } = await res.json();
      const mergedUser = { ...user, profile_photo_url };

      localStorage.setItem("user", JSON.stringify(mergedUser));
      window.dispatchEvent(new Event("user-updated"));
      setAvatar(profile_photo_url);
      onSaved?.(mergedUser);

      toast.success("Photo updated", "Your profile photo has been saved.");
    } catch (err) {
      setAvatar(user?.profile_photo_url || null); // roll back the preview
      toast.error("Upload failed", err.message || "Please try again.");
    } finally {
      URL.revokeObjectURL(preview);
      setUploading(false);
      e.target.value = "";
    }
  };

  return (
    <div>
      <h2 className="text-xl font-bold text-gray-900 mb-1">
        Personal Information
      </h2>

      <p className="text-sm text-gray-400 mb-6">
        Update your photo and personal details
      </p>

      <div className="flex items-center gap-5 mb-7">
        <div
          className="w-16 h-16 rounded-full flex items-center justify-center text-white text-xl font-bold shrink-0 overflow-hidden"
          style={{ backgroundColor: BRAND }}
        >
          {avatar ? (
            <img
              src={avatar}
              alt="avatar"
              className="w-full h-full object-cover"
            />
          ) : (
            initials
          )}
        </div>

        <div>
          <button
            onClick={() => fileRef.current.click()}
            disabled={uploading}
            className="px-4 py-1.5 text-sm font-semibold rounded-lg border-2 transition-colors hover:bg-blue-50 disabled:opacity-60"
            style={{
              borderColor: BRAND,
              color: BRAND,
            }}
          >
            {uploading ? "Uploading..." : "Change Photo"}
          </button>

          <p className="text-xs text-gray-400 mt-1.5">
            JPG, PNG or GIF. Max size 5MB
          </p>

          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handlePhotoChange}
          />
        </div>
      </div>

      <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <Label>First Name</Label>

          <input
            className={inputCls}
            value={form.first_name}
            placeholder="John"
            onChange={(e) =>
              setForm((p) => ({
                ...p,
                first_name: e.target.value,
              }))
            }
          />
        </div>

        <div>
          <Label>Last Name</Label>

          <input
            className={inputCls}
            value={form.last_name}
            placeholder="Doe"
            onChange={(e) =>
              setForm((p) => ({
                ...p,
                last_name: e.target.value,
              }))
            }
          />
        </div>
      </div>

      <div className="mb-4">
        <Label>Email Address</Label>

        <input
          className={inputCls}
          type="email"
          value={form.email}
          placeholder="john@example.com"
          onChange={(e) =>
            setForm((p) => ({
              ...p,
              email: e.target.value,
            }))
          }
        />
      </div>

      <div className="mb-6">
        <Label>Phone Number</Label>

        <input
          className={inputCls}
          type="tel"
          value={form.phone_number}
          placeholder="+254 712 345 678"
          onChange={(e) =>
            setForm((p) => ({
              ...p,
              phone_number: e.target.value,
            }))
          }
        />
      </div>

      <div className="flex gap-3">
        <button
          onClick={handleSave}
          disabled={saving}
          className="px-5 py-2.5 rounded-lg text-sm font-semibold text-white disabled:opacity-60 transition-colors"
          style={{ backgroundColor: BRAND }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = BRAND_DARK;
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = BRAND;
          }}
        >
          {saving ? "Saving..." : "Save Changes"}
        </button>

        <button
          onClick={() =>
            setForm({
              first_name: user?.first_name || "",
              last_name: user?.last_name || "",
              email: user?.email || "",
              phone_number: user?.phone_number || "",
            })
          }
          className="px-5 py-2.5 rounded-lg text-sm font-semibold border border-gray-200 text-gray-600 hover:bg-gray-50"
        >
          Cancel
        </button>
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────
// Professional Info
// ─────────────────────────────────────────────────────────────

const ProfessionalInfo = ({ user }) => {
  const providerId = getStoredProviderId();
  const toast = useToast();

  const [form, setForm] = useState({
    service_category: "",
    years_of_experience: "",
    hourly_rate: "",
    bio: "",
  });

  const [saving, setSaving] = useState(false);
  useEffect(() => {
    if (!providerId) return;

    apiClient
      .get(`/providers/${providerId}`, { validateStatus: () => true })
      .then((response) => {
        if (response.status < 200 || response.status >= 300) {
          throw new Error("Failed to load provider profile");
        }
        return response.data;
      })
      .then((data) => {
        setForm({
          service_category: data.service_category || "",
          years_of_experience: data.years_of_experience || "",
          hourly_rate: data.hourly_rate || "",
          bio: data.bio || "",
        });
      })
      .catch(() => {});
  }, [providerId]);

  const handleSave = async () => {
    if (!providerId) {
      toast.error(
        "Provider profile not found",
        "Unable to save professional information.",
      );
      return;
    }

    setSaving(true);

    try {
      const res = await apiClient.patch(
        `/providers/${providerId}`,
        {
          ...form,
          years_of_experience: parseInt(form.years_of_experience, 10) || 0,
          hourly_rate: parseFloat(form.hourly_rate) || 0,
        },
        { validateStatus: () => true },
      );

      if (res.status < 200 || res.status >= 300) {
        const e = res.data;
        throw new Error(e.detail || "Failed to update professional info");
      }

      toast.success(
        "Professional info updated",
        "Your professional details have been saved.",
      );
    } catch (e) {
      toast.error("Save failed", e.message || "Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <h2 className="text-xl font-bold text-gray-900 mb-1">
        Professional Information
      </h2>

      <p className="text-sm text-gray-400 mb-6">
        Details clients see when browsing your profile
      </p>
      <div className="mb-4">
        <Label>Service Category</Label>

        <select
          className={inputCls}
          value={form.service_category}
          onChange={(e) =>
            setForm((p) => ({
              ...p,
              service_category: e.target.value,
            }))
          }
        >
          <option value="">Select a category</option>

          {SERVICE_CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </div>

      <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <Label>Years of Experience</Label>

          <input
            className={inputCls}
            type="number"
            min="0"
            value={form.years_of_experience}
            placeholder="e.g. 5"
            onChange={(e) =>
              setForm((p) => ({
                ...p,
                years_of_experience: e.target.value,
              }))
            }
          />
        </div>

        <div>
          <Label>Hourly Rate (KES)</Label>

          <input
            className={inputCls}
            type="number"
            min="0"
            value={form.hourly_rate}
            placeholder="e.g. 1500"
            onChange={(e) =>
              setForm((p) => ({
                ...p,
                hourly_rate: e.target.value,
              }))
            }
          />
        </div>
      </div>

      <div className="mb-6">
        <Label>Bio / About Your Services</Label>

        <textarea
          className={inputCls}
          rows={4}
          value={form.bio}
          placeholder="Tell clients about your experience, skills, and what makes your service unique..."
          onChange={(e) =>
            setForm((p) => ({
              ...p,
              bio: e.target.value,
            }))
          }
          style={{ resize: "vertical" }}
        />

        <p className="text-xs text-gray-400 mt-1">
          {form.bio.length} / 50 minimum characters
        </p>
      </div>

      <button
        onClick={handleSave}
        disabled={saving}
        className="px-5 py-2.5 rounded-lg text-sm font-semibold text-white disabled:opacity-60 transition-colors"
        style={{ backgroundColor: BRAND }}
      >
        {saving ? "Saving..." : "Save Changes"}
      </button>
      <div className="mt-8 pt-6 border-t border-gray-100">
        <PriceSuggestion
          providerId={providerId}
          serviceCategory={form.service_category}
          location={user?.city || ""}
          currentRate={form.hourly_rate}
          onPriceUpdate={(rate) =>
            setForm((p) => ({ ...p, hourly_rate: String(rate) }))
          }
        />
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────
// My Services
// ─────────────────────────────────────────────────────────────

const emptyForm = {
  service_name: "",
  description: "",
  price: "",
  duration_minutes: "",
};

const MyServices = () => {
  const providerId = getStoredProviderId();
  const toast = useToast();

  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const loadServices = async () => {
    if (!providerId) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const data = await providerServiceApi.listAllProviderServices(providerId);
      setServices(data);
    } catch (error) {
      toast.error(
        "Failed to load services",
        error.message || "Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadServices();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [providerId]);

  const startAdd = () => {
    setEditingId("new");
    setForm(emptyForm);
  };

  const startEdit = (service) => {
    setEditingId(service.id);
    setForm({
      service_name: service.service_name || "",
      description: service.description || "",
      price: service.price?.toString() || "",
      duration_minutes: service.duration_minutes?.toString() || "",
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(emptyForm);
  };

  const handleSave = async () => {
    if (!providerId) {
      toast.error("Provider profile not found", "Unable to save.");
      return;
    }

    if (!form.service_name.trim()) {
      toast.warning("Missing service name", "Please enter a name.");
      return;
    }

    const price = parseFloat(form.price);
    if (!Number.isFinite(price) || price <= 0) {
      toast.warning("Invalid price", "Please enter a price greater than 0.");
      return;
    }

    const duration_minutes = form.duration_minutes
      ? parseInt(form.duration_minutes, 10) || null
      : null;

    const payload = {
      service_name: form.service_name.trim(),
      description: form.description.trim() || null,
      price,
      duration_minutes,
    };

    setSaving(true);

    try {
      if (editingId === "new") {
        await providerServiceApi.createProviderService(providerId, payload);
      } else {
        await providerServiceApi.updateProviderService(providerId, editingId, payload);
      }

      toast.success(
        editingId === "new" ? "Service added" : "Service updated",
        "Your service catalog has been updated.",
      );

      cancelEdit();
      loadServices();
    } catch (error) {
      toast.error("Save failed", error.message || "Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (service) => {
    if (!providerId) return;

    const confirmed = window.confirm(
      `Remove "${service.service_name}" from your catalog?`,
    );
    if (!confirmed) return;

    try {
      await providerServiceApi.deleteProviderService(providerId, service.id);

      toast.success("Service removed", "It will no longer appear to clients.");
      loadServices();
    } catch (error) {
      toast.error("Remove failed", error.message || "Please try again.");
    }
  };

  const handleReactivate = async (service) => {
    if (!providerId) return;

    try {
      await providerServiceApi.updateProviderService(providerId, service.id, {
        is_active: true,
      });

      toast.success("Service reactivated", "It will show up to clients again.");
      loadServices();
    } catch (error) {
      toast.error("Failed to reactivate", error.message || "Please try again.");
    }
  };

  if (loading) {
    return (
      <div>
        <h2 className="text-xl font-bold text-gray-900 mb-1">My Services</h2>
        <p className="text-sm text-gray-400 mb-6">
          Add the fixed-price services you offer to clients
        </p>
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="flex items-start justify-between gap-4 rounded-xl border border-gray-200 bg-white p-4"
            >
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-1/3" />
                <Skeleton className="h-3 w-2/3" />
                <div className="flex gap-3 pt-1">
                  <Skeleton className="h-3 w-20" />
                  <Skeleton className="h-3 w-16" />
                </div>
              </div>
              <div className="flex gap-1">
                <Skeleton className="h-8 w-8" rounded="rounded-lg" />
                <Skeleton className="h-8 w-8" rounded="rounded-lg" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900 mb-1">My Services</h2>
          <p className="text-sm text-gray-400">
            Add the fixed-price services you offer to clients
          </p>
        </div>

        {editingId === null && (
          <button
            onClick={startAdd}
            className="inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold text-white transition-colors"
            style={{ backgroundColor: BRAND }}
          >
            <Plus className="h-4 w-4" />
            Add Service
          </button>
        )}
      </div>

      {editingId !== null && (
        <div className="mb-6 rounded-xl border border-gray-200 bg-gray-50 p-4 sm:p-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-semibold text-gray-800">
              {editingId === "new" ? "New Service" : "Edit Service"}
            </h3>
            <button
              onClick={cancelEdit}
              className="rounded p-1 text-gray-400 hover:bg-white hover:text-gray-700"
              aria-label="Cancel"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mb-4">
            <Label>Service Name</Label>
            <input
              className={inputCls}
              value={form.service_name}
              placeholder="e.g. Leaking Sink Repair"
              onChange={(e) =>
                setForm((p) => ({ ...p, service_name: e.target.value }))
              }
            />
          </div>

          <div className="mb-4">
            <Label>Description (optional)</Label>
            <textarea
              className={inputCls}
              rows={3}
              value={form.description}
              placeholder="Briefly describe what this service covers"
              onChange={(e) =>
                setForm((p) => ({ ...p, description: e.target.value }))
              }
              style={{ resize: "vertical" }}
            />
          </div>

          <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label>Price (KES)</Label>
              <input
                className={inputCls}
                type="number"
                min="0"
                step="1"
                value={form.price}
                placeholder="e.g. 2500"
                onChange={(e) =>
                  setForm((p) => ({ ...p, price: e.target.value }))
                }
              />
            </div>

            <div>
              <Label>Estimated Duration (minutes, optional)</Label>
              <input
                className={inputCls}
                type="number"
                min="0"
                step="15"
                value={form.duration_minutes}
                placeholder="e.g. 60"
                onChange={(e) =>
                  setForm((p) => ({ ...p, duration_minutes: e.target.value }))
                }
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold text-white disabled:opacity-60 transition-colors"
              style={{ backgroundColor: BRAND }}
            >
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Check className="h-4 w-4" />
                  {editingId === "new" ? "Add Service" : "Save Changes"}
                </>
              )}
            </button>

            <button
              onClick={cancelEdit}
              disabled={saving}
              className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-600 transition-colors hover:bg-white disabled:opacity-60"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {services.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-300 bg-white p-8 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-blue-50">
            <Plus className="h-6 w-6 text-[#056db3]" />
          </div>
          <h3 className="text-base font-semibold text-gray-800">
            No services yet
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            Add a fixed-price service so clients can book you instantly.
          </p>
          <button
            onClick={startAdd}
            className="mt-4 inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold text-white transition-colors"
            style={{ backgroundColor: BRAND }}
          >
            <Plus className="h-4 w-4" />
            Add Your First Service
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {services.map((service) => (
            <div
              key={service.id}
              className={`flex items-start justify-between gap-4 rounded-xl border p-4 transition-colors ${
                service.is_active
                  ? "border-gray-200 bg-white"
                  : "border-gray-200 bg-gray-50 opacity-70"
              }`}
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-semibold text-gray-900">
                    {service.service_name}
                  </h3>
                  {!service.is_active && (
                    <span className="rounded-full bg-gray-200 px-2 py-0.5 text-xs font-medium text-gray-600">
                      Hidden
                    </span>
                  )}
                </div>

                {service.description ? (
                  <p className="mt-1 text-sm text-gray-500 line-clamp-2">
                    {service.description}
                  </p>
                ) : null}

                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500">
                  <span className="font-semibold text-[#056db3]">
                    KES {Number(service.price || 0).toLocaleString()}
                  </span>
                  {service.duration_minutes ? (
                    <span className="inline-flex items-center gap-1">
                      <Clock3 className="h-3.5 w-3.5" />
                      {service.duration_minutes} min
                    </span>
                  ) : null}
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1">
                {service.is_active ? (
                  <>
                    <button
                      onClick={() => startEdit(service)}
                      className="rounded-lg p-2 text-gray-500 transition-colors hover:bg-blue-50 hover:text-[#056db3]"
                      aria-label="Edit service"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>

                    <button
                      onClick={() => handleDelete(service)}
                      className="rounded-lg p-2 text-gray-500 transition-colors hover:bg-red-50 hover:text-red-600"
                      aria-label="Remove service"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => handleReactivate(service)}
                    className="rounded-lg px-3 py-1.5 text-xs font-semibold text-[#056db3] transition-colors hover:bg-blue-50"
                  >
                    Reactivate
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// ─────────────────────────────────────────────────────────────
// Availability
// ─────────────────────────────────────────────────────────────

const Availability = () => {
  const providerId = getStoredProviderId();
  const toast = useToast();

  const [slots, setSlots] = useState(
    DAYS.map((day) => ({
      day_of_week: day,
      enabled: !["Saturday", "Sunday"].includes(day),
      start: "08:00",
      end: "17:00",
    })),
  );

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Fetch availability separately from the provider profile.
  useEffect(() => {
    if (!providerId) {
      setLoading(false);
      return;
    }

    const loadAvailability = async () => {
      try {
        setLoading(true);
        const response = await apiClient.get(
          `/providers/${providerId}/availability`,
          { validateStatus: () => true },
        );

        if (response.status < 200 || response.status >= 300) {
          const data = response.data;
          throw new Error(data.detail || "Failed to load availability");
        }

        const data = response.data;

        setSlots(
          DAYS.map((day) => {
            const existing = data.find((slot) => slot.day_of_week === day);

            if (existing) {
              return {
                day_of_week: existing.day_of_week,
                enabled: existing.is_available,
                start: existing.start_time,
                end: existing.end_time,
              };
            }

            return {
              day_of_week: day,
              enabled: false,
              start: "08:00",
              end: "17:00",
            };
          }),
        );
      } catch (error) {
        toast.error(
          "Failed to load availability",
          error.message || "Showing default availability.",
        );
      } finally {
        setLoading(false);
      }
    };

    loadAvailability();
    // Toast changes should not trigger another availability fetch.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [providerId]);

  const toggle = (index) => {
    setSlots((previous) =>
      previous.map((slot, i) =>
        i === index
          ? {
              ...slot,
              enabled: !slot.enabled,
            }
          : slot,
      ),
    );
  };

  const setTime = (index, field, value) => {
    setSlots((previous) =>
      previous.map((slot, i) =>
        i === index
          ? {
              ...slot,
              [field]: value,
            }
          : slot,
      ),
    );
  };

  const handleSave = async () => {
    if (!providerId) {
      toast.error("Provider profile not found", "Unable to save availability.");
      return;
    }

    setSaving(true);

    try {
      const payload = slots.map((slot) => ({
        day_of_week: slot.day_of_week,
        start_time: slot.start,
        end_time: slot.end,
        is_available: slot.enabled,
      }));

      const response = await apiClient.put(
        `/providers/${providerId}/availability`,
        payload,
        { validateStatus: () => true },
      );

      if (response.status < 200 || response.status >= 300) {
        const data = response.data;

        throw new Error(data.detail || "Failed to update availability");
      }

      toast.success(
        "Availability updated",
        "Your working hours have been saved.",
      );
    } catch (error) {
      toast.error("Save failed", error.message || "Please try again.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div>
        <h2 className="text-xl font-bold text-gray-900 mb-1">Availability</h2>

        <p className="text-sm text-gray-400 mb-6">
          Set the days and hours you're available for bookings
        </p>

        <div className="flex flex-col gap-3">
          {Array.from({ length: 7 }).map((_, i) => (
            <div
              key={i}
              className="flex items-center gap-3 p-3 rounded-xl border border-gray-200 bg-gray-50"
            >
              <Skeleton className="h-[18px] w-[18px]" rounded="rounded" />
              <Skeleton className="h-4 w-24" />
              <div className="ml-auto flex items-center gap-2">
                <Skeleton className="h-7 w-[110px]" rounded="rounded-lg" />
                <Skeleton className="h-4 w-4" />
                <Skeleton className="h-7 w-[110px]" rounded="rounded-lg" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-xl font-bold text-gray-900 mb-1">Availability</h2>

      <p className="text-sm text-gray-400 mb-6">
        Set the days and hours you're available for bookings
      </p>

      <div className="flex flex-col gap-3 mb-5">
        {slots.map((slot, index) => (
          <div
            key={slot.day_of_week}
            className="provider-profile-availability-day flex items-center gap-3 p-3 rounded-xl border transition-colors"
            style={{
              borderColor: slot.enabled ? BRAND : "#e5e7eb",
              backgroundColor: slot.enabled ? BRAND_LIGHT : "#f9fafb",
            }}
          >
            <input
              type="checkbox"
              checked={slot.enabled}
              onChange={() => toggle(index)}
              style={{
                width: 18,
                height: 18,
                accentColor: BRAND,
                cursor: "pointer",
                flexShrink: 0,
              }}
            />

            <span className="text-sm font-semibold text-gray-700 w-24 shrink-0">
              {slot.day_of_week}
            </span>

            {slot.enabled ? (
              <div className="flex items-center gap-2 ml-auto">
                <input
                  type="time"
                  value={slot.start}
                  onChange={(e) => setTime(index, "start", e.target.value)}
                  className="border border-gray-200 rounded-lg px-2 py-1 text-sm text-gray-700 bg-white outline-none"
                  style={{ width: 110 }}
                />

                <span className="text-sm text-gray-400">to</span>

                <input
                  type="time"
                  value={slot.end}
                  onChange={(e) => setTime(index, "end", e.target.value)}
                  className="border border-gray-200 rounded-lg px-2 py-1 text-sm text-gray-700 bg-white outline-none"
                  style={{ width: 110 }}
                />
              </div>
            ) : (
              <span className="ml-auto text-sm text-gray-400">Unavailable</span>
            )}
          </div>
        ))}
      </div>

      <div
        className="p-3 rounded-xl text-sm text-gray-500 mb-5"
        style={{
          backgroundColor: "#f0f7ff",
          border: `1px solid ${BRAND_LIGHT}`,
        }}
      >
        <strong>Note:</strong> Changes take effect immediately for new booking
        requests.
      </div>

      <button
        onClick={handleSave}
        disabled={saving}
        className="px-5 py-2.5 rounded-lg text-sm font-semibold text-white disabled:opacity-60 transition-colors"
        style={{ backgroundColor: BRAND }}
      >
        {saving ? "Saving..." : "Save Availability"}
      </button>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────
// Location
// ─────────────────────────────────────────────────────────────

const Location = ({ user }) => {
  const providerId = getStoredProviderId();
  const toast = useToast();

  const [form, setForm] = useState({
    city: "",
    country: "",
    address: "",
  });

  const [saving, setSaving] = useState(false);
  useEffect(() => {
    if (user) {
      setForm({
        city: user.city || "",
        country: user.country || "",
        address: user.address || "",
      });
    }
  }, [user]);

  const handleSave = async () => {
    setSaving(true);

    try {
      const userResponse = await apiClient.patch(
        "/users/me",
        form,
        { validateStatus: () => true },
      );

      if (userResponse.status < 200 || userResponse.status >= 300) {
        const data = userResponse.data;
        throw new Error(data.detail || "Failed to update user location");
      }

      if (providerId) {
        const providerResponse = await apiClient.patch(
          `/providers/${providerId}`,
          form,
          { validateStatus: () => true },
        );

        if (providerResponse.status < 200 || providerResponse.status >= 300) {
          const data = providerResponse.data;
          throw new Error(data.detail || "Failed to update provider location");
        }
      }

      toast.success("Location updated", "Your service area has been saved.");
    } catch (error) {
      toast.error("Save failed", error.message || "Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <h2 className="text-xl font-bold text-gray-900 mb-1">Location</h2>

      <p className="text-sm text-gray-400 mb-6">
        Your service area shown to clients
      </p>

      <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <Label>City</Label>

          <input
            className={inputCls}
            value={form.city}
            placeholder="Nairobi"
            onChange={(e) =>
              setForm((p) => ({
                ...p,
                city: e.target.value,
              }))
            }
          />
        </div>

        <div>
          <Label>Country</Label>

          <input
            className={inputCls}
            value={form.country}
            placeholder="Kenya"
            onChange={(e) =>
              setForm((p) => ({
                ...p,
                country: e.target.value,
              }))
            }
          />
        </div>
      </div>

      <div className="mb-6">
        <Label>Street Address / Area</Label>

        <input
          className={inputCls}
          value={form.address}
          placeholder="e.g. Westlands, Nairobi"
          onChange={(e) =>
            setForm((p) => ({
              ...p,
              address: e.target.value,
            }))
          }
        />
      </div>

      <button
        onClick={handleSave}
        disabled={saving}
        className="px-5 py-2.5 rounded-lg text-sm font-semibold text-white disabled:opacity-60"
        style={{ backgroundColor: BRAND }}
      >
        {saving ? "Saving..." : "Save Location"}
      </button>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────
// Security - FIXED (no focus loss)
// ─────────────────────────────────────────────────────────────

const Security = memo(() => {
  const toast = useToast();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [saving, setSaving] = useState(false);
  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault();

      if (newPassword !== confirmPassword) {
        toast.warning(
          "Passwords do not match",
          "Enter the same new password in both fields.",
        );
        return;
      }

      if (newPassword.length < 2) {
        toast.warning("Password is too short", "Use at least 2 characters.");
        return;
      }

      setSaving(true);

      try {
        const res = await apiClient.patch(
          "/users/me/password",
          {
            current_password: currentPassword,
            new_password: newPassword,
          },
          { validateStatus: () => true },
        );

        if (res.status < 200 || res.status >= 300) {
          const e = res.data;
          throw new Error(e.detail || "Failed to change password");
        }

        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");

        toast.success(
          "Password changed",
          "Your password has been updated successfully.",
        );
      } catch (e) {
        toast.error("Password change failed", e.message || "Please try again.");
      } finally {
        setSaving(false);
      }
    },
    [currentPassword, newPassword, confirmPassword, toast],
  );

  const handleCurrentChange = useCallback((e) => {
    setCurrentPassword(e.target.value);
  }, []);

  const handleNewChange = useCallback((e) => {
    setNewPassword(e.target.value);
  }, []);

  const handleConfirmChange = useCallback((e) => {
    setConfirmPassword(e.target.value);
  }, []);

  const toggleCurrent = useCallback(() => {
    setShowCurrent((prev) => !prev);
  }, []);

  const toggleNew = useCallback(() => {
    setShowNew((prev) => !prev);
  }, []);

  const toggleConfirm = useCallback(() => {
    setShowConfirm((prev) => !prev);
  }, []);

  return (
    <div>
      <h2 className="text-xl font-bold text-gray-900 mb-1">Security</h2>

      <p className="text-sm text-gray-400 mb-6">
        Keep your account safe with a strong password
      </p>

      <form onSubmit={handleSubmit} className="max-w-md">
        <PasswordField
          label="Current Password"
          value={currentPassword}
          onChange={handleCurrentChange}
          show={showCurrent}
          toggleShow={toggleCurrent}
          placeholder="Enter current password"
        />

        <PasswordField
          label="New Password"
          value={newPassword}
          onChange={handleNewChange}
          show={showNew}
          toggleShow={toggleNew}
          placeholder="Create new password"
        />

        <PasswordField
          label="Confirm Password"
          value={confirmPassword}
          onChange={handleConfirmChange}
          show={showConfirm}
          toggleShow={toggleConfirm}
          placeholder="Repeat new password"
        />

        <button
          type="submit"
          disabled={saving || !currentPassword || !newPassword}
          className="px-5 py-2.5 rounded-lg text-sm font-semibold text-white disabled:opacity-60 mt-2 transition-colors"
          style={{ backgroundColor: BRAND }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = BRAND_DARK;
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = BRAND;
          }}
        >
          {saving ? "Updating..." : "Update Password"}
        </button>
      </form>
    </div>
  );
});

// ─────────────────────────────────────────────────────────────
// Help & Support
// ─────────────────────────────────────────────────────────────

const HelpSupport = () => (
  <div>
    <h2 className="text-xl font-bold text-gray-900 mb-1">Help & Support</h2>

    <p className="text-sm text-gray-400 mb-6">
      Get help with your ServiceHub provider account
    </p>

    {[
      {
        q: "How do I get more bookings?",
        a: "Keep your profile complete, respond quickly to requests, and maintain a high rating. Verified providers appear higher in search results.",
      },
      {
        q: "How do I accept or reject a job?",
        a: "Go to My Jobs, open the new request, and tap Accept or Decline. You have 30 minutes to respond before it expires.",
      },
      {
        q: "How do I get paid?",
        a: "After you mark a job complete, the client can pay from the booking details page. Your earnings history is available under My Earnings.",
      },
      {
        q: "How do I update my availability?",
        a: "Go to the Availability tab on this page and toggle the days and hours you're free. Changes take effect immediately.",
      },
    ].map(({ q, a }) => (
      <details
        key={q}
        className="mb-3 border border-gray-100 rounded-xl overflow-hidden"
      >
        <summary className="px-4 py-3 text-sm font-semibold text-gray-800 cursor-pointer hover:bg-gray-50">
          {q}
        </summary>

        <p className="px-4 pb-4 pt-2 text-sm text-gray-500">{a}</p>
      </details>
    ))}

    <div className="mt-6 p-4 rounded-xl border border-gray-100 bg-gray-50">
      <p className="text-sm font-semibold text-gray-700 mb-1">
        Still need help?
      </p>

      <p className="text-sm text-gray-400 mb-2">
        Provider support: Mon–Fri, 8am–6pm EAT.
      </p>

      <a
        href="mailto:info@sasafix.co.ke"
        className="text-sm font-semibold hover:underline"
        style={{ color: BRAND }}
      >
        info@sasafix.co.ke
      </a>
    </div>
  </div>
);

// Reviews & Insights wraps ReviewAnalysis, which hydrates saved insights and reviews from the backend.
const Reviews = () => {
  const providerId = getStoredProviderId();
  return (
    <div>
      <h2 className="text-xl font-bold text-gray-900 mb-1">Reviews & Insights</h2>
      <p className="text-sm text-gray-400 mb-6">
        Your client reviews and AI-powered feedback
      </p>
      <ReviewAnalysis providerId={providerId} />
    </div>
  );
};

// ─────────────────────────────────────────────────────────────
// Main Profile Page
// ─────────────────────────────────────────────────────────────

function Profile() {
  const location = useLocation();
  const sidebarRole = getSidebarRole(location.pathname);

  const [active, setActive] = useState("personal");
  const [user, setUser] = useState(null);

  useEffect(() => {
    const stored = authService.getStoredUser();

    if (stored) {
      setUser(stored);
    }

    const token = localStorage.getItem("access_token");

    if (!token) return;

    authService
      .getCurrentUser()
      .then((currentUser) => {
        setUser((previousUser) => ({
          ...previousUser,
          ...currentUser,
          provider_id: currentUser.provider_id ?? previousUser?.provider_id,
          service_provider_id:
            currentUser.service_provider_id ??
            previousUser?.service_provider_id,
        }));
      })
      .catch(() => {});
  }, []);

  const sections = {
    personal: <PersonalInfo user={user} onSaved={setUser} />,
    professional: <ProfessionalInfo user={user} />,
    reviews: <Reviews />,
    services: <MyServices />,
    availability: <Availability />,
    location: <Location user={user} />,
    security: <Security />,
    theme: <ThemeSettings />,
    help: <HelpSupport />,
  };

  return (
    <div className="flex min-h-screen overflow-x-hidden bg-[#f8fafc]">
      <Sidebar role={sidebarRole} />

      <div className="min-w-0 flex-1 ml-16 lg:ml-(--sidebar-w,18rem) transition-[margin] duration-300">
        <Navbar />

        <main className="pt-20 px-4 pb-6 sm:px-6">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-900">
              Profile & Settings
            </h1>

            <p className="text-sm text-gray-400 mt-0.5">
              Manage your account and service preferences
            </p>
          </div>

          <div className="flex min-w-0 flex-col items-start gap-4 md:flex-row md:gap-5">
            {/* Settings navigation */}
            <div className="flex w-full min-w-0 shrink-0 gap-1 overflow-x-auto rounded-2xl border border-gray-100 bg-white p-2 shadow-sm md:w-52 md:flex-col md:overflow-visible">
              {NAV.map(({ id, label, icon }) => (
                <button
                  key={id}
                  onClick={() => setActive(id)}
                  className="flex w-auto shrink-0 items-center gap-2 whitespace-nowrap rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-colors md:w-full md:gap-3"
                  style={{
                    backgroundColor:
                      active === id ? BRAND_LIGHT : "transparent",
                    color: active === id ? BRAND : "#6b7280",
                  }}
                >
                  <span
                    style={{
                      color: active === id ? BRAND : "#9ca3af",
                    }}
                  >
                    {icon}
                  </span>

                  {label}
                </button>
              ))}
            </div>

            {/* Active section */}
            <div className="min-w-0 w-full flex-1 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-6 md:w-auto md:p-7 min-h-96">
              {sections[active]}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

export default Profile;
