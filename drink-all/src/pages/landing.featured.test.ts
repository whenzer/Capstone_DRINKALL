import { describe, it, expect } from 'vitest';
import { normalizeProduct } from '../types/product';

interface RawP {
  _id: string;
  name: string;
  price: number;
  meta?: { category?: string; subcategory?: string; collection?: string; tags?: string[] };
  rating?: number;
  stock?: number;
  isFeatured?: boolean;
  featuredRank?: number | null;
  measurement?: any;
}

// Replicate the ordering logic applied in LandingPage: prefer featured, sort by featuredRank then rating
function orderFeatured(list: any[]) {
  const normalized = list.map(p => normalizeProduct(p));
  const featuredSorted = normalized.filter(p => p.isFeatured).sort((a,b) => {
    const ar = (typeof a.featuredRank === 'number' ? a.featuredRank : 999);
    const br = (typeof b.featuredRank === 'number' ? b.featuredRank : 999);
    if (ar !== br) return ar - br;
    return (b.rating || 0) - (a.rating || 0);
  });
  const need = 5;
  if (featuredSorted.length >= need) return featuredSorted.slice(0, need);
  const nonFeatured = normalized.filter(p => !p.isFeatured).sort((a,b) => (b.rating || 0) - (a.rating || 0));
  return [...featuredSorted, ...nonFeatured].slice(0, need);
}

describe('LandingPage featured ordering', () => {
  it('sorts featured products by featuredRank asc then rating', () => {
    const raw: RawP[] = [
      { _id:'1', name:'A', price:10, rating:4.4, isFeatured:true, featuredRank:3, meta:{ category:'spirits'} },
      { _id:'2', name:'B', price:10, rating:4.9, isFeatured:true, featuredRank:1, meta:{ category:'spirits'} },
      { _id:'3', name:'C', price:10, rating:4.8, isFeatured:true, featuredRank:2, meta:{ category:'spirits'} },
      { _id:'4', name:'D', price:10, rating:4.7, meta:{ category:'spirits'} },
      { _id:'5', name:'E', price:10, rating:4.6, meta:{ category:'spirits'} },
    ];
    const ordered = orderFeatured(raw);
  expect(ordered.map(p => p._id)).toEqual(['2','3','1','4','5']);
  });

  it('falls back to rating ordering when no featured', () => {
    const raw: RawP[] = [
      { _id:'1', name:'A', price:10, rating:4.4, meta:{ category:'spirits'} },
      { _id:'2', name:'B', price:10, rating:4.9, meta:{ category:'spirits'} },
      { _id:'3', name:'C', price:10, rating:4.8, meta:{ category:'spirits'} },
      { _id:'4', name:'D', price:10, rating:4.7, meta:{ category:'spirits'} },
      { _id:'5', name:'E', price:10, rating:4.6, meta:{ category:'spirits'} },
    ];
    const ordered = orderFeatured(raw);
    expect(ordered.map(p => p._id)).toEqual(['2','3','4','5','1']);
  });

  it('handles missing featuredRank by pushing later ranks', () => {
    const raw: RawP[] = [
      { _id:'1', name:'A', price:10, rating:4.4, isFeatured:true, featuredRank:null, meta:{ category:'spirits'} },
      { _id:'2', name:'B', price:10, rating:4.9, isFeatured:true, featuredRank:1, meta:{ category:'spirits'} },
      { _id:'3', name:'C', price:10, rating:4.8, isFeatured:true, meta:{ category:'spirits'} },
      { _id:'4', name:'D', price:10, rating:4.7, meta:{ category:'spirits'} },
      { _id:'5', name:'E', price:10, rating:4.6, meta:{ category:'spirits'} },
    ];
    const ordered = orderFeatured(raw);
    // Items with explicit rank come first, then those without treated as 999 maintaining rating order
  expect(ordered.map(p => p._id)).toEqual(['2','3','1','4','5']);
  });
});
