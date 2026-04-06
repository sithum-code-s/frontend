import React from 'react';
import { CATEGORIES, type DealCategoryType } from '../../../features/Deals/enums/deals.enum';

export type ExploreTabId = 'all' | DealCategoryType;

export const SORT_OPTIONS = ['Best match', 'Price: Low to High', 'Price: High to Low', 'Most Dates'] as const;
export type ExploreSortOption = (typeof SORT_OPTIONS)[number];

export const EXPLORE_TABS: Array<{
  id: ExploreTabId;
  label: string;
  icon: React.ReactNode;
}> = [
  {
    id: 'all',
    label: 'All Deals',
    icon: React.createElement(
      'svg',
      {
        viewBox: '0 0 24 24',
        className: 'w-3.5 h-3.5',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 2.5,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
      },
      React.createElement('rect', { x: 3, y: 3, width: 7, height: 7 }),
      React.createElement('rect', { x: 14, y: 3, width: 7, height: 7 }),
      React.createElement('rect', { x: 14, y: 14, width: 7, height: 7 }),
      React.createElement('rect', { x: 3, y: 14, width: 7, height: 7 })
    ),
  },
  ...CATEGORIES.map((cat) => ({
    id: cat.value as DealCategoryType,
    label: cat.label,
    icon: React.createElement(
      'svg',
      {
        viewBox: '0 0 24 24',
        className: 'w-3.5 h-3.5',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 2.5,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
      },
      React.createElement('path', { d: 'M3 12h18M3 6h12M3 18h8' })
    ),
  })),
];