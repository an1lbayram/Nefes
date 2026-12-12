import { OG_SIZE, ogAlt, ogImage } from "@/components/og/OgImage";

export const alt = ogAlt("en");
export const size = OG_SIZE;
export const contentType = "image/png";

export default function OpengraphImage() {
  return ogImage("en");
}
