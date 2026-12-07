import React, { Fragment } from 'react';
import { useContent, activeSpecials } from '../data/ContentContext';

const Specials = () => {
  const { specials } = useContent();
  return (
    <Fragment>
      {activeSpecials(specials).map((item, index) => (
        <div key={index} className='row card col-11 ml-3 mb-3'>
          <div className='row no-gutters'>
            <div className='col-md-12'>
              <div className='card-body'>
                <h5 className='card-title'>{item.title}</h5>
                <p className='card-text' style={{ whiteSpace: 'pre-line' }}>
                  {item.body}
                </p>
              </div>
            </div>
          </div>
        </div>
      ))}
    </Fragment>
  );
};

export default Specials;
