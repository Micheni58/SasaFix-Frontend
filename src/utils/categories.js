export const normalizeCategory = (category) => {
  if (typeof category === "string") category = { name: category };
  if (!category || typeof category !== "object") return null;

  const rawName = category.name ?? category.category_name ?? category.service_category ?? category.title ?? category.label;
  if (typeof rawName !== "string" || !rawName.trim()) return null;

  const value = rawName.trim();
  const normalized = value
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

  const name = /^(electrician|electricians|electrical|electrical services)$/.test(normalized)
    ? "Electrical"
    : /^(moving|mover|movers|moving and delivery|moving delivery)$/.test(normalized)
      ? "Moving & Delivery"
      : value;

  return {
    ...category,
    name,
    value,
    description: typeof category.description === "string" ? category.description.trim() : "",
    dedupeKey: name.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim(),
  };
};

export const readCategories = (payload) => {
  const data = payload?.data || payload;
  const categories = Array.isArray(data)
    ? data
    : data?.categories || data?.items || data?.results || [];
  const uniqueCategories = new Map();

  categories
    .filter((category) => category && category.is_active !== false)
    .map(normalizeCategory)
    .filter(Boolean)
    .forEach((category) => {
      const current = uniqueCategories.get(category.dedupeKey);
      const categoryIsCanonical = category.value.toLowerCase() === category.name.toLowerCase();
      const currentIsCanonical = current?.value.toLowerCase() === current?.name.toLowerCase();
      if (!current || (categoryIsCanonical && !currentIsCanonical)) {
        uniqueCategories.set(category.dedupeKey, category);
      }
    });

  return [...uniqueCategories.values()].sort((a, b) =>
    String(a.name).localeCompare(String(b.name), undefined, { sensitivity: "base" })
  );
};

const SERVICE_IMAGES = [
  { match: /plumb|pipe|drain|water/i, src: "https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?auto=format&fit=crop&w=900&q=80" },
  { match: /electric|wiring|solar/i, src: "https://images.unsplash.com/photo-1621905251918-48416bd8575a?auto=format&fit=crop&w=900&q=80" },
  { match: /clean|laundry|housekeep/i, src: "https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=900&q=80" },
  { match: /paint|decor/i, src: "https://images.unsplash.com/photo-1562259949-e8e7689d7828?auto=format&fit=crop&w=900&q=80" },
  { match: /carpent|wood|furniture|joiner/i, src: "https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=900&q=80" },
  { match: /garden|landscap|lawn/i, src: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=900&q=80" },
  { match: /mov|deliver|transport/i, src: "https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?auto=format&fit=crop&w=900&q=80" },
  { match: /appliance|refriger|air.?condition|\bac\b|repair/i, src: "https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=900&q=80" },
];

export const getServiceImage = (category) => {
  const providedImage = category?.image_url || category?.image || category?.photo_url || category?.cover_image;
  if (typeof providedImage === "string" && providedImage.trim()) return providedImage.trim();
  return SERVICE_IMAGES.find(({ match }) => match.test(category?.name || ""))?.src ||
    "https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=900&q=80";
};
