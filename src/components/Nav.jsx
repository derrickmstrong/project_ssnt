import React, { Fragment } from 'react';
import { Link } from 'react-router-dom';

import Specials from './Specials';
import PriceList from './PriceList';
import Paragraphs from './Paragraphs';
import { useContent, activeSpecials } from '../data/ContentContext';

const Nav = () => {
  const { settings, specials } = useContent();
  const hasSpecials = activeSpecials(specials).length > 0;
  return (
    <Fragment>
      <nav className='navbar navbar-expand-md navbar-dark fixed-top bg-dark'>
        <Link class='navbar-brand' to={'/'}>
          <img
            src={`${process.env.PUBLIC_URL}/assets/logo.png`}
            width='35px'
            alt=''
          />
        </Link>
        <Link className='navbar-brand' to={'/'}>
          {settings.businessName}
        </Link>
        <button
          className='navbar-toggler'
          type='button'
          data-toggle='collapse'
          data-target='#navbarCollapse'
          aria-controls='navbarCollapse'
          aria-expanded='false'
          aria-label='Toggle navigation'>
          <span className='navbar-toggler-icon'></span>
        </button>
        <div className='collapse navbar-collapse' id='navbarCollapse'>
          <ul className='navbar-nav mr-auto'>
            <li className='nav-item'>
              <Link className='nav-link' to={`meet-sam`}>
                Meet Sam
              </Link>
            </li>
            <li class='nav-item dropdown'>
              <Link
                class='nav-link dropdown-toggle'
                data-toggle='dropdown'
                to='/menu'
                role='button'
                aria-haspopup='true'
                aria-expanded='false'>
                Full Menu
              </Link>
              <div class='dropdown-menu'>
                <Link class='dropdown-item' to={`full-menu`}>
                  Desserts
                </Link>
                <div class='dropdown-divider'></div>
                <span
                  className='price-list dropdown-item'
                  to='/'
                  data-toggle='modal'
                  data-target='#pricelistModal'>
                  Price List
                </span>
                {hasSpecials ? (
                  <span
                    className='specials dropdown-item'
                    data-toggle='modal'
                    data-target='#specialsModal'>
                    Specials
                  </span>
                ) : null}
              </div>
            </li>
            <li className='nav-item'>
              <Link className='nav-link' to={`order`}>
                Order Now
              </Link>
            </li>
            <li className='nav-item'>
              <Link className='nav-link' to={`gallery`}>
                Gallery
              </Link>
            </li>

            <li className='nav-item'>
              <span
                className='nav-link contact'
                to='/'
                data-toggle='modal'
                data-target='#contactModal'>
                Contact
              </span>
            </li>
            <li>
              <span className='nav-link social-text'>
                <a
                  href={settings.facebookUrl}
                  target='_blank'
                  rel='noopener noreferrer'>
                  Facebook
                </a>
              </span>
            </li>
            <li>
              <span className='nav-link social-text'>
                <a
                  href={settings.instagramUrl}
                  target='_blank'
                  rel='noopener noreferrer'>
                  Instagram
                </a>
              </span>
            </li>
          </ul>

          <span className='social'>
            <a
              href={settings.facebookUrl}
              target='_blank'
              rel='noopener noreferrer'>
              <img
                src={`${process.env.PUBLIC_URL}/assets/fb.png`}
                width='35px'
                alt='Facebook'
                title='Facebook'
                className='mr-2'
              />
            </a>
            <a
              href={settings.instagramUrl}
              target='_blank'
              rel='noopener noreferrer'>
              <img
                src={`${process.env.PUBLIC_URL}/assets/ig.png`}
                width='35px'
                alt='Instagram'
                title='Instagram'
                className='mr-2'
              />
            </a>
          </span>
        </div>
      </nav>
      {/* Contact Modal  */}
      <div
        class='modal fade'
        id='contactModal'
        tabindex='-1'
        aria-labelledby='contactModalLabel'
        aria-hidden='true'>
        <div class='modal-dialog'>
          <div class='modal-content'>
            <div class='modal-header'>
              <h5 class='modal-title' id='contactModalLabel'>
                Contact
              </h5>
              <button
                type='button'
                class='close'
                data-dismiss='modal'
                aria-label='Close'>
                <span aria-hidden='true'>&times;</span>
              </button>
            </div>
            <div class='modal-body'>
              Email:{' '}
              <a
                href={`mailto:${settings.email}`}
                target='_blank'
                rel='noopener noreferrer'>
                {settings.email}
              </a>
              <br />
              <br />
              Phone:{' '}
              <a href={`tel:${(settings.phone || '').replace(/\D/g, '')}`}>
                {settings.phone}
              </a>{' '}
              <br />
              <br />
              Social:{' '}
              <span className=''>
                <a
                  href={settings.facebookUrl}
                  target='_blank'
                  rel='noopener noreferrer'>
                  Facebook
                </a>{' '}
                {' | '}
                <a
                  href={settings.instagramUrl}
                  target='_blank'
                  rel='noopener noreferrer'>
                  Instagram
                </a>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Monthly Specials Modal  */}
      <div
        class='modal fade'
        id='specialsModal'
        tabindex='-1'
        aria-labelledby='specialsModalLabel'
        aria-hidden='true'>
        <div class='modal-dialog'>
          <div class='modal-content'>
            <div class='modal-header'>
              <h5 class='modal-title' id='specialsModalLabel'>
                This Month's Specials
              </h5>
              <button
                type='button'
                class='close'
                data-dismiss='modal'
                aria-label='Close'>
                <span aria-hidden='true'>&times;</span>
              </button>
            </div>
            <div class='modal-body'>
              <Specials />
            </div>
          </div>
        </div>
      </div>

      {/* Specialty Modal  */}
      <div
        class='modal fade'
        id='specialtyModal'
        tabindex='-1'
        aria-labelledby='specialtyModalLabel'
        aria-hidden='true'>
        <div class='modal-dialog'>
          <div class='modal-content'>
            <div class='modal-header'>
              <h5 class='modal-title' id='specialtyModalLabel'>
                Specialty Cupcake/Cakes
              </h5>
              <button
                type='button'
                class='close'
                data-dismiss='modal'
                aria-label='Close'>
                <span aria-hidden='true'>&times;</span>
              </button>
            </div>
            <div class='modal-body'>
              <Specials />
            </div>
          </div>
        </div>
      </div>

      {/* Price List Modal  */}
      <div
        class='modal fade'
        id='pricelistModal'
        tabindex='-1'
        aria-labelledby='pricelistModalLabel'
        aria-hidden='true'>
        <div class='modal-dialog'>
          <div class='modal-content'>
            <div class='modal-header'>
              <h5 class='modal-title' id='pricelistModalLabel'>
                Price List
              </h5>
              <button
                type='button'
                class='close'
                data-dismiss='modal'
                aria-label='Close'>
                <span aria-hidden='true'>&times;</span>
              </button>
            </div>
            <div class='modal-body'>
              <PriceList />
              <Paragraphs text={settings.priceListNote} />
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default Nav;
