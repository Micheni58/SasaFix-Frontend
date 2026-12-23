// src/components/cards/ProviderCard.jsx

import { useNavigate } from "react-router-dom";
import { Star, MapPin } from "lucide-react";

const initials = (first = "", last = "") =>
  `${first.charAt(0)}${last.charAt(0)}`.toUpperCase();

const ProviderCard = ({ provider }) => {
  const navigate = useNavigate();
  const rating = Number(provider.average_rating ?? provider.averageRating ?? provider.average_score ?? provider.averageScore ?? 0);
  const reviews = Number(provider.total_reviews ?? provider.totalReviews ?? provider.review_count ?? provider.reviewCount ?? 0);
  const location = provider.address || [provider.city, provider.country].filter(Boolean).join(", ") || provider.location || "Location unavailable";
  const avatar = initials(provider.first_name, provider.last_name);
  const providerId = provider.id || provider.provider_id || provider.service_provider_id;

  return (
    <article className={`group flex h-full flex-col overflow-hidden rounded-xl border bg-white transition-shadow hover:shadow-md ${provider.is_premium ? "border-yellow-400" : "border-gray-200"}`}>
      <div className="flex flex-1 flex-col p-3 sm:p-5">
        
        {/* TOP: Avatar & Name */}
        <div className="flex flex-col items-center sm:items-start text-center sm:text-left">
          <div className="mb-2 flex h-12 w-12 sm:h-14 sm:w-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#056db3]">
            {provider.profile_photo_url ? (
              <img src={provider.profile_photo_url} alt={`${provider.first_name || "Provider"} profile`} className="h-full w-full object-cover" />
            ) : (
              <span className="text-lg sm:text-xl font-bold text-white">{avatar}</span>
            )}
          </div>
          <h3 className="w-full truncate text-sm sm:text-base font-bold leading-tight text-gray-900">
            {provider.first_name} {provider.last_name}
          </h3>
          <p className="w-full truncate text-xs sm:text-sm font-medium text-[#056db3] mt-0.5">
            {provider.service_category || "Service Provider"}
          </p>
        </div>

        {/* MIDDLE: Rating & Location */}
        <div className="mt-2 flex flex-col gap-1 text-xs sm:text-sm">
          <div className="flex items-center justify-center sm:justify-start gap-1">
            <Star className="h-3 w-3 sm:h-4 sm:w-4 shrink-0 fill-yellow-400 text-yellow-400" />
            <span className="font-semibold text-gray-800">
              {Number.isFinite(rating) && rating > 0 ? rating.toFixed(1) : "New"}
            </span>
            {/* REMOVED the 'hidden sm:inline' so it shows on mobile too */}
            <span className="text-gray-400">({reviews})</span>
          </div>
          <div className="hidden sm:flex items-center gap-1 text-gray-500 min-w-0">
            <MapPin className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{location}</span>
          </div>
        </div>

        {/* BOTTOM: Price & Button */}
        <div className="mt-auto pt-3 sm:pt-4 border-t border-gray-100 flex flex-col gap-2">
          <div className="text-center sm:text-left">
            <span className="text-[10px] sm:text-xs font-semibold uppercase text-gray-500">KES / hr</span>
            <p className="text-sm sm:text-base font-bold text-gray-900 leading-none">
              {provider.hourly_rate ? Number(provider.hourly_rate).toLocaleString() : "TBD"}
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate(`/providers/${providerId}`)}
            className="w-full rounded-md bg-[#056db3] px-2 py-1.5 sm:px-4 sm:py-2.5 text-xs sm:text-sm font-medium text-white transition hover:bg-[#045b96]"
          >
            View
          </button>
        </div>
      </div>
    </article>
  );
};

export default ProviderCard;