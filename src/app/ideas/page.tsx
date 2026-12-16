import { meta } from "@/lib/seo";
import { IdeasView } from "@/views/Ideas";
export const metadata = meta("Send your idea", "ارفع التصميم اللي في دماغك، اختار الألوان، وابعته لـ GRADLY على الواتساب.", "/ideas");
export default function Page() { return <IdeasView />; }
