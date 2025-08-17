/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState, useEffect, useRef } from 'react';
import './Weather.css';
import './Forecast.css';
import search_icon from '../assets/search.png';
import humidity_icon from '../assets/humidity.png';
import wind_icon from '../assets/wind.png';
import location_icon from '../assets/location.png';
import Forecast from './Forecast';

const Weather = () => {
  const [weatherData, setWeatherData] = useState(null);
  const [forecastData, setForecastData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const inputRef = useRef(null);

  const fetchWeather = async (location) => {
  try {
 
    location = location.trim();
    

    if (!location) throw new Error('Please enter a location');

    let url;
    
    if (/^\d{3,}(?:,\w{2})?$/.test(location)) {
      const [zip, country] = location.split(',');
      url = `https://api.openweathermap.org/data/2.5/weather?zip=${zip}${country ? `,${country.trim()}` : ''}&units=metric&appid=${import.meta.env.VITE_APP_ID}`;
    }

    else if (/^-?\d{1,3}\.?\d*,\s*-?\d{1,3}\.?\d*$/.test(location)) {
      const [lat, lon] = location.split(',').map(coord => coord.trim());
      if (Math.abs(lat) > 90 || Math.abs(lon) > 180) {
        throw new Error('Invalid coordinates. Latitude must be between -90 and 90, longitude between -180 and 180');
      }
      url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${import.meta.env.VITE_APP_ID}`;
    }
 
    else {
      // Basic input sanitization
      if (/[<>]/.test(location)) {
        throw new Error('Invalid characters in location');
      }
      url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(location)}&units=metric&appid=${import.meta.env.VITE_APP_ID}`;
    }

    const response = await fetch(url);
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Location not found');
    }
    
    return await response.json();
  } catch (err) {
    // Enhance error messages for better UX
    if (err.message.includes('404')) {
      throw new Error('Location not found. Try another city, ZIP code, or coordinates (lat,lon)');
    } else if (err.message.includes('401')) {
      throw new Error('Invalid API key. Please check your configuration');
    } else if (err.message.includes('429')) {
      throw new Error('Too many requests. Please wait before trying again');
    }
    throw err;
  }
};

  const fetchForecast = async (lat, lon) => {
    const response = await fetch(
      `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${import.meta.env.VITE_APP_ID}`
    );
    return await response.json();
  };

  const search = async (location) => {
    if (!location) return;
    setLoading(true);
    setError(null);
    try {
      const weather = await fetchWeather(location);
      setWeatherData({
        humidity: weather.main.humidity,
        windSpeed: weather.wind.speed.toFixed(1),
        temperature: Math.round(weather.main.temp),
        feelsLike: Math.round(weather.main.feels_like),
        location: weather.name,
        icon: weather.weather[0].icon,
        description: weather.weather[0].description,
        pressure: weather.main.pressure,
        coord: weather.coord
      });

      const forecast = await fetchForecast(weather.coord.lat, weather.coord.lon);
      setForecastData(forecast);
    } catch (err) {

      setError(err.message);
      setWeatherData(null);
      setForecastData(null);
    } finally {
      setLoading(false);
    }
  };

  const handleUseCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          search(`${latitude},${longitude}`);
        },
        () => setError('Location access denied or not available')
      );
    } else {
      setError('Geolocation is not supported by your browser');
    }
  };

  useEffect(() => {
    search('London');
  }, []);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      search(inputRef.current.value);
    }
  };

  return (
    <div className='weather-container'>
      <div className="searchbar">
        <input
          ref={inputRef}
          type="text"
          placeholder='City, ZIP, or Coordinates (lat,lon)'
          onKeyDown={handleKeyDown}
        />
        <div className="search-icons">
          <img
            src={search_icon}
            alt="Search"
            onClick={() => search(inputRef.current.value)}
          />
          <img
            src={location_icon}
            alt="Use current location"
            onClick={handleUseCurrentLocation}
            className="location-icon"
          />
        </div>
      </div>

      {loading && <div className="loading">Loading...</div>}
      {error && <div className="error">{error}</div>}

      {weatherData && !loading && (
        <>
          <div className="weather-info">
            <div className="weather-main">
              <img
                src={`https://openweathermap.org/img/wn/${weatherData.icon}@4x.png`}
                alt="Weather icon"
                className='weather-icon'
              />
              <div>
                <p className='temperature'>{weatherData.temperature}°C</p>
                <p className='description'>{weatherData.description}</p>
              </div>
            </div>
            <p className='location'>{weatherData.location}</p>
            
            <div className='weather-data'>
              <div className="col">
                <img src={humidity_icon} alt="Humidity" />
                <div>
                  <p>{weatherData.humidity}%</p>
                  <span>Humidity</span>
                </div>
              </div>
              
              <div className="col">
                <img src={wind_icon} alt="Wind speed" />
                <div>
                  <p>{weatherData.windSpeed} km/h</p>
                  <span>Wind Speed</span>
                </div>
              </div>
            </div>
          </div>

          {forecastData && <Forecast forecast={forecastData} />}
        </>
      )}
    </div>
  );
};

export default Weather;