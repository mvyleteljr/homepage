
use anyhow::{Context, Result};

#[derive(Debug, Clone)]
pub struct Config {
    pub database_url: String,
    pub port: u16,
    pub openweather_api_key: String,
    pub lat: String,
    pub lon: String,
}

impl Config {
    pub fn from_env() -> Result<Self> {
        dotenvy::dotenv().ok();

        let database_url = std::env::var("DATABASE_URL")
            .expect("DATABASE_URL must be set");
            
        let port = std::env::var("PORT")
            .unwrap_or_else(|_| "8080".to_string())
            .parse()
            .context("PORT must be a valid u16")?;

        let openweather_api_key = std::env::var("OPENWEATHER_API_KEY")
            .unwrap_or_default(); // Allow empty for now, will error gracefully if used

        // Default to New York City if not set
        let lat = std::env::var("LAT").unwrap_or_else(|_| "40.7128".to_string());
        let lon = std::env::var("LON").unwrap_or_else(|_| "-74.0060".to_string());

        Ok(Config {
            database_url,
            port,
            openweather_api_key,
            lat,
            lon,
        })
    }


}
