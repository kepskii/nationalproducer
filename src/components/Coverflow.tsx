import React, { useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import { coverflowStyle } from '../utils/coverflow';

/**
 * Carousel ala "cover flow": kartu di tengah besar dan tegak, dua kartu di kiri/kanannya
 * mengecil, miring (3D), dan agak redup. Digeser dengan swipe/scroll, panah, atau keyboard.
 */

export interface CoverflowProps<T> {
  items: T[];
  /** indeks kartu yang sedang di tengah */
  index: number;
  onIndexChange: (i: number) => void;
  /** dipanggil saat kartu yang sedang di tengah diketuk */
  onActivate?: (i: number) => void;
  renderItem: (item: T, i: number, focused: boolean) => React.ReactNode;
  getKey: (item: T) => string;
  /** lebar kartu (CSS), mis. 'min(66vw, 250px)' */
  itemWidth?: string;
  ariaLabel?: string;
}

export function Coverflow<T>({
  items,
  index,
  onIndexChange,
  onActivate,
  renderItem,
  getKey,
  itemWidth = 'min(66vw, 250px)',
  ariaLabel,
}: CoverflowProps<T>) {
  const boxRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const raf = useRef(0);
  const lastIndex = useRef(index);
  const scrollingByCode = useRef(false);

  const apply = useCallback(() => {
    const box = boxRef.current;
    if (!box) return;
    const mid = box.scrollLeft + box.clientWidth / 2;
    let best = 0;
    let bestD = Infinity;
    itemRefs.current.forEach((el, i) => {
      if (!el) return;
      const center = el.offsetLeft + el.offsetWidth / 2;
      const d = (center - mid) / el.offsetWidth;
      const st = coverflowStyle(d);
      el.style.transform = st.transform;
      el.style.opacity = String(st.opacity);
      el.style.zIndex = String(st.zIndex);
      el.style.filter = st.filter;
      if (Math.abs(d) < bestD) {
        bestD = Math.abs(d);
        best = i;
      }
    });
    if (best !== lastIndex.current && !scrollingByCode.current) {
      lastIndex.current = best;
      onIndexChange(best);
    }
  }, [onIndexChange]);

  const scrollToIndex = useCallback((i: number, smooth: boolean) => {
    const box = boxRef.current;
    const el = itemRefs.current[i];
    if (!box || !el) return;
    scrollingByCode.current = true;
    box.scrollTo({ left: el.offsetLeft + el.offsetWidth / 2 - box.clientWidth / 2, behavior: smooth ? 'smooth' : 'auto' });
    window.setTimeout(() => {
      scrollingByCode.current = false;
    }, smooth ? 450 : 50);
  }, []);

  // posisi awal tanpa animasi + gaya 3D pertama
  useLayoutEffect(() => {
    scrollToIndex(index, false);
    apply();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items.length]);

  // indeks diubah dari luar (mis. hasil pencarian): geser ke sana
  useEffect(() => {
    if (index !== lastIndex.current) {
      lastIndex.current = index;
      scrollToIndex(index, true);
    }
  }, [index, scrollToIndex]);

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const go = (delta: number) => {
    const next = Math.min(items.length - 1, Math.max(0, lastIndex.current + delta));
    lastIndex.current = next;
    onIndexChange(next);
    scrollToIndex(next, true);
  };

  return (
    <div className="cfw" style={{ ['--cf-w' as string]: itemWidth }}>
      <style>{CSS}</style>
      <div
        ref={boxRef}
        className="cfw-box"
        role="listbox"
        aria-label={ariaLabel}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') {
            e.preventDefault();
            go(1);
          } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            go(-1);
          } else if ((e.key === 'Enter' || e.key === ' ') && onActivate) {
            e.preventDefault();
            onActivate(lastIndex.current);
          }
        }}
        onScroll={() => {
          cancelAnimationFrame(raf.current);
          raf.current = requestAnimationFrame(apply);
        }}
      >
        {items.map((item, i) => (
          <div
            key={getKey(item)}
            ref={(el) => {
              itemRefs.current[i] = el;
            }}
            className="cfw-item"
            role="option"
            aria-selected={i === index}
            onClick={() => {
              if (i === lastIndex.current) onActivate?.(i);
              else {
                lastIndex.current = i;
                onIndexChange(i);
                scrollToIndex(i, true);
              }
            }}
          >
            {renderItem(item, i, i === index)}
          </div>
        ))}
      </div>
      {items.length > 1 && (
        <>
          <button type="button" className="cfw-arrow l" aria-label="Previous" onClick={() => go(-1)} disabled={index <= 0}>
            ‹
          </button>
          <button
            type="button"
            className="cfw-arrow r"
            aria-label="Next"
            onClick={() => go(1)}
            disabled={index >= items.length - 1}
          >
            ›
          </button>
        </>
      )}
    </div>
  );
}

const CSS = `
.cfw{position:relative}
.cfw-box{display:flex;overflow-x:auto;overflow-y:hidden;scroll-snap-type:x mandatory;padding:18px calc(50% - var(--cf-w)/2) 22px;-webkit-overflow-scrolling:touch;scrollbar-width:none;outline:none;overscroll-behavior-x:contain}
.cfw-box::-webkit-scrollbar{display:none}
.cfw-item{flex:0 0 var(--cf-w);scroll-snap-align:center;will-change:transform,opacity;transition:filter .2s;cursor:pointer;-webkit-tap-highlight-color:transparent}
.cfw-arrow{position:absolute;top:44%;width:34px;height:34px;border-radius:9999px;border:1px solid rgba(255,213,74,.7);background:rgba(20,8,38,.72);color:#ffe9a8;font-size:22px;line-height:1;display:none;align-items:center;justify-content:center;z-index:200}
.cfw-arrow.l{left:2px}.cfw-arrow.r{right:2px}
.cfw-arrow:disabled{opacity:.3}
@media (hover:hover) and (pointer:fine){.cfw-arrow{display:flex}}
`;
