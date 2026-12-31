from pathlib import Path
from fastapi import FastAPI, Request
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates

BASE_DIR = Path(__file__).resolve().parent

app = FastAPI()
app.mount("/static", StaticFiles(directory=BASE_DIR / "static"), name="static")
templates = Jinja2Templates(directory=BASE_DIR / "templates")

@app.get("/")
def index(request: Request):
    return templates.TemplateResponse(request, "index.html")

@app.get("/write")
def write(request: Request):
    return templates.TemplateResponse(request, "write.html")

@app.get("/journals")
def journals(request: Request):
    return templates.TemplateResponse(request, "journals.html")

@app.get("/entry")
def entry(request: Request):
    return templates.TemplateResponse(request, "entry.html")

@app.get("/calendar")
def calendar(request: Request):
    return templates.TemplateResponse(request, "calendar.html")

@app.get("/profile")
def profile(request: Request):
    return templates.TemplateResponse(request, "profile.html")