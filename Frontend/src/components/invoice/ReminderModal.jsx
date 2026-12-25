import { useState } from "react";
import { aiApi } from "../../api/ai.api.js";
import { useAction } from "../../hooks/useAction.js";
import { copyText } from "../../utils/browser.js";
import Button from "../ui/Button.jsx";
import Field from "../ui/Field.jsx";
import FormError from "../ui/FormError.jsx";
import Modal from "../ui/Modal.jsx";

const ReminderModal = ({ invoice, onClose }) => {
  const [tone, setTone] = useState("friendly");
  const [draft, setDraft] = useState(null);
  const [error, setError] = useState("");
  const { running, run } = useAction(setError);

  const generate = () =>
    run("generate", async () => {
      setError("");
      setDraft(await aiApi.reminder(invoice._id, tone));
    });
  const edit = (field) => (event) => setDraft({ ...draft, [field]: event.target.value });
  const mailto =
    draft &&
    `mailto:${invoice.client.email}?subject=${encodeURIComponent(draft.subject)}&body=${encodeURIComponent(draft.body)}`;

  return (
    <Modal title="Write a payment reminder" onClose={onClose}>
      <div className="space-y-4">
        <FormError message={error} />
        <div className="flex items-end gap-2">
          <Field as="select" label="Tone" value={tone} onChange={(event) => setTone(event.target.value)} className="flex-1">
            <option value="friendly">Friendly</option>
            <option value="firm">Firm</option>
            <option value="urgent">Urgent</option>
          </Field>
          <Button variant={draft ? "secondary" : "primary"} loading={running === "generate"} onClick={generate}>
            {draft ? "Write again" : "Write reminder"}
          </Button>
        </div>
        {draft && (
          <>
            <Field label="Subject" value={draft.subject} onChange={edit("subject")} />
            <Field as="textarea" label="Message" rows={9} value={draft.body} onChange={edit("body")} />
            <p className="text-xs text-muted">Written by AI. Read it before you send it.</p>
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => copyText(`${draft.subject}\n\n${draft.body}`, "Reminder copied")}>
                Copy
              </Button>
              <a href={mailto} className="inline-flex min-h-10 items-center rounded-md bg-brand px-4 text-sm font-medium text-white hover:bg-brand-dark">
                Open in email
              </a>
            </div>
          </>
        )}
      </div>
    </Modal>
  );
};

export default ReminderModal;
