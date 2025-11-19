# Personal Homepage - Backend

Clean Rust backend with PostgreSQL for a minimal, organic personal homepage.

## Setup

### 1. Install PostgreSQL

If you don't have PostgreSQL installed:

```bash
brew install postgresql@16
brew services start postgresql@16
```

Add PostgreSQL to your PATH (add this to your `~/.zshrc`):
```bash
export PATH="/opt/homebrew/opt/postgresql@16/bin:$PATH"
```

Then reload your shell:
```bash
source ~/.zshrc
```

### 2. Create Database

```bash
createdb homepage
```

### 3. Configure Environment

Copy the example env file and update with your API keys:

```bash
cp .env.example .env
```

Edit `.env` and add your Claude API key:
```
CLAUDE_API_KEY=your_actual_claude_api_key_here
```

The database URL should work as-is for a local PostgreSQL installation.

### 4. Run the Server

```bash
cargo run
```

The server will:
- Connect to PostgreSQL
- Run migrations automatically
- Start on `http://127.0.0.1:8080`

## API Endpoints

### Notes
- `GET /api/notes` - List all notes
- `POST /api/notes` - Create note
- `PATCH /api/notes/:id` - Update note
- `DELETE /api/notes/:id` - Delete note

### Reminders
- `GET /api/reminders` - List all reminders
- `POST /api/reminders` - Create reminder
- `PATCH /api/reminders/:id` - Update reminder
- `DELETE /api/reminders/:id` - Delete reminder

## Testing

Test the API with curl:

```bash
# Create a note
curl -X POST http://localhost:8080/api/notes \
  -H "Content-Type: application/json" \
  -d '{"content": "My first note"}'

# List notes
curl http://localhost:8080/api/notes

# Create a reminder
curl -X POST http://localhost:8080/api/reminders \
  -H "Content-Type: application/json" \
  -d '{"content": "Buy groceries"}'

# List reminders
curl http://localhost:8080/api/reminders
```

## Project Structure

```
backend/
├── src/
│   ├── config.rs         # Environment config
│   ├── db/
│   │   ├── mod.rs        # Database pool
│   │   └── schema.sql    # PostgreSQL schema
│   ├── models/
│   │   ├── note.rs       # Note model
│   │   └── reminder.rs   # Reminder model
│   ├── handlers/
│   │   ├── notes.rs      # Notes CRUD
│   │   └── reminders.rs  # Reminders CRUD
│   ├── routes.rs         # Route definitions
│   └── main.rs           # Server initialization
```
