import { createRoot } from "react-dom/client";
import { useRef } from "react";
import "../src/app/globals.css";
import { PageEnter } from "@/components/PageEnter";
import { Shell } from "@/components/Shell";
import { getProduct } from "@/data/products";
import { getCategory, getCollection, getFaculty, getMajor } from "@/data/taxonomy";
import { policies } from "@/data/content";
import { HomeView } from "@/views/Home";
import { ShopView } from "@/views/Shop";
import { ProductView } from "@/views/Product";
import { CustomizeView } from "@/views/Customize";
import { FacultiesView, FacultyView, MajorView } from "@/views/Faculty";
import { CollectionView, CollectionsView } from "@/views/Collections";
import { LookbookView } from "@/views/Lookbook";
import { BatchView } from "@/views/Batch";
import { OrderView } from "@/views/Order";
import { AboutView, ContactView, FaqView, NotFoundView, PolicyView, SizeGuideView } from "@/views/Info";
import { usePathname, useSearchParams } from "next/navigation";
function route(path: string) {
  const [a, b, c] = path.slice(1).split("/");
  if (!a) return <HomeView />;
  if (a === "shop") return b ? (getCategory(b) ? <ShopView category={getCategory(b)!.slug} /> : <NotFoundView />) : <ShopView />;
  if (a === "product" && getProduct(b)) return <ProductView slug={b} />;
  if (a === "customize") return <CustomizeView />;
  if (a === "faculty") return c ? (getMajor(b, c) ? <MajorView faculty={b} major={c} /> : <NotFoundView />) : b ? (getFaculty(b) ? <FacultyView slug={b} /> : <NotFoundView />) : <FacultiesView />;
  if (a === "collections") return b ? (getCollection(b) ? <CollectionView slug={b} /> : <NotFoundView />) : <CollectionsView />;
  const pages: Record<string, React.ReactNode> = { lookbook: <LookbookView />, batch: <BatchView />, order: <OrderView />, about: <AboutView />, "size-guide": <SizeGuideView />, faq: <FaqView />, contact: <ContactView /> };
  if (pages[a]) return pages[a];
  if (a in policies) return <PolicyView id={a as keyof typeof policies} />;
  return <NotFoundView />;
}
function App() {
  const path = usePathname(), q = useSearchParams().toString();
  const start = useRef(path); const moved = useRef(false); if (path !== start.current) moved.current = true;
  return <Shell><PageEnter key={path + "?" + q} first={!moved.current}>{route(path)}</PageEnter></Shell>;
}
createRoot(document.getElementById("root")!).render(<App />);
