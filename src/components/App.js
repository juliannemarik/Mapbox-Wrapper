import React, { Component } from 'react';
import './App.css';
import Map from './Map';
import Sidebar from './Sidebar';

class App extends Component {
  render() {
    const accessToken = process.env.REACT_APP_MAPBOX_TOKEN || '';
    const styleName = 'mapbox/light-v9';
    const lon = -87.6298;
    const lat = 41.8781;
    const zoomScale = 10;

    return (
      <div className="App">
        <Map
          accessToken={accessToken}
          styleName={styleName}
          lon={lon}
          lat={lat}
          zoomScale={zoomScale}
        />
        <Sidebar />
      </div>
    );
  }
}

export default App;
