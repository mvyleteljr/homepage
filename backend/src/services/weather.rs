use crate::config::Config;
use crate::models::weather::{OpenWeatherResponse, WeatherResponse};
use anyhow::{anyhow, Result};
use reqwest::Client;
use std::sync::Arc;

pub async fn fetch_weather(config: &Arc<Config>) -> Result<WeatherResponse> {
    if config.openweather_api_key.is_empty() {
        return Err(anyhow!("OpenWeatherMap API key is not set"));
    }

    let url = format!(
        "https://api.openweathermap.org/data/2.5/weather?lat={}&lon={}&appid={}&units=imperial",
        config.lat, config.lon, config.openweather_api_key
    );

    let client = Client::new();
    let resp = client
        .get(&url)
        .send()
        .await?
        .json::<OpenWeatherResponse>()
        .await?;

    // Map to frontend response
    let weather = resp
        .weather
        .first()
        .ok_or_else(|| anyhow!("No weather condition found"))?;

    Ok(WeatherResponse {
        temp: resp.main.temp.round(),
        condition: weather.main.clone(),
        description: weather.description.clone(),
        icon: weather.icon.clone(),
        location: resp.name,
        humidity: resp.main.humidity,
    })
}
