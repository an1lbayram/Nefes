import type { SVGProps } from "react";

const paths = {
  leaf: "M5 19c8 0 14-6 14-14C11 5 5 10 5 17v2Zm0 0c3-5 6-8 10-10",
  today: "M4 7h16M4 7v12h16V7M4 7l1-3h14l1 3M9 12h6",
  chart: "M4 20V10M10 20V4M16 20v-7M22 20H2",
  lifebuoy: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM6 6l3 3m6 6 3 3m0-12-3 3m-6 6-3 3",
  book: "M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5Zm0 14a2 2 0 0 1 2-2h13",
  settings: "M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6Zm8 3-2.1-.6-.6-1.5 1-2-1.6-1.6-2 1-1.5-.6L12.6 4h-1.2l-.6 2.1-1.5.6-2-1-1.6 1.6 1 2-.6 1.5L4 11.4v1.2l2.1.6.6 1.5-1 2 1.6 1.6 2-1 1.5.6.6 2.1h1.2l.6-2.1 1.5-.6 2 1 1.6-1.6-1-2 .6-1.5 2.1-.6Z",
  phone: "M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1Z",
  check: "m5 12 5 5 9-10",
  arrowUp: "M12 19V5m-6 6 6-6 6 6",
} as const;

export type IconName = keyof typeof paths;

export function Icon({ name, ...props }: { name: IconName } & SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <path d={paths[name]} />
    </svg>
  );
}
