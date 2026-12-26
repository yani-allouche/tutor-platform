import Image from "next/image";

export function BrandMark({ size = 36 }: { size?: number }) {
  return <Image src="/lessonpip.svg" alt="" width={size} height={size} unoptimized />;
}
