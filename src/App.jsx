import React from 'react';

import { HashRouter as Router, Route, Routes } from 'react-router-dom';

import { ContentProvider } from './data/ContentContext';

import Header from './components/site/Header';
import Footer from './components/site/Footer';
import OrderBar from './components/site/OrderBar';

import Home from './components/views/Home';
import MeetSam from './components/views/MeetSam';
import FullMenu from './components/views/FullMenu';
import Order from './components/views/Order';
import Gallery from './components/views/Gallery';
import Contact from './components/views/Contact';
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

function App() {
  return (
    <ContentProvider>
      <Router>
        <div className='App'>
          <SkipLink />
          <Header />
          <main id='main' tabIndex={-1} className='outline-none'>
            <Routes>
              <Route path='/thankyou' element={<ThankYou />} />
              <Route path='/gallery' element={<Gallery />} />
              <Route path='/order' element={<Order />} />
              <Route path='/full-menu' element={<FullMenu />} />
              <Route path='/meet-sam' element={<MeetSam />} />
              <Route path='/contact' element={<Contact />} />
              <Route path='*' element={<Home />} />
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
