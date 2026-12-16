import { Newsletter } from "./Newsletter";
export function Join() {
  return <section className="bg-ivory"><div className="gutter grid gap-7 py-16 lg:grid-cols-[1.3fr_1fr] lg:items-center lg:py-24"><div><h2 className="display-lg">Be first to know</h2><p className="mt-3 max-w-[44ch]">We message you when a new faculty or a new drop opens.</p></div><Newsletter /></div></section>;
}
