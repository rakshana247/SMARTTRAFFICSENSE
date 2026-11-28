from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import Base, engine
from app.routers.api import router

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Smart TrafficSense API", version="1.0.0",
              description="AI-assisted traffic monitoring, incidents, routing, weather and analytics.")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_credentials=True,
                   allow_methods=["*"], allow_headers=["*"])
app.include_router(router)

@app.get("/")
def root():
    return {"message": "Smart TrafficSense API is running", "docs": "/docs", "health": "/health"}