const money = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });
const dateFormat = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" });

export const formatMoney = (value) => money.format(value);
export const formatDate = (value) => dateFormat.format(new Date(value));
export const toDateInput = (value) => new Date(value).toISOString().slice(0, 10);
