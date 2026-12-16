interface Props {
  id: string;
  imageUrl: string;
  alt: string;
  photoNumber?: number;
  width: number;
  height: number;
  srcset?: string;
  avifSrcSet?: string;
  sizes?: string;
  eager?: boolean;
}
import { styleAttr } from "@/lib/jsx-helpers";
import "./PixelFlipPhoto.styles.css";

export default function PixelFlipPhoto(props: Props & { children?: React.ReactNode }) {
// Static photo card. The tap-to-flip "photo notes" back side was removed site-wide.
const { id, imageUrl, alt, photoNumber, width, height, srcset, avifSrcSet, sizes, eager = false } = props;
const aspectStyle = `aspect-ratio: ${width} / ${height};`;

  return (
    <><figure id={id} className="pixel-photo" data-pixel-photo="" data-eager={eager ? "true" : undefined} data-aspect={String(height / Math.max(1, width))} data-order={String(photoNumber ?? 0)} tabIndex={-1} data-scope-i3hoh7vl="">
  <span className="pixel-photo__shadow" aria-hidden="true" data-scope-i3hoh7vl="" />
  <span className="pixel-photo__front" style={styleAttr(aspectStyle)} data-scope-i3hoh7vl="">
    {avifSrcSet ? (
      <picture data-scope-i3hoh7vl="">
        <source type="image/avif" srcSet={avifSrcSet} sizes={sizes} data-scope-i3hoh7vl="" />
        <img src={imageUrl} srcSet={srcset} sizes={sizes} alt={alt} width={width} height={height} loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : "auto"} decoding="async" draggable="false" data-scope-i3hoh7vl="" />
      </picture>
    ) : (
      <img src={imageUrl} srcSet={srcset} sizes={sizes} alt={alt} width={width} height={height} loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : "auto"} decoding="async" draggable="false" data-scope-i3hoh7vl="" />
    )}
  </span>
</figure></>
  );
}
