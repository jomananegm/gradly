import { image } from "@/lib/assets";

interface Props { src: string; alt: string; sizes?: string; className?: string; priority?: boolean; style?: React.CSSProperties }
/** Responsive WebP with real dimensions, so nothing jumps while loading. */
export function Img({ src, alt, sizes = "100vw", className, priority, style }: Props) {
  const i = image(src);
  return <img src={i.src} srcSet={i.srcSet} sizes={sizes} width={i.width} height={i.height} alt={alt} className={className} style={style}
    loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : undefined} decoding="async" draggable={false} />;
}
