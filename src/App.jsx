import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import Home from './pages/Home.jsx';
const Staffing = lazy(() => import('./pages/Staffing.jsx'));
const SapExpertise = lazy(() => import('./pages/SapExpertise.jsx'));
const SapModule = lazy(() => import('./pages/SapModule.jsx'));
const ItExpertise = lazy(() => import('./pages/ItExpertise.jsx'));
const Employers = lazy(() => import('./pages/Employers.jsx'));
const Vendors = lazy(() => import('./pages/Vendors.jsx'));
const Jobs = lazy(() => import('./pages/Jobs.jsx'));
const JobDetail = lazy(() => import('./pages/JobDetail.jsx'));
const SubmitResume = lazy(() => import('./pages/SubmitResume.jsx'));
const Careers = lazy(() => import('./pages/Careers.jsx'));
const Services = lazy(() => import('./pages/Services.jsx'));
const ServiceDetail = lazy(() => import('./pages/ServiceDetail.jsx'));
const Training = lazy(() => import('./pages/Training.jsx'));
const About = lazy(() => import('./pages/About.jsx'));
const Insights = lazy(() => import('./pages/Insights.jsx'));
const Article = lazy(() => import('./pages/Article.jsx'));
const Contact = lazy(() => import('./pages/Contact.jsx'));
const Privacy = lazy(() => import('./pages/Legal.jsx').then((m) => ({ default: m.Privacy })));
const Terms = lazy(() => import('./pages/Legal.jsx').then((m) => ({ default: m.Terms })));
const AdminApp = lazy(() => import('./admin/AdminApp.jsx'));
const NotFound = lazy(() => import('./pages/NotFound.jsx'));

export default function App() {
  return (
    <Routes>
      <Route path="admin/*" element={<Suspense fallback={<div className="adm-splash" role="status"><span className="sr-only">Loading admin…</span></div>}><AdminApp /></Suspense>} />
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="staffing" element={<Staffing />} />
        <Route path="expertise/sap" element={<SapExpertise />} />
        <Route path="expertise/sap/:slug" element={<SapModule />} />
        <Route path="expertise/:slug" element={<ItExpertise />} />
        <Route path="employers" element={<Employers />} />
        <Route path="vendors" element={<Vendors />} />
        <Route path="jobs" element={<Jobs />} />
        <Route path="jobs/:slug" element={<JobDetail />} />
        <Route path="submit-resume" element={<SubmitResume />} />
        <Route path="careers" element={<Careers />} />
        <Route path="services" element={<Services />} />
        <Route path="services/:slug" element={<ServiceDetail />} />
        <Route path="training" element={<Training />} />
        <Route path="about" element={<About />} />
        <Route path="insights" element={<Insights />} />
        <Route path="insights/:slug" element={<Article />} />
        <Route path="contact" element={<Contact />} />
        <Route path="privacy" element={<Privacy />} />
        <Route path="terms" element={<Terms />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
