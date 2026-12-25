const MAX_LIMIT = 100;

const toPositiveInt = (value, fallback) => {
  const number = Number.parseInt(value, 10);
  return number > 0 ? number : fallback;
};

export const getPagination = (query, defaultLimit = 10) => {
  const page = toPositiveInt(query.page, 1);
  const limit = Math.min(toPositiveInt(query.limit, defaultLimit), MAX_LIMIT);
  return { page, limit, skip: (page - 1) * limit };
};

// User ka search text regex ki tarah na chale
export const toSearchRegex = (text) => ({
  $regex: String(text).slice(0, 100).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
  $options: "i",
});
