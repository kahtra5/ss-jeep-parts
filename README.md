# Parts Catalogue

A simple, mobile-first digital catalogue for an automotive parts business. Customers browse products, search/filter by brand, add items to a cart, and send the order via WhatsApp.

## Stack

- **Backend:** FastAPI, Jinja2 templates
- **Database:** PostgreSQL (SQLAlchemy)
- **Frontend:** Plain HTML, CSS, and JavaScript (no frameworks)
- **Images:** Local filesystem (`uploads/`), served by FastAPI

## Quick start with Docker

1. **Clone and enter the project**
   ```bash
   cd ss-jeep-parts
   ```

2. **Configure environment (optional)**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` and set:
   - `OWNER_WHATSAPP_NUMBER` — number for WhatsApp checkout (e.g. `919876543210` with country code, no + or spaces).
   - `APP_PORT` — host port for the app (default `8000`).

3. **Run with Docker Compose**
   ```bash
   docker compose up --build
   ```

4. **Open in browser**
   - Catalogue: http://localhost:8000
   - Admin (add product): http://localhost:8000/admin

Uploaded images are stored in `./uploads`, which is mounted as a volume so they persist across container restarts.

## Local development (without Docker)

1. **Create a PostgreSQL database**
   ```bash
   createdb catalogue
   # Or in psql: CREATE USER catalogue WITH PASSWORD 'catalogue'; CREATE DATABASE catalogue OWNER catalogue;
   ```

2. **Install dependencies**
   ```bash
   python -m venv venv
   source venv/bin/activate   # Windows: venv\Scripts\activate
   pip install -r requirements.txt
   ```

3. **Set environment**
   ```bash
   export DATABASE_URL=postgresql://catalogue:catalogue@localhost:5432/catalogue
   export OWNER_WHATSAPP_NUMBER=919876543210
   ```

4. **Run the app**
   ```bash
   uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
   ```

5. Open http://localhost:8000 and http://localhost:8000/admin .

## Features

- **Catalogue:** Product cards (image, name, brand, price), search by name, filter by brand.
- **Cart:** Stored in browser `localStorage`; view in a drawer, then “WhatsApp order” to send a prefilled message to the owner.
- **Admin:** Simple form at `/admin` to add products (name, brand, price, image upload, optional description).

## Project structure

```
app/
  main.py       # Routes, templates, static mounts
  db.py         # SQLAlchemy engine and session
  models.py     # Product model
  schemas.py    # Product create/out helpers
  uploads.py    # Local image save (replaceable with S3 later)
  templates/
    index.html  # Catalogue
    admin.html  # Add product form
  static/
    styles.css
    app.js
uploads/        # Created at runtime; persisted via Docker volume
requirements.txt
Dockerfile
docker-compose.yml
.env.example
README.md
```

## Environment variables

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | PostgreSQL connection string (e.g. `postgresql://user:pass@host:5432/db`) |
| `OWNER_WHATSAPP_NUMBER` | Phone number for WhatsApp checkout (country code + number, no + or spaces) |
| `APP_HOST` | Bind host (default `0.0.0.0`) |
| `APP_PORT` | Port inside container (default `8000`) |
| `UPLOADS_DIR` | Directory for uploaded images (default `uploads`; in Docker set to `/app/uploads`) |

## Notes

- No authentication: `/admin` is open. Add a reverse proxy or auth if you expose this to the internet.
- Cart and checkout are client-side only; no orders are stored.
- Images are stored under `uploads/`; the app can be adapted later to use S3 or Cloudflare R2 by changing `uploads.py`.
