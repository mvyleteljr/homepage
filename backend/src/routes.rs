use crate::handlers;
use crate::state::AppState;
use axum::{
    routing::{delete, get, patch, post, put},
    Router,
};

pub fn create_router(state: AppState) -> Router {
    Router::new()
        // Notes routes
        .route("/api/notes", get(handlers::notes::list_notes))
        .route("/api/notes", post(handlers::notes::create_note))
        .route("/api/notes/:id", patch(handlers::notes::update_note))
        .route("/api/notes/:id", delete(handlers::notes::delete_note))
        // Reminders routes
        .route("/api/reminders", get(handlers::reminders::list_reminders))
        .route("/api/reminders", post(handlers::reminders::create_reminder))
        .route(
            "/api/reminders/:id",
            put(handlers::reminders::update_reminder).delete(handlers::reminders::delete_reminder),
        )
        // Weather route
        .route("/api/weather", get(handlers::weather::get_weather))
        // Shared state
        .with_state(state)
}
