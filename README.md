# E-Commerce Application

A full-stack e-commerce platform built with **FastAPI** (Backend) and **Next.js** (Frontend).

## Project Overview

This project is a modern e-commerce application featuring a fast, responsive frontend and a robust asynchronous backend.

- **Backend**: FastAPI with SQLAlchemy (PostgreSQL) and JWT authentication.
- **Frontend**: Next.js 15+ with Tailwind CSS 4, Zustand for state management, and Shadcn UI.
- **Infrastructure**: Dockerized for easy deployment and local development.

## Project Structure

- [`/backend`](./backend/README.md): FastAPI service providing the REST API.
- [`/frontend`](./frontend/README.md): Next.js application for the user interface.

## Quick Start with Docker

The easiest way to run the entire application is using Docker Compose.

### Prerequisites

- [Docker](https://docs.docker.com/get-docker/)
- [Docker Compose](https://docs.docker.com/compose/install/)

### Running the App

1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd e-com-app
   ```

2. **Start the services**:
   ```bash
   docker-compose up --build
   ```

3. **Access the application**:
   - Frontend: [http://localhost:3000](http://localhost:3000)
   - Backend API Docs: [http://localhost:8000/docs](http://localhost:8000/docs)

## Local Development

If you prefer to run the services individually without Docker:

### Backend Setup
Refer to the [Backend README](./backend/README.md) for detailed instructions.

### Frontend Setup
Refer to the [Frontend README](./frontend/README.md) for detailed instructions.

## Key Features

- **Product Management**: Browse products, categories, and search functionality.
- **User Authentication**: Secure registration and login using JWT.
- **Shopping Cart**: Add/remove products and manage quantities.
- **Order Processing**: Complete checkout and view order history.
- **Admin Dashboard**: Manage products and users (for admin accounts).

## License

[MIT License](LICENSE)
