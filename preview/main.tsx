import { createRoot } from "react-dom/client";
import { Suspense, lazy, useRef } from "react";
import "../src/app/globals.css";
import { PageEnter } from "@/components/PageEnter";
import { Shell } from "@/components/Shell";
import { getProduct } from "@/data/products";
import { getCategory, getCollection, getFaculty, getMajor } from "@/data/taxonomy";
import { policies } from "@/data/content";
import { HomeView } from "@/views/Home";
import { usePathname, useSearchParams } from "next/navigation";
const IdeasView = lazy(() => import("@/views/Ideas").then((m) => ({ default: m.IdeasView })));
const ShopView = lazy(() => import("@/views/Shop").then((m) => ({ default: m.ShopView })));
const ProductView = lazy(() => import("@/views/Product").then((m) => ({ default: m.ProductView })));
const CustomizeView = lazy(() => import("@/views/Customize").then((m) => ({ default: m.CustomizeView })));
const FacultiesView = lazy(() => import("@/views/Faculty").then((m) => ({ default: m.FacultiesView })));
const FacultyView = lazy(() => import("@/views/Faculty").then((m) => ({ default: m.FacultyView })));
const MajorView = lazy(() => import("@/views/Faculty").then((m) => ({ default: m.MajorView })));
const CollectionView = lazy(() => import("@/views/Collections").then((m) => ({ default: m.CollectionView })));
const CollectionsView = lazy(() => import("@/views/Collections").then((m) => ({ default: m.CollectionsView })));
const LookbookView = lazy(() => import("@/views/Lookbook").then((m) => ({ default: m.LookbookView })));
const BatchView = lazy(() => import("@/views/Batch").then((m) => ({ default: m.BatchView })));
const OrderView = lazy(() => import("@/views/Order").then((m) => ({ default: m.OrderView })));
const AboutView = lazy(() => import("@/views/Info").then((m) => ({ default: m.AboutView })));
const ContactView = lazy(() => import("@/views/Info").then((m) => ({ default: m.ContactView })));
const FaqView = lazy(() => import("@/views/Info").then((m) => ({ default: m.FaqView })));
const NotFoundView = lazy(() => import("@/views/Info").then((m) => ({ default: m.NotFoundView })));
const PolicyView = lazy(() => import("@/views/Info").then((m) => ({ default: m.PolicyView })));
const SizeGuideView = lazy(() => import("@/views/Info").then((m) => ({ default: m.SizeGuideView })));
const FittingRoomView = lazy(() => import("@/views/FittingRoom").then((m) => ({ default: m.FittingRoomView })));
function route(path: string) {
  const [a, b, c] = path.slice(1).split("/");
  if (!a) return <HomeView />;
  if (a === "shop") return b ? (getCategory(b) ? <ShopView category={getCategory(b)!.slug} /> : <NotFoundView />) : <ShopView />;
  if (a === "product" && getProduct(b)) return <ProductView slug={b} />;
  if (a === "customize") return <CustomizeView />;
  if (a === "faculty") return c ? (getMajor(b, c) ? <MajorView faculty={b} major={c} /> : <NotFoundView />) : b ? (getFaculty(b) ? <FacultyView slug={b} /> : <NotFoundView />) : <FacultiesView />;
  if (a === "collections") return b ? (getCollection(b) ? <CollectionView slug={b} /> : <NotFoundView />) : <CollectionsView />;
  const pages: Record<string, React.ReactNode> = { "fitting-room": <FittingRoomView />, ideas: <IdeasView />, lookbook: <LookbookView />, batch: <BatchView />, order: <OrderView />, about: <AboutView />, "size-guide": <SizeGuideView />, faq: <FaqView />, contact: <ContactView /> };
  if (pages[a]) return pages[a];
  if (a in policies) return <PolicyView id={a as keyof typeof policies} />;
  return <NotFoundView />;
}
function App() {
  const path = usePathname(), q = useSearchParams().toString();
  const start = useRef(path); const moved = useRef(false); if (path !== start.current) moved.current = true;
  return <Shell><PageEnter key={path + "?" + q} first={!moved.current}><Suspense fallback={<div className="min-h-screen" />}>{route(path)}</Suspense></PageEnter></Shell>;
}
createRoot(document.getElementById("root")!).render(<App />);
