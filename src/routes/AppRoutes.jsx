import { Route, Routes } from 'react-router-dom';
import Layout from '@/components/layout/Layout';
import Home from '@/pages/Home';
import About from '@/pages/About';
import Services from '@/pages/Services';
import CaseStudies from '@/pages/CaseStudies';
import HowWeWork from '@/pages/HowWeWork';
import Creators from '@/pages/Creators';
import Contact from '@/pages/Contact';
import Terms from '@/company/Terms';
import Privacy from '@/company/Privacy';
import Refund from '@/company/Refund';
import NotFound from '@/pages/NotFound';

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="about" element={<About />} />
        <Route path="services" element={<Services />} />
        <Route path="services/:slug" element={<Services />} />
        {/* <Route path="case-studies" element={<CaseStudies />} /> */}
        <Route path="how-we-work" element={<HowWeWork />} />
        {/* <Route path="creators" element={<Creators />} /> */}
        <Route path="contact" element={<Contact />} />
        <Route path="terms-of-use" element={<Terms />} />
        <Route path="privacy-policy" element={<Privacy />} />
        <Route path="refund-policy" element={<Refund />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}