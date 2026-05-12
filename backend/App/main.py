from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import os

# 1. Load environment variables first
load_dotenv()

# 2. Import Database and Routers
# Note: Ensure these imports match your actual folder structure 

from .database import engine, Base
from . import models
from .routers import (
    login,
    register,
    profile,
    learning_path,
    progress,
    module,
    lesson,
    project,
    resource,
    ai,
    analyzer_resume  # Moved inside this group for neatness
)

# 3. Initialize Database Tables
Base.metadata.create_all(bind=engine)

# 4. Initialize FastAPI (ONLY ONCE)
app = FastAPI(title="Pathora API")

# 5. Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:5173",
        "http://localhost:5174",
        "http://localhost:3001",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:5174",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 6. Include ALL Routers
app.include_router(login.router)
app.include_router(register.router)
app.include_router(profile.router)
app.include_router(learning_path.router)
app.include_router(progress.router)
app.include_router(module.router)
app.include_router(lesson.router)
app.include_router(project.router)
app.include_router(resource.router)
app.include_router(ai.router)
app.include_router(analyzer_resume.router) # Now attached to the correct app instance

@app.get("/")
def root():
    return {"message": "Pathora Backend Running"}