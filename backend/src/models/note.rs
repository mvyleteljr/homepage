use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize, sqlx::FromRow)]
pub struct Note {
    pub id: i32,
    pub content: String,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
}

#[derive(Debug, Deserialize)]
pub struct CreateNoteRequest {
    pub content: String,
}

#[derive(Debug, Deserialize)]
pub struct UpdateNoteRequest {
    pub content: String,
}

impl CreateNoteRequest {
    pub fn validate(&self) -> Result<(), String> {
        if self.content.trim().is_empty() {
            return Err("Note content cannot be empty".to_string());
        }
        if self.content.len() > 10000 {
            return Err("Note content too long (max 10000 characters)".to_string());
        }
        Ok(())
    }
}

impl UpdateNoteRequest {
    pub fn validate(&self) -> Result<(), String> {
        if self.content.trim().is_empty() {
            return Err("Note content cannot be empty".to_string());
        }
        if self.content.len() > 10000 {
            return Err("Note content too long (max 10000 characters)".to_string());
        }
        Ok(())
    }
}
