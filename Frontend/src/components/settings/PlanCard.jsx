import { settingsApi } from "../../api/settings.api.js";
import { useAction } from "../../hooks/useAction.js";
import { useFetch } from "../../hooks/useFetch.js";
import { formatDate, formatMoney } from "../../utils/format.js";
import Button from "../ui/Button.jsx";
import { Card } from "../ui/Page.jsx";
import { ErrorState, SkeletonRows } from "../ui/States.jsx";

const PlanCard = ({ canUpgrade }) => {
  const { data: billing, error, reload } = useFetch("billing", settingsApi.billing);
  const { running, run } = useAction();

  if (error) return <Card><ErrorState message={error} onRetry={reload} /></Card>;
  if (!billing) return <Card><SkeletonRows rows={2} /></Card>;

  const isPro = billing.plan === "pro";
  const upgrade = () =>
    run("upgrade", async () => {
      const { url } = await settingsApi.upgrade();
      window.location.assign(url);
    });

  return (
    <Card className="p-4">
      <h2 className="font-semibold">Plan: {isPro ? "Pro" : "Free"}</h2>
      {isPro ? (
        <p className="mt-1 text-sm text-muted">
          Unlimited invoices and AI tools.
          {billing.planExpiresAt && ` Active until ${formatDate(billing.planExpiresAt)}.`}
        </p>
      ) : (
        <>
          <p className="mt-1 text-sm text-muted">
            {billing.invoicesUsed} of {billing.invoiceLimit} invoices used this month.
          </p>
          <progress
            aria-label="Invoices used this month"
            value={billing.invoicesUsed}
            max={billing.invoiceLimit}
            className="mt-3 h-2 w-full appearance-none overflow-hidden rounded-full [&::-moz-progress-bar]:bg-brand [&::-webkit-progress-bar]:bg-line [&::-webkit-progress-value]:bg-brand"
          />
          <p className="mt-3 text-sm">
            Pro gives you unlimited invoices and AI reminders for {formatMoney(billing.proPrice)} per 30 days.
          </p>
        </>
      )}
      {canUpgrade && (
        <Button className="mt-4" variant={isPro ? "secondary" : "primary"} loading={running === "upgrade"} onClick={upgrade}>
          {isPro ? "Add 30 days" : "Upgrade to Pro"}
        </Button>
      )}
    </Card>
  );
};

export default PlanCard;
