from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import jwt
from passlib.context import CryptContext

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Security
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer()
SECRET_KEY = os.environ.get('SECRET_KEY', 'your-secret-key-change-in-production')
ALGORITHM = "HS256"

# Create the main app
app = FastAPI()
api_router = APIRouter(prefix="/api")

# Models
class UserRegister(BaseModel):
    email: EmailStr
    password: str
    name: str
    skills: List[str] = []
    bio: str = ""
    experience_level: str = "Beginner"

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    email: EmailStr
    name: str
    skills: List[str]
    bio: str
    experience_level: str
    created_at: str

class UserUpdate(BaseModel):
    name: Optional[str] = None
    skills: Optional[List[str]] = None
    bio: Optional[str] = None
    experience_level: Optional[str] = None

class TeamCreate(BaseModel):
    name: str
    description: str
    hackathon_name: str
    skills_needed: List[str]
    max_members: int = 5

class Team(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    name: str
    description: str
    hackathon_name: str
    skills_needed: List[str]
    max_members: int
    current_members: List[dict]
    creator_id: str
    created_at: str

class TeamUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    hackathon_name: Optional[str] = None
    skills_needed: Optional[List[str]] = None
    max_members: Optional[int] = None

class TokenResponse(BaseModel):
    access_token: str
    token_type: str
    user: User

# Helper functions
def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def create_access_token(data: dict) -> str:
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(days=7)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)) -> dict:
    try:
        token = credentials.credentials
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id = payload.get("sub")
        if user_id is None:
            raise HTTPException(status_code=401, detail="Invalid token")
        
        user = await db.users.find_one({"id": user_id}, {"_id": 0})
        if user is None:
            raise HTTPException(status_code=401, detail="User not found")
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")

