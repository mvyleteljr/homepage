use crate::models::{CreateReminderRequest, Reminder, UpdateReminderRequest};
use crate::state::AppState;
use axum::{
    extract::{Path, State},
    http::StatusCode,
    Json,
};

/// List all reminders, ordered by most recent first
pub async fn list_reminders(
    State(state): State<AppState>,
) -> Result<Json<Vec<Reminder>>, (StatusCode, String)> {
    let reminders = sqlx::query_as::<_, Reminder>(
        "SELECT id, content, completed, created_at, updated_at 
         FROM reminders 
         ORDER BY created_at DESC",
    )
    .fetch_all(&state.pool)
    .await
    .map_err(|e| {
        eprintln!("Database error: {}", e);
        (
            StatusCode::INTERNAL_SERVER_ERROR,
            "Failed to fetch reminders".to_string(),
        )
    })?;

    Ok(Json(reminders))
}

/// Create a new reminder
pub async fn create_reminder(
    State(state): State<AppState>,
    Json(payload): Json<CreateReminderRequest>,
) -> Result<(StatusCode, Json<Reminder>), (StatusCode, String)> {
    // Validate input
    payload
        .validate()
        .map_err(|e| (StatusCode::BAD_REQUEST, e))?;

    let reminder = sqlx::query_as::<_, Reminder>(
        "INSERT INTO reminders (content) 
         VALUES ($1) 
         RETURNING id, content, completed, created_at, updated_at",
    )
    .bind(&payload.content)
    .fetch_one(&state.pool)
    .await
    .map_err(|e| {
        eprintln!("Database error: {}", e);
        (
            StatusCode::INTERNAL_SERVER_ERROR,
            "Failed to create reminder".to_string(),
        )
    })?;

    Ok((StatusCode::CREATED, Json(reminder)))
}

/// Update an existing reminder
pub async fn update_reminder(
    State(state): State<AppState>,
    Path(id): Path<i32>,
    Json(payload): Json<UpdateReminderRequest>,
) -> Result<Json<Reminder>, (StatusCode, String)> {
    // Validate input
    payload
        .validate()
        .map_err(|e| (StatusCode::BAD_REQUEST, e))?;

    let mut query_builder = sqlx::QueryBuilder::new("UPDATE reminders SET ");
    let mut separated = query_builder.separated(", ");
    let mut has_updates = false;

    if let Some(content) = &payload.content {
        separated.push("content = ");
        separated.push_bind_unseparated(content);
        has_updates = true;
    }

    if let Some(completed) = payload.completed {
        separated.push("completed = ");
        separated.push_bind_unseparated(completed);
        has_updates = true;
    }

    if !has_updates {
        return Err((StatusCode::BAD_REQUEST, "No fields to update".to_string()));
    }

    separated.push("updated_at = NOW() ");

    query_builder.push(" WHERE id = ");
    query_builder.push_bind(id);
    query_builder.push(" RETURNING id, content, completed, created_at, updated_at");

    let reminder = query_builder
        .build_query_as::<Reminder>()
        .fetch_optional(&state.pool)
        .await
        .map_err(|e| {
            eprintln!("Database error: {}", e);
            (
                StatusCode::INTERNAL_SERVER_ERROR,
                "Failed to update reminder".to_string(),
            )
        })?
        .ok_or_else(|| (StatusCode::NOT_FOUND, "Reminder not found".to_string()))?;

    Ok(Json(reminder))
}

/// Delete a reminder
pub async fn delete_reminder(
    State(state): State<AppState>,
    Path(id): Path<i32>,
) -> Result<StatusCode, (StatusCode, String)> {
    let result = sqlx::query("DELETE FROM reminders WHERE id = $1")
        .bind(id)
        .execute(&state.pool)
        .await
        .map_err(|e| {
            eprintln!("Database error: {}", e);
            (
                StatusCode::INTERNAL_SERVER_ERROR,
                "Failed to delete reminder".to_string(),
            )
        })?;

    if result.rows_affected() == 0 {
        return Err((StatusCode::NOT_FOUND, "Reminder not found".to_string()));
    }

    Ok(StatusCode::NO_CONTENT)
}
