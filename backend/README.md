# E-Commerce Backend (FastAPI)

This is the backend service for the E-Commerce Application, built with FastAPI and SQLAlchemy.

## Tech Stack

- **Framework**: [FastAPI](https://fastapi.tiangolo.com/)
- **Database**: PostgreSQL with [SQLAlchemy (Async)](https://docs.sqlalchemy.org/en/20/orm/extensions/asyncio.html)
- **Migrations**: [Alembic](https://alembic.sqlalchemy.org/)
- **Auth**: JWT (JSON Web Tokens)
- **Validation**: [Pydantic v2](https://docs.pydantic.dev/latest/)

## Setup and Installation

### Prerequisites

- Python 3.12+
- PostgreSQL (or use Docker)

### Local Development

1. **Navigate to the backend directory**:
   ```bash
   cd backend
   ```

2. **Create a virtual environment**:
   ```bash
   python -m venv .venv
   source .venv/bin/activate  # Windows: .venv\Scripts\activate
   ```

3. **Install dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

4. **Configure environment variables**:
   Create a `.env` file in the `backend/` directory:
   ```env
   DATABASE_URL=postgresql+asyncpg://user:password@localhost:5432/ecommerce
   SECRET_KEY=your_secret_key_here
   ```

5. **Run the server**:
   ```bash
   uvicorn main:app --reload
   ```

6. **Access API Documentation**:
   - Swagger UI: [http://localhost:8000/docs](http://localhost:8000/docs)
   - ReDoc: [http://localhost:8000/redoc](http://localhost:8000/redoc)

## Project Structure

- `main.py`: Entry point and middleware configuration.
- `models.py`: SQLAlchemy database models.
- `schemas.py`: Pydantic models for request/response validation.
- `core/`: Core configurations (database, security, settings).
- `routers/`: API route definitions (products, users, orders, etc.).
- `services/`: Business logic and database interactions.

## Key Features

- **Asynchronous Database Operations**: High performance with `asyncpg`.
- **JWT Authentication**: Secure user sessions and protected routes.
- **Role-Based Access Control**: Admin and Customer roles.
- **Automatic Schema Initialization**: Tables are created on startup if they don't exist.
- **Initial Data Seeding**: Demo users are created automatically on first run.
