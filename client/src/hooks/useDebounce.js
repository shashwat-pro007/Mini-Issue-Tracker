import { useEffect, useState } from "react";

/**
 * Delays a fast-changing value (the search box) so we do not hit the API on
 * every keystroke.
 */
export default function useDebounce(value, delay = 350) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}
