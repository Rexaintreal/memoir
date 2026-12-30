from fastapi import FastAPI, Request
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates

app = FastAPI()
app.mount("/static", StaticFiles(directory = "app/static"), name="static")
templates = Jinja2Templates(directory="app/templates")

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