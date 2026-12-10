import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { SiteProvider } from './components/SiteContext.jsx';
import Layout from './components/Layout.jsx';
import Home from './pages/Home.jsx';
import Shop from './pages/Shop.jsx';
import Product from './pages/Product.jsx';
import About from './pages/About.jsx';
import NotFound from './pages/NotFound.jsx';

/* Three main pages: Home, Shop (with /shop/:slug product detail), About. */
export default function App() {
  return (
    <BrowserRouter>
      <SiteProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="shop" element={<Shop />} />
            <Route path="shop/:slug" element={<Product />} />
            <Route path="about" element={<About />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </SiteProvider>
    </BrowserRouter>
  );
}
