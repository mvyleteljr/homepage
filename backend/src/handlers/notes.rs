use crate::models::{CreateNoteRequest, Note, UpdateNoteRequest};
use crate::state::AppState;
use axum::{
    extract::{Path, State},
    http::StatusCode,
    Json,
};

/// List all notes, ordered by most recent first
pub async fn list_notes(
    State(state): State<AppState>,
) -> Result<Json<Vec<Note>>, (StatusCode, String)> {
    let notes = sqlx::query_as::<_, Note>(
        "SELECT id, content, created_at, updated_at 
         FROM notes 
         ORDER BY created_at DESC",
    )
    .fetch_all(&state.pool)
    .await
    .map_err(|e| {
        eprintln!("Database error: {}", e);
        (
            StatusCode::INTERNAL_SERVER_ERROR,
            "Failed to fetch notes".to_string(),
        )
    })?;

    Ok(Json(notes))
}

/// Create a new note
pub async fn create_note(
    State(state): State<AppState>,
    Json(payload): Json<CreateNoteRequest>,
) -> Result<(StatusCode, Json<Note>), (StatusCode, String)> {
    // Validate input
    payload
        .validate()
        .map_err(|e| (StatusCode::BAD_REQUEST, e))?;

    let note = sqlx::query_as::<_, Note>(
        "INSERT INTO notes (content) 
         VALUES ($1) 
         RETURNING id, content, created_at, updated_at",
    )
    .bind(&payload.content)
    .fetch_one(&state.pool)
    .await
    .map_err(|e| {
        eprintln!("Database error: {}", e);
        (
            StatusCode::INTERNAL_SERVER_ERROR,
            "Failed to create note".to_string(),
        )
    })?;

    Ok((StatusCode::CREATED, Json(note)))
}

/// Update an existing note
pub async fn update_note(
    State(state): State<AppState>,
    Path(id): Path<i32>,
    Json(payload): Json<UpdateNoteRequest>,
) -> Result<Json<Note>, (StatusCode, String)> {
    // Validate input
    payload
        .validate()
        .map_err(|e| (StatusCode::BAD_REQUEST, e))?;

    let note = sqlx::query_as::<_, Note>(
        "UPDATE notes 
         SET content = $1, updated_at = NOW() 
         WHERE id = $2 
         RETURNING id, content, created_at, updated_at",
    )
    .bind(&payload.content)
    .bind(id)
    .fetch_optional(&state.pool)
    .await
    .map_err(|e| {
        eprintln!("Database error: {}", e);
        (
            StatusCode::INTERNAL_SERVER_ERROR,
            "Failed to update note".to_string(),
        )
    })?
    .ok_or_else(|| (StatusCode::NOT_FOUND, "Note not found".to_string()))?;

    Ok(Json(note))
}

/// Delete a note
pub async fn delete_note(
    State(state): State<AppState>,
    Path(id): Path<i32>,
) -> Result<StatusCode, (StatusCode, String)> {
    let result = sqlx::query("DELETE FROM notes WHERE id = $1")
        .bind(id)
        .execute(&state.pool)
        .await
        .map_err(|e| {
            eprintln!("Database error: {}", e);
            (
                StatusCode::INTERNAL_SERVER_ERROR,
                "Failed to delete note".to_string(),
            )
        })?;

    if result.rows_affected() == 0 {
        return Err((StatusCode::NOT_FOUND, "Note not found".to_string()));
    }

    Ok(StatusCode::NO_CONTENT)
}
