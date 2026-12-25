import { useState } from "react";
import toast from "react-hot-toast";
import { settingsApi } from "../../api/settings.api.js";
import { useFetch } from "../../hooks/useFetch.js";
import { useSubmit } from "../../hooks/useSubmit.js";
import { copyText } from "../../utils/browser.js";
import Button from "../ui/Button.jsx";
import ConfirmDialog from "../ui/ConfirmDialog.jsx";
import Field from "../ui/Field.jsx";
import FormError from "../ui/FormError.jsx";
import { Card } from "../ui/Page.jsx";
import { ErrorState, SkeletonRows } from "../ui/States.jsx";

const Row = ({ title, detail, children }) => (
  <li className="flex items-center justify-between gap-3 py-2 text-sm">
    <div className="min-w-0">
      <p className="truncate font-medium">{title}</p>
      <p className="truncate text-muted">{detail}</p>
    </div>
    {children}
  </li>
);

const TeamCard = () => {
  const { data, error: loadError, reload } = useFetch("team", settingsApi.team);
  const [inviteUrl, setInviteUrl] = useState("");
  const [dialog, setDialog] = useState(null); // { title, message, confirmLabel, onConfirm }

  const { busy, error, submit } = useSubmit(async (form) => {
    const result = await settingsApi.invite(form);
    setInviteUrl(result.inviteUrl);
    toast.success(result.emailSent ? `Invite sent to ${form.email}` : "Invite created. Share the link below.");
    reload();
  });

  if (loadError) return <Card><ErrorState message={loadError} onRetry={reload} /></Card>;
  if (!data) return <Card><SkeletonRows rows={3} /></Card>;

  const askRemove = (member) =>
    setDialog({
      title: `Remove ${member.name}?`,
      message: "Their account is deleted and they lose access immediately.",
      confirmLabel: "Remove member",
      onConfirm: async () => {
        await settingsApi.removeMember(member._id);
        reload();
      },
    });
  const askCancel = (invite) =>
    setDialog({
      title: "Cancel this invite?",
      message: `The link sent to ${invite.email} stops working.`,
      confirmLabel: "Cancel invite",
      onConfirm: async () => {
        await settingsApi.cancelInvite(invite._id);
        setInviteUrl("");
        reload();
      },
    });

  return (
    <Card className="p-4">
      <h2 className="font-semibold">Team</h2>
      <ul className="mt-2 divide-y divide-line">
        {data.members.map((member) => (
          <Row key={member._id} title={member.name} detail={`${member.email}, ${member.role}`}>
            {member.role !== "owner" && (
              <Button variant="ghost" onClick={() => askRemove(member)}>
                Remove
              </Button>
            )}
          </Row>
        ))}
        {data.invites.map((invite) => (
          <Row key={invite._id} title={invite.email} detail={`Invited as ${invite.role}`}>
            <Button variant="ghost" onClick={() => askCancel(invite)}>
              Cancel invite
            </Button>
          </Row>
        ))}
      </ul>

      <form onSubmit={submit} className="mt-4 space-y-3 border-t border-line pt-4">
        <FormError message={error} />
        <div className="flex flex-wrap items-end gap-2">
          <Field label="Invite by email" name="email" type="email" className="min-w-0 flex-1 basis-52" required />
          <Field as="select" label="Role" name="role" className="w-32">
            <option value="member">Member</option>
            <option value="viewer">Viewer</option>
          </Field>
          <Button type="submit" loading={busy}>
            Invite
          </Button>
        </div>
        <p className="text-xs text-muted">Members can create and send invoices. Viewers can only look.</p>
        {inviteUrl && (
          <Button variant="secondary" onClick={() => copyText(inviteUrl, "Invite link copied")}>
            Copy invite link
          </Button>
        )}
      </form>

      {dialog && <ConfirmDialog {...dialog} onClose={() => setDialog(null)} />}
    </Card>
  );
};

export default TeamCard;
