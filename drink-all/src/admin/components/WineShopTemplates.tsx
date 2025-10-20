import type { SectionTemplate } from './SectionTemplates';

export const wineShopTemplates: SectionTemplate[] = [
  // Hero Banner Section
  {
    id: 'wine-hero',
    name: 'Wine Hero Banner',
    description: 'Large hero section with background image and call-to-action',
    icon: '🍷',
    defaultProps: {
      height: 720,
      background: {
        mode: 'color',
        color: '#1a1a1a',
        image: null
      },
      components: [
        {
          id: `hero_${Date.now()}`,
          type: 'hero-banner',
          props: {
            height: 720,
            title: 'The Best Reasons for Wines',
            subtitle: 'Premium Selection from World-Class Wineries',
            titleSize: 64,
            subtitleSize: 24,
            contentMaxWidth: 1000,
            overlay: true,
            overlayColor: 'rgba(0,0,0,0.4)'
          }
        },
        {
          id: `cta_${Date.now()}`,
          type: 'button',
          props: {
            text: 'Shop Now',
            backgroundColor: '#8b0000',
            fontSize: 18,
            paddingY: 16,
            paddingX: 32
          },
          layout: {
            posMode: 'absolute',
            x: 50,
            y: 65,
            align: 'center'
          }
        }
      ]
    }
  },
  // Featured Categories Section
  {
    id: 'wine-categories',
    name: 'Wine Categories',
    description: 'Grid of featured wine categories with images',
    icon: '🏷️',
    defaultProps: {
      height: 500,
      background: {
        mode: 'color',
        color: '#ffffff'
      },
      layout: {
        type: 'grid',
        gridColumns: 3,
        gap: 24,
        padding: { top: 48, right: 24, bottom: 48, left: 24 },
        containerWidth: 'contained'
      },
      components: [
        {
          id: `cat1_${Date.now()}`,
          type: 'product-card',
          props: {
            showImage: true,
            title: 'Wine Tasting',
            showPrice: false,
            buttonText: 'Learn More',
            backgroundColor: '#f8f8f8'
          }
        },
        {
          id: `cat2_${Date.now()}`,
          type: 'product-card',
          props: {
            showImage: true,
            title: 'Budget Bubbles',
            showPrice: false,
            buttonText: 'Shop Now',
            backgroundColor: '#f8f8f8'
          }
        },
        {
          id: `cat3_${Date.now()}`,
          type: 'product-card',
          props: {
            showImage: true,
            title: 'Classic Range',
            showPrice: false,
            buttonText: 'Explore',
            backgroundColor: '#f8f8f8'
          }
        }
      ]
    }
  },
  // Best Sellers Section
  {
    id: 'wine-bestsellers',
    name: 'Best Sellers',
    description: 'Grid of best-selling wines',
    icon: '⭐',
    defaultProps: {
      height: 600,
      background: {
        mode: 'color',
        color: '#f9f9f9'
      },
      layout: {
        type: 'flex',
        direction: 'vertical',
        gap: 32,
        padding: { top: 64, right: 24, bottom: 64, left: 24 },
        containerWidth: 'contained'
      },
      components: [
        {
          id: `title_${Date.now()}`,
          type: 'text',
          props: {
            text: 'Best Sellers',
            variant: 'h2',
            size: 36,
            align: 'center',
            weight: '600'
          }
        },
        {
          id: `products_${Date.now()}`,
          type: 'container',
          props: {
            layout: {
              type: 'grid',
              gridColumns: 4,
              gap: 24
            }
          },
          children: [
            {
              id: `prod1_${Date.now()}`,
              type: 'product-card',
              props: {
                showImage: true,
                showPrice: true,
                showButton: true
              }
            },
            {
              id: `prod2_${Date.now()}`,
              type: 'product-card',
              props: {
                showImage: true,
                showPrice: true,
                showButton: true
              }
            },
            {
              id: `prod3_${Date.now()}`,
              type: 'product-card',
              props: {
                showImage: true,
                showPrice: true,
                showButton: true
              }
            },
            {
              id: `prod4_${Date.now()}`,
              type: 'product-card',
              props: {
                showImage: true,
                showPrice: true,
                showButton: true
              }
            }
          ]
        }
      ]
    }
  },
  // Winery Tour Section
  {
    id: 'wine-tour',
    name: 'Winery Tour',
    description: 'Promotional section for winery tours',
    icon: '🏰',
    defaultProps: {
      height: 500,
      background: {
        mode: 'color',
        color: '#2a0f1f'
      },
      layout: {
        type: 'flex',
        direction: 'row',
        gap: 48,
        padding: { top: 48, right: 24, bottom: 48, left: 24 },
        containerWidth: 'contained',
        justifyContent: 'center',
        alignItems: 'center'
      },
      components: [
        {
          id: `tour_image_${Date.now()}`,
          type: 'image',
          props: {
            size: 'large',
            fit: 'cover'
          }
        },
        {
          id: `tour_content_${Date.now()}`,
          type: 'container',
          props: {
            layout: {
              type: 'flex',
              direction: 'vertical',
              gap: 24
            }
          },
          children: [
            {
              id: `tour_title_${Date.now()}`,
              type: 'text',
              props: {
                text: 'Winery Signature Tour',
                variant: 'h2',
                color: '#ffffff',
                size: 36,
                weight: '600'
              }
            },
            {
              id: `tour_desc_${Date.now()}`,
              type: 'text',
              props: {
                text: 'Experience the art of winemaking with our exclusive guided tours.',
                color: '#ffffff',
                size: 18
              }
            },
            {
              id: `tour_button_${Date.now()}`,
              type: 'button',
              props: {
                text: 'Book Now',
                backgroundColor: '#8b0000',
                fontSize: 16,
                paddingY: 12,
                paddingX: 24
              }
            }
          ]
        }
      ]
    }
  },
  // The Gospel of the Grape Section
  {
    id: 'wine-story',
    name: 'Wine Story',
    description: 'Brand story section with statistics',
    icon: '📖',
    defaultProps: {
      height: 400,
      background: {
        mode: 'color',
        color: '#ffffff'
      },
      layout: {
        type: 'flex',
        direction: 'vertical',
        gap: 32,
        padding: { top: 64, right: 24, bottom: 64, left: 24 },
        containerWidth: 'contained'
      },
      components: [
        {
          id: `story_title_${Date.now()}`,
          type: 'text',
          props: {
            text: 'The Gospel of the Grape',
            variant: 'h2',
            size: 36,
            align: 'center',
            weight: '600'
          }
        },
        {
          id: `stats_${Date.now()}`,
          type: 'container',
          props: {
            layout: {
              type: 'grid',
              gridColumns: 4,
              gap: 24
            }
          },
          children: [
            {
              id: `stat1_${Date.now()}`,
              type: 'feature-box',
              props: {
                title: '150+',
                description: 'Premium Wines',
                showIcon: true,
                iconBackground: '#f9e6e6'
              }
            },
            {
              id: `stat2_${Date.now()}`,
              type: 'feature-box',
              props: {
                title: '30+',
                description: 'Years Experience',
                showIcon: true,
                iconBackground: '#e6f9e6'
              }
            },
            {
              id: `stat3_${Date.now()}`,
              type: 'feature-box',
              props: {
                title: '50+',
                description: 'Wine Regions',
                showIcon: true,
                iconBackground: '#e6e6f9'
              }
            },
            {
              id: `stat4_${Date.now()}`,
              type: 'feature-box',
              props: {
                title: '1000+',
                description: 'Happy Customers',
                showIcon: true,
                iconBackground: '#f9f9e6'
              }
            }
          ]
        }
      ]
    }
  }
];