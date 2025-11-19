mod config;
mod db;
mod handlers;
mod models;
mod routes;
mod services;
mod state;

use anyhow::Result;
use config::Config;
use state::AppState;
use std::sync::Arc;
use tower_http::cors::{CorsLayer, Any};

#[tokio::main]
async fn main() -> Result<()> {
    // Load configuration
    let config = Config::from_env()?;
    let config = Arc::new(config);
    println!("🔧 Configuration loaded");

    // Create database connection pool
    let pool = db::create_pool(&config.database_url).await?;
    println!("💾 Database connection established");

    // Run migrations
    db::run_migrations(&pool).await?;
    println!("📦 Database migrations complete");

    // Create app state
    let state = AppState {
        pool,
        config: config.clone(),
    };

    // Create router with CORS
    let app = routes::create_router(state)
        .layer(
            CorsLayer::new()
                .allow_origin(Any)
                .allow_methods(Any)
                .allow_headers(Any),
        );

    // Start server
    let addr = std::net::SocketAddr::from(([0, 0, 0, 0], config.port));
    println!("🚀 Server running on http://{}", addr);
    
    let listener = tokio::net::TcpListener::bind(addr).await?;
    axum::serve(listener, app).await?;

    Ok(())
}
