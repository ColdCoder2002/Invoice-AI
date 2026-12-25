import { useState } from "react";
import { aiApi } from "../../api/ai.api.js";
import { useAction } from "../../hooks/useAction.js";
import Button from "../ui/Button.jsx";
import { Card } from "../ui/Page.jsx";

const InvoiceSummary = ({ invoiceId }) => {
  const [result, setResult] = useState(null);
  const { running, run } = useAction();

  return (
    <Card className="p-4 text-sm">
      <h2 className="font-semibold">AI summary</h2>
      {result ? (
        <>
          <p className="mt-2">{result.summary}</p>
          <p className="mt-2 text-muted">Next step: {result.nextStep}</p>
        </>
      ) : (
        <Button
          variant="secondary"
          className="mt-3"
          loading={running === "summary"}
          onClick={() => run("summary", async () => setResult(await aiApi.summary(invoiceId)))}
        >
          Summarise invoice
        </Button>
      )}
    </Card>
  );
};

export default InvoiceSummary;
