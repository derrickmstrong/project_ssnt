import React from 'react';
import './App.css';

import { HashRouter as Router, Route, Routes } from 'react-router-dom';

import { ContentProvider } from './data/ContentContext';

import Nav from './components/Nav';
import Footer from './components/Footer';

import Home from './components/views/Home';
import MeetSam from './components/views/MeetSam';
import FullMenu from './components/views/FullMenu';
import Order from './components/views/Order';
import Gallery from './components/views/Gallery';
import ThankYou from './components/views/ThankYou';

function App() {
  return (
    <ContentProvider>
      <Router>
        <main role='main' className='App'>
          <header>
            <Nav />
            <Routes>
              <Route path='/thankyou' element={<ThankYou />} />
              <Route path='/gallery' element={<Gallery />} />
              <Route path='/order' element={<Order />} />
              <Route path='/full-menu' element={<FullMenu />} />
              <Route path='/meet-sam' element={<MeetSam />} />
              <Route path='*' element={<Home />} />
            </Routes>
          </header>
          <Footer />
        </main>
      </Router>
    </ContentProvider>
  );
}

export default App;
