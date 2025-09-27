import React, { Component } from 'react';
import { connect } from 'react-redux';
import './Body.css';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import Immutable from 'immutable';
import { setStyle, fetchAllStations } from '../store/index';

class Map extends Component {
  componentDidMount() {
    const { accessToken, styleName, lon, lat, zoomScale } = this.props;
    const { setStyle, setInitialStations } = this.props;

    mapboxgl.accessToken = accessToken;

    this.map = new mapboxgl.Map({
      container: 'map', // html element id in render
      style: `mapbox://styles/${styleName}`,
      center: [lon, lat], // note lon comes before lat - geoJSON convention
      zoom: zoomScale,
    });

    // Basic diagnostics to confirm Mapbox is working
    this.map.on('error', e => {
      //  bad/empty token (401/403) or style not found (404)
      console.error('[Mapbox] error event:', e && e.error ? e.error : e);
    });
    this.map.on('idle', () => {
      // fires when the map has no ongoing transitions or pending resources
      console.info('[Mapbox] map is idle (all resources loaded).');
    });

    this.map.on('load', async () => {
      console.info('[Mapbox] map load event fired.');
      await setInitialStations().then(() => {
        const { chargingStations } = this.props;

        this.map.addSource('ev-charging-stations', {
          type: 'geojson',
          data: {
            type: 'FeatureCollection',
            features: chargingStations.map(station => {
              return {
                type: 'Feature',
                geometry: {
                  type: 'Point',
                  coordinates: [station.longitude, station.latitude],
                },
              };
            }),
          },
        });

        this.map.addLayer({
          id: 'allStations',
          type: 'circle',
          source: 'ev-charging-stations',
          layout: {
            visibility: 'none',
          },
          paint: {
            'circle-radius': 3,
            'circle-color': '#B42222',
          },
        });
        setStyle(this.map.getStyle());
        console.info('[Mapbox] style set and stations layer added.');
      });
    });
  }

  componentDidUpdate(prevProps) {
    const currentStyle = this.props.style;
    const previousStyle = prevProps.style;

    if (this.props.style === null) return;

    if (!Immutable.is(previousStyle, currentStyle)) {
      this.map.setStyle(currentStyle);
    }
  }

  render() {
    return <div id="map" />;
  }
}

const mapStateToProps = state => {
  return {
    style: state.style,
    chargingStations: state.chargingStations,
  };
};
const mapDispatchToProps = dispatch => {
  return {
    setStyle: style => dispatch(setStyle(style)),
    setInitialStations: () => dispatch(fetchAllStations()),
  };
};

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(Map);


