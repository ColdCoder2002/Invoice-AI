import { useState } from "react";
import toast from "react-hot-toast";
import { getErrorMessage } from "../utils/errors.js";

// Button actions: kaunsa chal raha hai wo yaad rakho, error toast mein dikhao
export const useAction = () => {
  const [running, setRunning] = useState(null);

  const run = async (name, action) => {
    setRunning(name);
    try {
      await action();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setRunning(null);
    }
  };

  return { running, run };
};
