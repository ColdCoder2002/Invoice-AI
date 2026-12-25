import { useState } from "react";
import toast from "react-hot-toast";
import { getErrorMessage } from "../utils/errors.js";

// Button actions: kaunsa chal raha hai wo yaad rakho.
// Modal ke andar onError do, kyunki toast modal ke peeche chhup jaata hai
export const useAction = (onError = toast.error) => {
  const [running, setRunning] = useState(null);

  const run = async (name, action) => {
    setRunning(name);
    try {
      await action();
    } catch (error) {
      onError(getErrorMessage(error));
    } finally {
      setRunning(null);
    }
  };

  return { running, run };
};
