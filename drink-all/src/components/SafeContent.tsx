import React, { useEffect, useRef } from 'react';
import DOMPurify from 'dompurify';
import { useProducts } from '../utils/productContext';

interface Props { html: string; inlineProducts?: boolean }

const SafeContent: React.FC<Props> = ({ html, inlineProducts = true }) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const { productMap } = useProducts() || { productMap: {} };

  useEffect(() => {
    if (!ref.current) return;
    ref.current.innerHTML = DOMPurify.sanitize(html || '');
    if (!inlineProducts) return;
    // Replace product placeholders like [[product:_id]] or product names
    Object.keys(productMap || {}).forEach((id) => {
      const p = productMap[id];
      if (!p || !p.name) return;
      const regex = new RegExp(`\\b${p.name.replace(/[.*+?^${}()|[\\]\\]/g, '\\$&')}\\b`, 'gi');
      const walker = document.createTreeWalker(ref.current as Node, NodeFilter.SHOW_TEXT, null as any);
      const nodes: Text[] = [];
      while (walker.nextNode()) nodes.push(walker.currentNode as Text);
      nodes.forEach((node) => {
        if (!regex.test(node.nodeValue || '')) return;
        const parts = (node.nodeValue || '').split(regex);
        const matches = (node.nodeValue || '').match(regex);
        const frag = document.createDocumentFragment();
        for (let i = 0; i < parts.length; i++) {
          frag.appendChild(document.createTextNode(parts[i]));
          if (matches && matches[i]) {
            const a = document.createElement('a');
            // Prefer linking to product-specific shop URL, include product id when available
            const pid = p._id || p.id || id;
            a.href = `/shop?product=${encodeURIComponent(pid)}&modal=1`;
            a.textContent = matches[i];
            a.className = 'inline-product-link';
            a.setAttribute('data-product-id', String(pid));
            // When clicked, dispatch a window-level event so pages can open product modal directly
            a.addEventListener('click', (ev) => {
              try {
                ev.preventDefault();
                window.dispatchEvent(new CustomEvent('openProductModal', { detail: { productId: pid } }));
              } catch (err) {
                // fallback to normal navigation
                // do nothing, allow href
              }
            });
            frag.appendChild(a);
          }
        }
        node.parentNode?.replaceChild(frag, node);
      });
    });
  }, [html, productMap, inlineProducts]);

  return <div ref={ref} className="safe-content" />;
};

export default SafeContent;
