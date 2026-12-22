export function BrandMark({
  className = "h-8 w-auto",
  variant = "onLight",
}: {
  className?: string;
  variant?: "onLight" | "onDark" | "light" | "dark";
}) {
  // Backward-compatible mapping: old "light" meant on dark header, new explicit "onDark" / "onLight"
  const needsPlate = variant === "onDark" || variant === "light";

  if (needsPlate) {
    return (
      <span
        translate="no"
        className="inline-flex shrink-0 items-center rounded-md bg-white px-2.5 py-1 shadow-xs ring-1 ring-black/5"
      >
        <img
          src="/images/logo-geosirkul.png"
          alt="GeoSirkul"
          width={140}
          height={48}
          decoding="async"
          className={className}
        />
      </span>
    );
  }

  return (
    <img
      src="/images/logo-geosirkul.png"
      alt="GeoSirkul"
      translate="no"
      width={140}
      height={48}
      decoding="async"
      className={className}
    />
  );
}
