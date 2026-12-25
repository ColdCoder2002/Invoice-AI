import { useSearchParams } from "react-router-dom";

// Filters URL mein rehte hain: refresh, back button aur link share sab kaam karta hai
export const useListParams = () => {
  const [params, setParams] = useSearchParams();

  const update = (changes) =>
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        if (!("page" in changes)) next.delete("page"); // filter badla to page 1
        for (const [key, value] of Object.entries(changes)) {
          if (value) next.set(key, value);
          else next.delete(key);
        }
        return next;
      },
      { replace: !("page" in changes) },
    );

  return {
    page: Math.max(Number.parseInt(params.get("page"), 10) || 1, 1),
    search: params.get("search") ?? "",
    status: params.get("status") ?? "",
    update,
  };
};
