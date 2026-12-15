import type { AnchorHTMLAttributes } from "react";
import { enc, push } from "./navigation";
export default function Link({ href, onClick, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  return <a {...rest} href={enc(href.split("?")[0] || "/")} onClick={(e) => { onClick?.(e); if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); push(href); }} />;
}
