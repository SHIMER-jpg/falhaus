import Image from "next/image";

const ASPECT = 999 / 241; // intrinsic width/height of the source PNG

type Props = {
  /** Visual height in pixels. Width is computed from the aspect ratio. */
  height?: number;
  /** Use white (for dark backgrounds) instead of black. */
  invert?: boolean;
  className?: string;
  priority?: boolean;
};

/**
 * Falhaus wordmark — uses the official typography PNG. The source file is
 * blue, so we apply `brightness-0` to render it as black, plus `invert` for
 * use over dark backgrounds.
 */
export function Wordmark({ height = 22, invert = false, className = "", priority }: Props) {
  return (
    <Image
      src="/fallhaus-typography.png"
      alt="Falhaus"
      width={Math.round(height * ASPECT)}
      height={height}
      priority={priority}
      className={`${invert ? "brightness-0 invert" : "brightness-0"} ${className}`}
    />
  );
}
