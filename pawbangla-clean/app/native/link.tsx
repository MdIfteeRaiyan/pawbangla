import type { AnchorHTMLAttributes } from "react";

// Vinext's client Link handler does not navigate from the built Worker in the
// current pinned version. A normal anchor preserves URL, history and refresh
// behavior until the framework route transition can be verified end to end.
export default function Link(props: AnchorHTMLAttributes<HTMLAnchorElement>) {
  return <a {...props} />;
}
