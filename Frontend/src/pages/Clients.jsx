import { Plus } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";
import { clientApi } from "../api/client.api.js";
import ClientModal from "../components/client/ClientModal.jsx";
import Avatar from "../components/ui/Avatar.jsx";
import Button from "../components/ui/Button.jsx";
import ConfirmDialog from "../components/ui/ConfirmDialog.jsx";
import { Card, PageHeader } from "../components/ui/Page.jsx";
import Pagination from "../components/ui/Pagination.jsx";
import SearchBox from "../components/ui/SearchBox.jsx";
import { EmptyState, ErrorState, SkeletonRows } from "../components/ui/States.jsx";
import { useClients } from "../hooks/useClients.js";
import { useListParams } from "../hooks/useListParams.js";
import { useRole } from "../hooks/useRole.js";

const Clients = () => {
  const { page, search, update } = useListParams();
  const { data, error, loading, reload } = useClients({ page, search });
  const { isOwner, canWrite } = useRole();
  const [dialog, setDialog] = useState(null); // { type: "form" | "delete", client? }
  const closeDialog = () => setDialog(null);

  const addButton = canWrite && (
    <Button icon={Plus} onClick={() => setDialog({ type: "form" })}>
      Add client
    </Button>
  );

  return (
    <>
      <PageHeader title="Clients">{addButton}</PageHeader>
      <Card>
        <div className="flex border-b border-line p-3">
          <SearchBox label="Search name, email or GSTIN" value={search} onSearch={(next) => update({ search: next })} />
        </div>

        {error && <ErrorState message={error} onRetry={reload} />}
        {!error && !data && <SkeletonRows />}
        {data?.clients.length === 0 &&
          (search ? (
            <EmptyState title="No matching clients" message="Try a different search." />
          ) : (
            <EmptyState title="No clients yet" message="Add the people or companies you bill." action={addButton} />
          ))}
        {data?.clients.length > 0 && (
          <ul aria-busy={loading} className={`divide-y divide-line ${loading ? "opacity-60" : ""}`}>
            {data.clients.map((client) => (
              <li key={client._id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3 text-sm">
                <Avatar name={client.name} />
                <div className="min-w-0 flex-1 basis-40">
                  <p className="truncate font-medium">{client.name}</p>
                  <p className="truncate text-muted">{client.email}</p>
                </div>
                <p className="hidden w-44 text-muted lg:block">{client.gstin}</p>
                <p className="hidden w-28 text-muted sm:block">{client.phone}</p>
                {isOwner && (
                  <div className="flex">
                    <Button variant="ghost" className="px-3" onClick={() => setDialog({ type: "form", client })}>
                      Edit
                    </Button>
                    <Button variant="ghost" className="px-3" onClick={() => setDialog({ type: "delete", client })}>
                      Delete
                    </Button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
        {data && <Pagination page={page} totalPages={data.totalPages} onChange={(next) => update({ page: next })} />}
      </Card>

      {dialog?.type === "form" && <ClientModal client={dialog.client} onSaved={reload} onClose={closeDialog} />}
      {dialog?.type === "delete" && (
        <ConfirmDialog
          title={`Delete ${dialog.client.name}?`}
          message="Existing invoices for this client stay as they are."
          confirmLabel="Delete client"
          onConfirm={async () => {
            await clientApi.remove(dialog.client._id);
            toast.success("Client deleted");
            reload();
          }}
          onClose={closeDialog}
        />
      )}
    </>
  );
};

export default Clients;
