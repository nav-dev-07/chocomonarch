import Image from "next/image";

/** The café's own cut-out photo of a menu item. The name is always beside it, so the alt text is empty. */
export function Photo({ id, sizes, className, eager }: { id: string; sizes: string; className?: string; eager?: boolean }) {
  return (
    <span className={className ? `photo ${className}` : "photo"}>
      <Image src={`/dishes/${id}.webp`} alt="" fill sizes={sizes} loading={eager ? "eager" : "lazy"} draggable={false} />
    </span>
  );
}
