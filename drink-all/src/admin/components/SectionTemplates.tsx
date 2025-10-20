import React from 'react';
import { wineShopTemplates } from './WineShopTemplates';

export interface SectionTemplate {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  defaultProps: {
    background: { mode: 'color'|'image'; color?: string; image?: string|null };
    height: number;
    components: any[];
    layout?: any;
  };
}

// Pre-made section templates that look good out of the box
export const sectionTemplates: SectionTemplate[] = [
  ...wineShopTemplates,
  {
    id: 'hero',
    name: 'Hero Banner',
    description: 'Large banner with text and optional background image',
    icon: '🎯',
    defaultProps: {
      background: { mode: 'color', color: '#f5f5f5', image: null },
      height: 600,
      components: [
        {
          id: `text_${Date.now()}`,
          type: 'text',
          props: {
            text: 'Welcome to DrinkAll',
            variant: 'h1',
            color: '#111',
            size: 48,
            align: 'center',
            fontFamily: 'Inter'
          },
          layout: {
            posMode: 'normal',
            width: 100,
            widthUnit: '%',
            height: 0,
            heightUnit: 'auto',
            align: 'center'
          }
        },
        {
          id: `text_${Date.now() + 1}`,
          type: 'text',
          props: {
            text: 'Premium selection curated for you',
            variant: 'p',
            color: '#666',
            size: 20,
            align: 'center',
            fontFamily: 'Inter'
          },
          layout: {
            posMode: 'normal',
            width: 100,
            widthUnit: '%',
            height: 0,
            heightUnit: 'auto',
            align: 'center'
          }
        }
      ]
    }
  },
  {
    id: 'featured',
    name: 'Featured Products',
    description: 'Showcase your best products in a grid',
    icon: '🌟',
    defaultProps: {
      background: { mode: 'color', color: '#ffffff', image: null },
      height: 600,
      components: [
        {
          id: `text_${Date.now() + 2}`,
          type: 'text',
          props: {
            text: 'Featured Products',
            variant: 'h2',
            color: '#111',
            size: 36,
            align: 'center',
            fontFamily: 'Inter'
          },
          layout: {
            posMode: 'normal',
            width: 100,
            widthUnit: '%',
            height: 0,
            heightUnit: 'auto',
            align: 'center'
          }
        },
        {
          id: `products_${Date.now()}`,
          type: 'products',
          props: {
            source: 'featured',
            limit: 4
          },
          layout: {
            posMode: 'normal',
            width: 100,
            widthUnit: '%',
            height: 0,
            heightUnit: 'auto',
            align: 'center'
          }
        }
      ]
    }
  },
  {
    id: 'text-image',
    name: 'Text + Image',
    description: 'Text content alongside an image',
    icon: '📸',
    defaultProps: {
      background: { mode: 'color', color: '#ffffff', image: null },
      height: 500,
      components: [
        {
          id: `container_${Date.now()}`,
          type: 'container',
          props: {
            bgColor: 'transparent',
            padding: 24
          },
          layout: {
            posMode: 'normal',
            width: 100,
            widthUnit: '%',
            height: 0,
            heightUnit: 'auto',
            align: 'center'
          },
          children: [
            {
              id: `text_${Date.now() + 3}`,
              type: 'text',
              props: {
                text: 'Premium Quality',
                variant: 'h2',
                color: '#111',
                size: 36,
                align: 'left',
                fontFamily: 'Inter'
              },
              layout: {
                posMode: 'normal',
                width: 45,
                widthUnit: '%',
                height: 0,
                heightUnit: 'auto',
                align: 'left'
              }
            },
            {
              id: `text_${Date.now() + 4}`,
              type: 'text',
              props: {
                text: 'Discover our carefully curated selection of premium drinks.',
                variant: 'p',
                color: '#666',
                size: 18,
                align: 'left',
                fontFamily: 'Inter'
              },
              layout: {
                posMode: 'normal',
                width: 45,
                widthUnit: '%',
                height: 0,
                heightUnit: 'auto',
                align: 'left'
              }
            }
          ]
        },
        {
          id: `image_${Date.now()}`,
          type: 'image',
          props: {
            src: '',
            alt: 'Premium drinks',
            fit: 'cover'
          },
          layout: {
            posMode: 'absolute',
            x: 60,
            y: 10,
            width: 35,
            widthUnit: '%',
            height: 400,
            heightUnit: 'px',
            align: 'left'
          }
        }
      ]
    }
  },
  {
    id: 'category',
    name: 'Category Products',
    description: 'Show products from a specific category',
    icon: '📦',
    defaultProps: {
      background: { mode: 'color', color: '#f8f9fa', image: null },
      height: 600,
      components: [
        {
          id: `text_${Date.now() + 5}`,
          type: 'text',
          props: {
            text: 'Category Name',
            variant: 'h2',
            color: '#111',
            size: 36,
            align: 'center',
            fontFamily: 'Inter'
          },
          layout: {
            posMode: 'normal',
            width: 100,
            widthUnit: '%',
            height: 0,
            heightUnit: 'auto',
            align: 'center'
          }
        },
        {
          id: `products_${Date.now() + 1}`,
          type: 'products',
          props: {
            source: 'category',
            category: '',
            limit: 4
          },
          layout: {
            posMode: 'normal',
            width: 100,
            widthUnit: '%',
            height: 0,
            heightUnit: 'auto',
            align: 'center'
          }
        }
      ]
    }
  }
];