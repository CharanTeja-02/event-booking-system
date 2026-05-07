# Real-Time Event Booking System 🎟️

A high-performance, distributed event booking application designed to demonstrate core system design principles: **Horizontal Scaling**, **Load Balancing**, and **Fault Tolerance**.

## 🚀 Key Features
- **Real-Time Synchronization**: Instant seat locking across all users using WebSockets and Redis.
- **Distributed Architecture**: Multi-instance Node.js backend cluster for high availability.
- **Intelligent Load Balancing**: Nginx configured with `ip_hash` for session persistence.
- **Fault Tolerance**: Automatic failover—if one server instance goes down, the system continues to operate without data loss.
- **Containerized Infrastructure**: Fully orchestrated using Docker and Docker Compose.

## 🏗️ Architecture Overview
```mermaid
graph TD
    Client[Browser] --> Nginx{Nginx Load Balancer}
    Nginx --> B1[Backend Server 1]
    Nginx --> B2[Backend Server 2]
    Nginx --> B3[Backend Server 3]
    B1 & B2 & B3 --> Redis[(Redis Adapter)]
    B1 & B2 & B3 --> Mongo[(MongoDB)]
```

## 🛠️ Tech Stack
- **Frontend**: React, Tailwind CSS
- **Backend**: Node.js, Express, Socket.io
- **Database**: MongoDB
- **Caching/State**: Redis
- **Infrastructure**: Docker, Nginx

## 🚦 Getting Started

### Prerequisites
- Docker & Docker Compose installed.

### Installation
1. Clone the repository:
   ```bash
   git clone https://github.com/CharanTeja-02/event-booking-system.git
   cd event-booking-system
   ```

2. Run the application:
   ```bash
   docker-compose up -d --build
   ```

3. Access the app:
   - **Frontend**: `http://localhost:3000`
   - **Backend/Nginx**: `http://localhost:8080`

## 🛡️ Fault Tolerance Demo
This project includes a built-in monitoring badge to show which server instance is handling your request.

1. Observe the **"Connected to: Server-X"** badge in the UI.
2. Intentionally kill that server instance:
   ```bash
   docker stop event-booking-backend1-1
   ```
3. Observe the UI automatically failover to a different server instance within seconds.
4. Note that all locked seats and event data remain intact due to the shared Redis state.

## 📄 License
MIT License
