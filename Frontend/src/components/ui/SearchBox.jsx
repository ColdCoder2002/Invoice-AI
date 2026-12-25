import { useEffect, useEffectEvent, useState } from "react";
import { useDebounce } from "../../hooks/useDebounce.js";
import Field from "./Field.jsx";

const SearchBox = ({ label, value, onSearch }) => {
  const [text, setText] = useState(value);
  const debounced = useDebounce(text.trim());

  const search = useEffectEvent((next) => {
    if (next !== value) onSearch(next);
  });
  useEffect(() => search(debounced), [debounced]);

  return (
    <Field
      label={label}
      hideLabel
      type="search"
      placeholder={label}
      value={text}
      onChange={(event) => setText(event.target.value)}
      className="min-w-0 flex-1"
    />
  );
};

export default SearchBox;
