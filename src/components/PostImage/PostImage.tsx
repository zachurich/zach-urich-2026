import { readFileSync } from "node:fs";
import { join } from "node:path";
import Image from "next/image";
import { imageSize } from "image-size";

type Props = {
  src?: string;
  alt?: string;
  title?: string;
};

// Matches --max-container-width in globals.css
const SIZES = "(max-width: 768px) 100vw, 768px";

const LOCAL_PREFIX = "/images/";

/**
 * Renders MDX images. Local images (under /public/images) go through next/image,
 * with dimensions read from the file at build time. Images that have a
 * title get wrapped in a <figure> with the title as the caption.
 */
export const PostImage = ({ src = "", alt = "", title }: Props) => {
  let image: React.ReactNode;

  if (src.startsWith(LOCAL_PREFIX)) {
    // Keep the "public/images" literal inline so the build traces just that
    // folder; the files must exist on the server if a page revalidates.
    const file = join(
      process.cwd(),
      "public/images",
      src.slice(LOCAL_PREFIX.length),
    );
    const { width, height } = imageSize(readFileSync(file));
    image = (
      <Image src={src} alt={alt} width={width} height={height} sizes={SIZES} />
    );
  } else {
    // eslint-disable-next-line @next/next/no-img-element
    image = <img src={src} alt={alt} />;
  }

  if (!title) return image;

  return (
    <figure>
      {image}
      <figcaption>{title}</figcaption>
    </figure>
  );
};
