// NoSQL injection guard: "$gt" jaise operators aur "a.b" keys body se hata do.
// express-mongo-sanitize Express 5 pe kaam nahi karta kyunki req.query read-only hai.
const clean = (value) => {
  if (Array.isArray(value)) return value.map(clean);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value)
        .filter(([key]) => !key.startsWith("$") && !key.includes("."))
        .map(([key, nested]) => [key, clean(nested)]),
    );
  }
  return value;
};

export const sanitizeBody = (req, res, next) => {
  req.body = clean(req.body ?? {});
  next();
};
