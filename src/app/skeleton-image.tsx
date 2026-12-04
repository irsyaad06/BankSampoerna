"use client";

import NextImage, { type ImageProps } from "next/image";
import { useState } from "react";

/** Keep the original image DOM and sizing so fill images and existing layouts stay intact. */
export default function SkeletonImage(props: ImageProps) {
  const source = typeof props.src === "string"
    ? props.src
    : "default" in props.src ? props.src.default.src : props.src.src;
  return <ImageWithSkeleton key={source} {...props} />;
}

function ImageWithSkeleton({ onLoad, onError, className, ...props }: ImageProps) {
  const [status, setStatus] = useState<"loading" | "loaded" | "error">("loading");

  return <NextImage
    {...props}
    className={["skeleton-image", className].filter(Boolean).join(" ")}
    data-image-state={status}
    aria-busy={status === "loading" || undefined}
    onLoad={(event) => {
      setStatus("loaded");
      onLoad?.(event);
    }}
    onError={(event) => {
      setStatus("error");
      onError?.(event);
    }}
  />;
}
