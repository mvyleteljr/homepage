use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize, sqlx::FromRow)]
pub struct Reminder {
    pub id: i32,
    pub content: String,
    pub completed: bool,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
}

#[derive(Debug, Deserialize)]
pub struct CreateReminderRequest {
    pub content: String,
}

#[derive(Debug, Deserialize)]
pub struct UpdateReminderRequest {
    pub content: Option<String>,
    pub completed: Option<bool>,
}

impl CreateReminderRequest {
    pub fn validate(&self) -> Result<(), String> {
        if self.content.trim().is_empty() {
            return Err("Reminder content cannot be empty".to_string());
        }
        if self.content.len() > 1000 {
            return Err("Reminder content too long (max 1000 characters)".to_string());
        }
        Ok(())
    }
}

impl UpdateReminderRequest {
    pub fn validate(&self) -> Result<(), String> {
        if let Some(ref content) = self.content {
            if content.trim().is_empty() {
                return Err("Reminder content cannot be empty".to_string());
            }
            if content.len() > 1000 {
                return Err("Reminder content too long (max 1000 characters)".to_string());
            }
        }
        Ok(())
    }
}
