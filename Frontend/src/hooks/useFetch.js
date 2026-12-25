import { useEffect, useEffectEvent, useState } from "react";
import { getErrorMessage } from "../utils/errors.js";

// key badalne pe dobara fetch hota hai aur purani request cancel ho jaati hai
export const useFetch = (key, fetcher) => {
  const [version, setVersion] = useState(0);
  const [result, setResult] = useState({ requestId: null, data: null, error: null });
  const requestId = `${key}#${version}`;
  const load = useEffectEvent((signal) => fetcher(signal));

  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setResult({ requestId, data, error: null });
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setResult({ requestId, data: null, error: getErrorMessage(error) });
        }
      });
    return () => controller.abort();
  }, [requestId]);

  return {
    data: result.data,
    error: result.error,
    loading: result.requestId !== requestId,
    reload: () => setVersion((v) => v + 1),
    setData: (data) => setResult((prev) => ({ ...prev, data })),
  };
};
