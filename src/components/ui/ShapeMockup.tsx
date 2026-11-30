/**
 * ShapeMockup.tsx
 * Geometric placeholder for images (TypeScript).
 */

import React from 'react';
import { ShapeColor, ShapeVariant } from '../../types/portfolio';
import './ShapeMockup.css';

export interface ShapeMockupProps {
  width?: string | number;
  height?: string | number;
  shape?: ShapeVariant;
  color?: ShapeColor;
  label?: string;
  style?: React.CSSProperties;
  className?: string;
}

export default function ShapeMockup({
  width = '100%',
  height = '100%',
  shape = 'rect',
  color = 'smoke',
  label = 'image',
  style = {},
  className = '',
}: ShapeMockupProps) {
  return (
    <div
      className={`shape-mockup shape-mockup--${shape} shape-mockup--${color} ${className}`}
      style={{ width, height, ...style }}
      aria-label={`Placeholder: ${label}`}
      role="img"
    >
      <div className="shape-mockup__inner">
        <span className="shape-mockup__label">{label}</span>
      </div>
    </div>
  );
}
