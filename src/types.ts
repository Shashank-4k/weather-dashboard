/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface WeatherCondition {
  text: string;
  code: string; // e.g., 'sunny', 'cloudy', 'rainy', 'snowy', 'stormy', 'windy' etc.
  icon: string; // Tailwind icon reference or description
}

export interface AirQuality {
  aqi: number; // 1-5 index or US AQI
  pm25: number;
  pm10: number;
  no2: number;
  o3: number;
  status: 'Good' | 'Fair' | 'Moderate' | 'Poor' | 'Very Poor';
}

export interface HourlyForecast {
  time: string; // e.g. "10:00 AM" or "13:00"
  temp: number;
  condition: string;
  conditionCode: string;
  rainChance: number; // percentage 0-100
  windSpeed: number; // km/h
}

export interface DailyForecast {
  dayName: string; // e.g. "Friday" or "SAT"
  date: string; // e.g. "04 Aug 2026"
  tempMax: number;
  tempMin: number;
  conditionText: string;
  conditionCode: string;
}

export interface WeatherAlert {
  id: string;
  event: string; // e.g. "Severe Gale Warning" or "High Temperature Alert"
  severity: 'minor' | 'moderate' | 'severe' | 'extreme';
  sender: string;
  description: string;
  endsAt: string; // Time or date
  instruction?: string;
}

export interface SavedCity {
  id: string;
  cityName: string;
  country: string;
  temp?: number;
  conditionText?: string;
  conditionCode?: string;
  addedAt: string;
}

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface WeatherData {
  city: string;
  country: string;
  localTime: string;
  temp: number;
  tempHigh: number;
  tempLow: number;
  feelsLike: number;
  humidity: number;
  windSpeed: number;
  windDirection: string;
  pressure: number; // in hPa
  visibility: number; // in km
  uvIndex: number; // 0-11+
  sunrise: string; // e.g. "5:30 AM"
  sunset: string; // e.g. "6:45 PM"
  dewPoint: number; // °C
  condition: WeatherCondition;
  airQuality?: AirQuality;
  hourlyForecast: HourlyForecast[];
  dailyForecast: DailyForecast[];
  alerts: WeatherAlert[];
  groundingSources: GroundingSource[];
}
