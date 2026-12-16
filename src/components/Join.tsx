import { Newsletter } from "./Newsletter";
export function Join() {
  return <section className="bg-ivory"><div className="gutter grid gap-7 py-16 lg:grid-cols-[1.3fr_1fr] lg:items-center lg:py-24"><div dir="rtl" className="lg:order-2"><h2 className="ar-lg">أول ما نفتح، هتعرف قبل الجروب</h2><p className="mt-3 max-w-[44ch]">رسالة واحدة لما Business تفتح، وواحدة لما كليتك تفتح. مش هنزهقك.</p></div><Newsletter /></div></section>;
}
