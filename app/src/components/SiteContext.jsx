import { createContext, useCallback, useContext, useMemo, useState } from 'react';

const SiteContext = createContext(null);

/**
 * Site-wide state: whether the intro loader has finished (`ready`),
 * and the overlays any page can open (order flow, product quick view, search, legal dialogs).
 */
export function SiteProvider({ children }) {
  const [ready, setReady] = useState(true); // no intro loader: pages animate in immediately
  const [order, setOrder] = useState(null); // { slug, preset }
  const [searchOpen, setSearchOpen] = useState(false);
  const [legal, setLegal] = useState(null); // 'privacy' | 'terms'
  const [quick, setQuick] = useState(null); // slug of the product shown in the quick-view pop-up

  const openOrder = useCallback((slug, preset = {}) => setOrder({ slug, preset, key: Date.now() }), []);
  const closeOrder = useCallback(() => setOrder(null), []);
  const openQuick = useCallback((slug) => setQuick(slug), []);
  const closeQuick = useCallback(() => setQuick(null), []);

  const value = useMemo(() => ({
    ready, setReady,
    order, openOrder, closeOrder,
    searchOpen, setSearchOpen,
    legal, setLegal,
    quick, openQuick, closeQuick
  }), [ready, order, openOrder, closeOrder, searchOpen, legal, quick, openQuick, closeQuick]);

  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}

export const useSite = () => useContext(SiteContext);
