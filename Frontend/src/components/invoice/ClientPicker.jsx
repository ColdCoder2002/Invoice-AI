import { useState } from "react";
import { Link } from "react-router-dom";
import { useClients } from "../../hooks/useClients.js";
import Field from "../ui/Field.jsx";
import SearchBox from "../ui/SearchBox.jsx";

const LIMIT = 50;

const ClientPicker = ({ selected, onSelect }) => {
  const [search, setSearch] = useState("");
  const { data, error } = useClients({ limit: LIMIT, search });
  const clients = data?.clients ?? [];
  // Chuna hua client search result mein na ho tab bhi dikhna chahiye
  const options = selected && !clients.some((c) => c._id === selected._id) ? [selected, ...clients] : clients;

  if (data && !search && options.length === 0) {
    return (
      <p className="text-sm">
        You have no clients yet.{" "}
        <Link to="/clients" className="font-semibold underline decoration-accent decoration-2 underline-offset-4">
          Add a client
        </Link>{" "}
        first.
      </p>
    );
  }

  return (
    <div className="space-y-2">
      <Field
        as="select"
        label="Client"
        required
        value={selected?._id ?? ""}
        onChange={(event) => onSelect(options.find((c) => c._id === event.target.value) ?? null)}
        hint={error ?? undefined}
      >
        <option value="">Select a client</option>
        {options.map((client) => (
          <option key={client._id} value={client._id}>
            {client.name}
          </option>
        ))}
      </Field>
      {(search || data?.total > LIMIT) && <SearchBox label="Find a client" value={search} onSearch={setSearch} />}
    </div>
  );
};

export default ClientPicker;