# Auth Routes
@api_router.post("/auth/register", response_model=TokenResponse)
async def register(user_data: UserRegister):
    # Check if user exists
    existing_user = await db.users.find_one({"email": user_data.email}, {"_id": 0})
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Create user
    user_id = str(uuid.uuid4())
    hashed_pwd = hash_password(user_data.password)
    user_doc = {
        "id": user_id,
        "email": user_data.email,
        "password_hash": hashed_pwd,
        "name": user_data.name,
        "skills": user_data.skills,
        "bio": user_data.bio,
        "experience_level": user_data.experience_level,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.users.insert_one(user_doc)
    
    # Create token
    access_token = create_access_token({"sub": user_id})
    
    # Return user without password
    user_doc.pop("password_hash")
    return TokenResponse(
        access_token=access_token,
        token_type="bearer",
        user=User(**user_doc)
    )

@api_router.post("/auth/login", response_model=TokenResponse)
async def login(credentials: UserLogin):
    user = await db.users.find_one({"email": credentials.email}, {"_id": 0})
    if not user or not verify_password(credentials.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    access_token = create_access_token({"sub": user["id"]})
    user.pop("password_hash")
    
    return TokenResponse(
        access_token=access_token,
        token_type="bearer",
        user=User(**user)
    )

# User Routes
@api_router.get("/users/me", response_model=User)
async def get_me(current_user: dict = Depends(get_current_user)):
    return User(**current_user)

@api_router.put("/users/me", response_model=User)
async def update_me(user_update: UserUpdate, current_user: dict = Depends(get_current_user)):
    update_data = {k: v for k, v in user_update.model_dump().items() if v is not None}
    
    if update_data:
        await db.users.update_one(
            {"id": current_user["id"]},
            {"$set": update_data}
        )
    
    updated_user = await db.users.find_one({"id": current_user["id"]}, {"_id": 0, "password_hash": 0})
    return User(**updated_user)

# Team Routes
@api_router.get("/teams", response_model=List[Team])
async def get_teams(search: Optional[str] = None, skill: Optional[str] = None):
    query = {}
    if search:
        query["$or"] = [
            {"name": {"$regex": search, "$options": "i"}},
            {"hackathon_name": {"$regex": search, "$options": "i"}}
        ]
    if skill:
        query["skills_needed"] = {"$regex": skill, "$options": "i"}
    
    teams = await db.teams.find(query, {"_id": 0}).to_list(1000)
    return [Team(**team) for team in teams]

@api_router.post("/teams", response_model=Team)
async def create_team(team_data: TeamCreate, current_user: dict = Depends(get_current_user)):
    team_id = str(uuid.uuid4())
    
    # Creator is the first member
    creator_member = {
        "user_id": current_user["id"],
        "name": current_user["name"],
        "email": current_user["email"],
        "skills": current_user["skills"],
        "joined_at": datetime.now(timezone.utc).isoformat()
    }
    
    team_doc = {
        "id": team_id,
        "name": team_data.name,
        "description": team_data.description,
        "hackathon_name": team_data.hackathon_name,
        "skills_needed": team_data.skills_needed,
        "max_members": team_data.max_members,
        "current_members": [creator_member],
        "creator_id": current_user["id"],
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.teams.insert_one(team_doc)
    return Team(**team_doc)

@api_router.get("/teams/{team_id}", response_model=Team)
async def get_team(team_id: str):
    team = await db.teams.find_one({"id": team_id}, {"_id": 0})
    if not team:
        raise HTTPException(status_code=404, detail="Team not found")
    return Team(**team)

@api_router.put("/teams/{team_id}", response_model=Team)
async def update_team(team_id: str, team_update: TeamUpdate, current_user: dict = Depends(get_current_user)):
    team = await db.teams.find_one({"id": team_id}, {"_id": 0})
    if not team:
        raise HTTPException(status_code=404, detail="Team not found")
    
    if team["creator_id"] != current_user["id"]:
        raise HTTPException(status_code=403, detail="Only team creator can update")
    
    update_data = {k: v for k, v in team_update.model_dump().items() if v is not None}
    
    if update_data:
        await db.teams.update_one({"id": team_id}, {"$set": update_data})
    
    updated_team = await db.teams.find_one({"id": team_id}, {"_id": 0})
    return Team(**updated_team)

@api_router.delete("/teams/{team_id}")
async def delete_team(team_id: str, current_user: dict = Depends(get_current_user)):
    team = await db.teams.find_one({"id": team_id}, {"_id": 0})
    if not team:
        raise HTTPException(status_code=404, detail="Team not found")
    
    if team["creator_id"] != current_user["id"]:
        raise HTTPException(status_code=403, detail="Only team creator can delete")
    
    await db.teams.delete_one({"id": team_id})
    return {"message": "Team deleted successfully"}

@api_router.post("/teams/{team_id}/join", response_model=Team)
async def join_team(team_id: str, current_user: dict = Depends(get_current_user)):
    team = await db.teams.find_one({"id": team_id}, {"_id": 0})
    if not team:
        raise HTTPException(status_code=404, detail="Team not found")
    
    # Check if already a member
    if any(m["user_id"] == current_user["id"] for m in team["current_members"]):
        raise HTTPException(status_code=400, detail="Already a member")
    
    # Check if team is full
    if len(team["current_members"]) >= team["max_members"]:
        raise HTTPException(status_code=400, detail="Team is full")
    
    new_member = {
        "user_id": current_user["id"],
        "name": current_user["name"],
        "email": current_user["email"],
        "skills": current_user["skills"],
        "joined_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.teams.update_one(
        {"id": team_id},
        {"$push": {"current_members": new_member}}
    )
    
    updated_team = await db.teams.find_one({"id": team_id}, {"_id": 0})
    return Team(**updated_team)

@api_router.post("/teams/{team_id}/leave", response_model=Team)
async def leave_team(team_id: str, current_user: dict = Depends(get_current_user)):
    team = await db.teams.find_one({"id": team_id}, {"_id": 0})
    if not team:
        raise HTTPException(status_code=404, detail="Team not found")
    
    # Creator cannot leave their own team
    if team["creator_id"] == current_user["id"]:
        raise HTTPException(status_code=400, detail="Creator cannot leave team. Delete it instead.")
    
    # Check if member
    if not any(m["user_id"] == current_user["id"] for m in team["current_members"]):
        raise HTTPException(status_code=400, detail="Not a member")
    
    await db.teams.update_one(
        {"id": team_id},
        {"$pull": {"current_members": {"user_id": current_user["id"]}}}
    )
    
    updated_team = await db.teams.find_one({"id": team_id}, {"_id": 0})
    return Team(**updated_team)

# Include router
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
