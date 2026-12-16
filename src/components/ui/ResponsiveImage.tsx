import type { ImgHTMLAttributes } from "react";
import { responsiveImageAttributes, type ImageQuality } from "../../lib/photo-assets";
import { styleAttr } from "@/lib/jsx-helpers";

type ImgAttrs = Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "width" | "height" | "style" | "srcSet">;

interface Props extends ImgAttrs {
  src: string;
  width: number;
  height: number;
  widths?: number[];
  quality?: ImageQuality;
  /** Precomputed srcset (overrides the generated one). */
  srcset?: string;
  /** Lower-case alias of fetchPriority (HTML attribute spelling). */
  fetchpriority?: "high" | "low" | "auto";
  style?: string | Record<string, string | number | undefined> | null;
  /** Mark true for above-the-fold LCP hero images to set loading="eager" & fetchpriority="high" */
  priority?: boolean;
  /** Opt-in blur placeholder background for opaque photos only (never enable on transparent cutouts) */
  placeholder?: boolean;
  [dataAttribute: `data-${string}`]: unknown;
}

/** <img> (or <picture> with AVIF) using the pre-generated R2 responsive variants. */
export default async function ResponsiveImage(props: Props) {
  const {
    src,
    width,
    height,
    widths,
    sizes,
    quality,
    srcset,
    priority = false,
    placeholder = false,
    loading = priority ? "eager" : "lazy",
    fetchpriority,
    fetchPriority = fetchpriority ?? (priority ? "high" : undefined),
    decoding = "async",
    style,
    ...attributes
  } = props;
  void quality;

  const image = await responsiveImageAttributes(src, { width, height, widths, sizes: sizes ?? undefined });
  const { avifSrcSet, blurDataURL, srcset: generatedSrcset, ...imgAttrs } = image;
  const placeholderStyle = placeholder && blurDataURL
    ? { backgroundImage: `url('${blurDataURL}')`, backgroundSize: "cover", backgroundPosition: "center" }
    : undefined;
  const mergedStyle = placeholderStyle ? { ...placeholderStyle, ...styleAttr(style) } : styleAttr(style);

  const img = (
    <img
      {...attributes}
      {...imgAttrs}
      srcSet={srcset ?? generatedSrcset}
      loading={loading}
      fetchPriority={fetchPriority}
      decoding={decoding}
      style={mergedStyle}
    />
  );
  if (!avifSrcSet) return img;
  return (
    <picture>
      <source type="image/avif" srcSet={avifSrcSet} sizes={imgAttrs.sizes} />
      {img}
    </picture>
  );
}
