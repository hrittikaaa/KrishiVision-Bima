'use client';

import type { CSSProperties } from 'react';
import { useT } from '@/i18n';
import { AI_LABEL, type Img } from '@/data/images';

interface AiImageProps {
  img: Img;
  className?: string;
  style?: CSSProperties;
  imgStyle?: CSSProperties;
  /** 'full' shows "AI-generated illustration"; 'compact' shows "AI" on thumbnails; 'none' leaves the caption to a parent. */
  tag?: 'full' | 'compact' | 'none';
  priority?: boolean;
}

/** An image from the prototype's generated set. Always has alt text and, by default, the AI-illustration label. */
export function AiImage({ img, className = '', style, imgStyle, tag = 'full' }: AiImageProps) {
  const t = useT();
  return (
    <span className={`rel ovh ${className}`} style={{ display: 'block', ...style }}>
      <img src={img.src} alt={t(img.alt)} className="block h-full w-full object-cover" style={imgStyle} draggable={false} />
      {img.generated && tag !== 'none' && (
        <span className={`ai-tag ${tag === 'compact' ? 'ai-tag-c' : ''}`} aria-hidden={tag === 'compact'}>
          {tag === 'compact' ? t('AI') : t(AI_LABEL)}
        </span>
      )}
    </span>
  );
}
