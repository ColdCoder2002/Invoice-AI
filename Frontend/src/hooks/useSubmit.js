import { useState } from "react";
import { getErrorMessage } from "../utils/errors.js";

// Form submit ka common flow: loading, error, double-click guard
export const useSubmit = (action) => {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (event) => {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await action(Object.fromEntries(new FormData(event.target)));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return { busy, error, submit };
};
