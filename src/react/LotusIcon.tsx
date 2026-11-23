'use client';

import * as React from 'react';
import type { ImageProps } from '../core/types';
import { useAdapter } from './adapter';

export interface LotusIconProps {
  /**
   * Path to the lotus mark. Defaults to the packaged asset
   * (`/lotus.png`); override to point at your own file.
   */
  src?: string;
  /**
   * Alternate-ink twin of `src` (typically the dark-ink artwork). When set,
   * both images render and the HOST picks which one is visible — see
   * `inkClassName` and the `--lotus-footer-logo-ink` hook.
   */
  darkSrc?: string;
  /**
   * Class applied to the wrapper to select which of the two artworks shows.
   * The library does not infer this from light/dark classes: a host may be
   * red, navy or anything else and still choose either ink.
   */
  inkClassName?: string;
  /** Accessible label. Default "Lotus". */
  alt?: string;
  /** Extra class(es) appended to `.lotus-icon`. */
  className?: string;
  width?: number;
  height?: number;
  /** Inline style applied to the wrapper (e.g. a theme-dependent filter). */
  style?: React.CSSProperties;
}

/**
 * The lotus mark. Renders an <img> through the adapter (so a Next host gets
 * `next/image`) rather than inlining SVG paths — the artwork lives in a real
 * asset the consumer ships. Styling lives in `.lotus-icon` (core
 * components.css). With `darkSrc`, two images render and `inkClassName`
 * selects which is visible.
 */
export function LotusIcon({
  src = '/lotus.png',
  darkSrc,
  inkClassName = '',
  alt = 'Lotus',
  className = '',
  width = 64,
  height = 64,
  style,
}: LotusIconProps) {
  const { Image } = useAdapter();
  const ImageComponent = Image as React.ComponentType<ImageProps>;

  return (
    <span className={`lotus-icon ${inkClassName} ${className}`.trim()} style={style}>
      {darkSrc ? (
        // Label only one of the two so the mark is not announced twice.
        <ImageComponent
          src={darkSrc}
          alt={alt}
          width={width}
          height={height}
          className="lotus-footer-logo-dark"
        />
      ) : null}
      <ImageComponent
        src={src}
        alt={darkSrc ? '' : alt}
        width={width}
        height={height}
        className={darkSrc ? 'lotus-footer-logo-light' : undefined}
      />
    </span>
  );
}

export default LotusIcon;
