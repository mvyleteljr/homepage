use axum::{extract::State, Json};
use crate::state::AppState;
use crate::models::weather::WeatherResponse;
use crate::services::weather;

pub async fn get_weather(
    State(state): State<AppState>,
) -> Result<Json<WeatherResponse>, String> {
    match weather::fetch_weather(&state.config).await {
        Ok(weather) => Ok(Json(weather)),
        Err(e) => Err(e.to_string()),
    }
}
