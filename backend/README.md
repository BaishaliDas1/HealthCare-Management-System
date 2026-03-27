# Elder Health Monitoring System - Backend

This backend is built using **FastAPI** and **MongoDB**.

## Folder Structure
```
backend/
├── app/
│   ├── core/
│   │   ├── config.py       # Environment variables & constants
│   │   └── security.py     # JWT token generation & password hashing
│   ├── db/
│   │   └── mongodb.py      # Motor AsyncIOMotorClient setup
│   ├── models/
│   │   ├── alert.py        # Alert & SeverityEnum models
│   │   ├── health.py       # HealthRecord models
│   │   └── user.py         # User & RoleEnum models
│   ├── routes/
│   │   ├── alerts.py       # GET /api/alerts
│   │   ├── auth.py         # POST /auth/login, POST /auth/register
│   │   ├── health.py       # POST /api/health
│   │   └── patients.py     # GET /api/patient/{id}
│   └── main.py             # FastAPI App, Lifespan, CORS configuration
├── .env                    # (Optional) Override config variables here
└── requirements.txt        # Python dependencies
```

## How to Run

1. **Install MongoDB**: Ensure you have MongoDB running locally on `mongodb://localhost:27017` or update the `MONGODB_URL` in `.env` / `app/core/config.py`.
2. **Setup Python Environment**:
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: .\venv\Scripts\activate
   ```
3. **Install Dependencies**:
   ```bash
   pip install -r requirements.txt
   ```
4. **Run the Server**:
   ```bash
   uvicorn app.main:app --reload
   ```
   The API will be available at [http://127.0.0.1:8000](http://127.0.0.1:8000). You can test functionality at [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs).

## Architecture Details

- **Auth & Role-Based Protection**: We use `jose` for JWT and `passlib` for bcrypt password hashing. Middleware functions (`get_current_user`, `require_role`) are dependency injected into routes. `require_role(["care_manager"])` explicitly ensures only Care Managers can hit `POST /api/health`.
- **Database**: Using `motor.motor_asyncio` for non-blocking asynchronous interaction with MongoDB.
- **Data Models**: Built with Pydantic V2 strictly validating object structures and roles.

