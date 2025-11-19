use serde::{Deserialize, Serialize};

// --- OpenWeatherMap API Response Structures ---

#[derive(Debug, Deserialize)]
pub struct OpenWeatherResponse {
    pub weather: Vec<WeatherCondition>,
    pub main: MainWeather,
    pub name: String,
}

#[derive(Debug, Deserialize)]
pub struct WeatherCondition {
    pub main: String,
    pub description: String,
    pub icon: String,
}

#[derive(Debug, Deserialize)]
pub struct MainWeather {
    pub temp: f64,
    pub feels_like: f64,
    pub humidity: u8,
}

// --- Frontend Response Structure ---

#[derive(Debug, Serialize)]
pub struct WeatherResponse {
    pub temp: f64,
    pub condition: String,
    pub description: String,
    pub icon: String,
    pub location: String,
    pub humidity: u8,
}
