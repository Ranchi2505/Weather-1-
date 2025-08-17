import React from 'react';
import './Forecast.css';

const Forecast = ({ forecast }) => {
  if (!forecast) return null;

  const dailyForecast = forecast.list.reduce((acc, item) => {
    const date = new Date(item.dt * 1000).toLocaleDateString();
    if (!acc[date]) {
      acc[date] = {
        date,
        temps: [],
        weather: item.weather[0],
      };
    }
    acc[date].temps.push(item.main.temp);
    return acc;
  }, {});

  const forecastDays = Object.values(dailyForecast).slice(0, 5).map(day => ({
    ...day,
    min: Math.min(...day.temps),
    max: Math.max(...day.temps),
  }));

  return (
    <div className="forecast-container">
      <h3>5-Day Forecast</h3>
      <div className="forecast-days">
        {forecastDays.map((day, i) => (
          <div key={i} className="forecast-day">
            <p>{new Date(day.date).toLocaleDateString('en-US', { weekday: 'short' })}</p>
            <img
              src={`https://openweathermap.org/img/wn/${day.weather.icon}.png`}
              alt={day.weather.description}
              className="forecast-icon"
            />
            <div className="forecast-temps">
              <span className="max-temp">{Math.round(day.max)}°</span>
              <span className="min-temp">{Math.round(day.min)}°</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Forecast;