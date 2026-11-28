import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiFetch, getCachedData, setCachedData } from '../services/api';
import type { SectionStylesData, SectionStyleConfig, TypographyElementStyle } from '../types';

export function useSectionStyles() {
  const { data, isLoading, error, refetch } = useQuery<SectionStylesData>({
    queryKey: ['section-styles'],
    queryFn: async () => {
      const res = await apiFetch<SectionStylesData>('/pages/section-styles');
      setCachedData('section-styles', res);
      return res;
    },
    initialData: () => getCachedData<SectionStylesData>('section-styles'),
    staleTime: 10 * 1000,
    refetchOnMount: true,
  });

  const getSectionStyle = (pageId: string, sectionId: string): SectionStyleConfig | undefined => {
    return data?.styles?.[pageId]?.[sectionId];
  };

  const getSectionBgStyle = (style?: SectionStyleConfig): React.CSSProperties => {
    if (!style?.background) return {};
    const css: React.CSSProperties = {};

    if (style.background.is_transparent) {
      css.backgroundColor = 'transparent';
    } else if (style.background.color) {
      css.backgroundColor = style.background.color;
    }

    if (style.background.image_url) {
      css.backgroundImage = `url('${encodeURI(style.background.image_url)}')`;
      css.backgroundSize = style.background.image_size || 'cover';
      css.backgroundPosition = style.background.image_position || 'center';
      css.backgroundRepeat = style.background.image_repeat || 'no-repeat';
      if (style.background.image_attachment && style.background.image_attachment !== 'scroll') {
        css.backgroundAttachment = style.background.image_attachment;
      }
    }

    return css;
  };

  const getTypographyStyle = (element?: TypographyElementStyle): React.CSSProperties => {
    if (!element) return {};
    const styles: React.CSSProperties = {};
    if (element.color) {
      styles.color = element.color;
    }
    if (element.size) {
      styles.fontSize = element.size;
    }
    return styles;
  };

  return {
    styles: data?.styles || {},
    getSectionStyle,
    getSectionBgStyle,
    getTypographyStyle,
    isLoading,
    error,
    refetch,
  };
}
