import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatMoney } from "../../utils/format.js";

const compact = new Intl.NumberFormat("en-IN", { notation: "compact", maximumFractionDigits: 1 });
const monthLabel = (key) =>
  new Date(`${key}-01T00:00:00Z`).toLocaleDateString("en-IN", { month: "short", timeZone: "UTC" });

const RevenueChart = ({ data }) => (
  <div className="h-64">
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke="#e2e0d8" />
        <XAxis dataKey="month" tickFormatter={monthLabel} tickLine={false} axisLine={false} fontSize={12} />
        <YAxis tickFormatter={(value) => compact.format(value)} tickLine={false} axisLine={false} fontSize={12} width={48} />
        <Tooltip
          cursor={{ fill: "#f6f5f1" }}
          labelFormatter={monthLabel}
          formatter={(value) => [formatMoney(value), "Received"]}
        />
        <Bar dataKey="amount" fill="#0f5c4d" radius={[4, 4, 0, 0]} maxBarSize={44} />
      </BarChart>
    </ResponsiveContainer>
  </div>
);

export default RevenueChart;
