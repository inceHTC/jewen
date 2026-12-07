import Link from "next/link";

export function Logo({ light = false, size = "md" }: { light?: boolean; size?: "md" | "lg" }) {
  return (
    <Link
      href="/"
      aria-label="Jewen ana sayfa"
      className={`inline-flex flex-col items-center leading-none ${light ? "text-white" : "text-cocoa-deep"}`}
    >
      <span
        className={`font-display font-normal tracking-[0.26em] ${size === "lg" ? "text-5xl" : "text-[1.65rem] sm:text-[2rem]"}`}
        style={{ marginRight: "-0.26em" }}
      >
        JEWEN
      </span>
    </Link>
  );
}
