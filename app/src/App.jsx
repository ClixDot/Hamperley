import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useNavigate } from 'react-router-dom';
import { SiteProvider } from './components/SiteContext.jsx';
import Layout from './components/Layout.jsx';
import Page from './pages/Page.jsx';
import Shop from './pages/Shop.jsx';
import Product from './pages/Product.jsx';
import { useContentVersion } from './content/store.js';
import { connectPreview } from './content/preview.js';

function Site() {
  useContentVersion(); // redraw when the dashboard preview sends new content
  const navigate = useNavigate();
  useEffect(() => connectPreview(navigate), []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <SiteProvider>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Page path="/" />} />
          <Route path="shop" element={<Shop />} />
          <Route path="shop/:slug" element={<Product />} />
          <Route path="*" element={<Page />} />
        </Route>
      </Routes>
    </SiteProvider>
  );
}

/* Home, Shop (with /shop/:slug product detail), About, and any pages added in the dashboard. */
export default function App() {
  return <BrowserRouter><Site /></BrowserRouter>;
}
