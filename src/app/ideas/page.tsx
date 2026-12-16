import { meta } from "@/lib/seo";
import { IdeasView } from "@/views/Ideas";
export const metadata = meta("Send your idea", "Upload a design you like, pick your colours and send it to GRADLY on WhatsApp.", "/ideas");
export default function Page() { return <IdeasView />; }
