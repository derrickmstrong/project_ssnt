import React from 'react';

import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';

import { ContentProvider, useContent } from './data/ContentContext';

import Header from './components/site/Header';
import Footer from './components/site/Footer';
import OrderBar from './components/site/OrderBar';

import Home from './components/views/Home';
import MeetSam from './components/views/MeetSam';
import FullMenu from './components/views/FullMenu';
import Order from './components/views/Order';
import Gallery from './components/views/Gallery';
import Contact from './components/views/Contact';
import Faq from './components/views/Faq';
import NotFound from './components/views/NotFound';
import ThankYou from './components/views/ThankYou';

// Skip link for keyboard users. (A plain "#main" href would fight with the
// hash router, so this moves focus directly.)
const SkipLink = () => (
  <button
    type='button'
    className='sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground'
    onClick={() => document.getElementById('main')?.focus()}>
    Skip to content
  </button>
);

// Search and sharing tags, filled from Sanity (Site Settings). React hoists these
// into <head>. Social-share tags also live in index.html for crawlers that skip JavaScript.
const Seo = () => {
  const { settings } = useContent();
  const site = 'https://samsweetsandtreats.com';
  const sameAs = [settings.instagramUrl, settings.facebookUrl].filter(Boolean);
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Bakery',
    name: settings.businessName,
    description: settings.seoDescription,
    url: site,
    image: `${site}/assets/logo.png`,
    telephone: settings.phone || undefined,
    email: settings.email || undefined,
    sameAs: sameAs.length ? sameAs : undefined,
  };
  return (
    <>
      <meta name='description' content={settings.seoDescription} />
      <meta property='og:site_name' content={settings.businessName} />
      <meta property='og:description' content={settings.seoDescription} />
      <script type='application/ld+json'>{JSON.stringify(data)}</script>
    </>
  );
};

function App() {
  return (
    <ContentProvider>
      <Router>
        <div className='App flex min-h-screen flex-col'>
          <Seo />
          <SkipLink />
          <Header />
          <main id='main' tabIndex={-1} className='flex-1 outline-none'>
            <Routes>
              <Route path='/thankyou' element={<ThankYou />} />
              <Route path='/gallery' element={<Gallery />} />
              <Route path='/order' element={<Order />} />
              <Route path='/full-menu' element={<FullMenu />} />
              <Route path='/meet-sam' element={<MeetSam />} />
              <Route path='/faq' element={<Faq />} />
              <Route path='/contact' element={<Contact />} />
              <Route path='/' element={<Home />} />
              <Route path='*' element={<NotFound />} />
            </Routes>
          </main>
          <Footer />
          <OrderBar />
        </div>
      </Router>
    </ContentProvider>
  );
}

export default App;
