import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import Home from './pages/Home.jsx';
import Staffing from './pages/Staffing.jsx';
import SapExpertise from './pages/SapExpertise.jsx';
import SapModule from './pages/SapModule.jsx';
import ItExpertise from './pages/ItExpertise.jsx';
import Employers from './pages/Employers.jsx';
import Vendors from './pages/Vendors.jsx';
import Jobs from './pages/Jobs.jsx';
import JobDetail from './pages/JobDetail.jsx';
import SubmitResume from './pages/SubmitResume.jsx';
import Careers from './pages/Careers.jsx';
import Services from './pages/Services.jsx';
import ServiceDetail from './pages/ServiceDetail.jsx';
import Training from './pages/Training.jsx';
import About from './pages/About.jsx';
import Insights from './pages/Insights.jsx';
import Article from './pages/Article.jsx';
import Contact from './pages/Contact.jsx';
import { Privacy, Terms } from './pages/Legal.jsx';
import NotFound from './pages/NotFound.jsx';

export default function App() {
  return (
    <Routes>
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
