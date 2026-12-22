"use client";

const DIGITS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];

export function RollingDigit({ digit }: { digit: string }) {
  const numeric = Number(digit);
  const isDigit = digit.length === 1 && digit >= "0" && digit <= "9" && !Number.isNaN(numeric);

  if (!isDigit) {
    return (
      <span
        className="inline-flex items-center justify-center"
        style={{ height: "1.2em", lineHeight: "1.2em", padding: "0 0.04em" }}
        aria-hidden="true"
      >
        {digit}
      </span>
    );
  }

  return (
    <span
      className="relative inline-block overflow-hidden align-bottom tabular-nums"
      style={{
        height: "1.2em",
        lineHeight: "1.2em",
        width: "0.65em",
      }}
      aria-hidden="true"
    >
      <span
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: "12em",
          transform: `translate3d(0, -${numeric * 10}%, 0)`,
          transition: "transform 300ms cubic-bezier(0.22, 1, 0.36, 1)",
          willChange: "transform",
        }}
      >
        {DIGITS.map((d) => (
          <span
            key={d}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              height: "1.2em",
              lineHeight: "1.2em",
            }}
          >
            {d}
          </span>
        ))}
      </span>
    </span>
  );
}

export function RollingClockDigits({
  value,
  className = "",
}: {
  value: string | number;
  className?: string;
}) {
  const str = String(value);
  const chars = str.split("");
  return (
    <span
      className={`inline-flex items-center leading-none tabular-nums ${className}`}
      aria-label={str}
    >
      {chars.map((ch, idx) => {
        const placeFromRight = chars.length - 1 - idx;
        return <RollingDigit key={`pos-${placeFromRight}`} digit={ch} />;
      })}
    </span>
  );
}
