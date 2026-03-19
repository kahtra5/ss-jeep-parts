import json
import os
from pathlib import Path
from typing import Optional

from fastapi import FastAPI, Depends, Request, Form, UploadFile, File
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from fastapi.responses import RedirectResponse
from sqlalchemy.orm import Session
from sqlalchemy import or_

from app.db import get_db, init_db
from app.models import Product
from app.schemas import ProductCreate, ProductOut
from app.uploads import save_upload, UPLOADS_DIR, ensure_uploads_dir

app = FastAPI(title="Parts Catalogue")

PROJECT_ROOT = Path(__file__).resolve().parent.parent
STATIC_PATH = Path(__file__).resolve().parent / "static"
templates = Jinja2Templates(directory=str(Path(__file__).resolve().parent / "templates"))
templates.env.filters["tojson"] = lambda v: json.dumps(v)

ensure_uploads_dir()
app.mount("/static", StaticFiles(directory=str(STATIC_PATH)), name="static")
app.mount("/uploads", StaticFiles(directory=str(UPLOADS_DIR)), name="uploads")


@app.on_event("startup")
def startup():
    init_db()
    ensure_uploads_dir()


def get_whatsapp_number() -> str:
    return os.getenv("OWNER_WHATSAPP_NUMBER", "").strip().replace(" ", "").replace("+", "")


@app.get("/")
def catalogue_page(request: Request, db: Session = Depends(get_db)):
    products = db.query(Product).order_by(Product.created_at.desc()).all()
    brands = sorted({p.brand for p in products})
    product_list = [ProductOut.from_orm(p) for p in products]
    products_json = [p.to_dict() for p in product_list]
    return templates.TemplateResponse(
        "index.html",
        {
            "request": request,
            "products": product_list,
            "products_json": products_json,
            "brands": brands,
        },
    )


@app.get("/admin")
def admin_page(request: Request, db: Session = Depends(get_db)):
    brands = db.query(Product.brand).distinct().all()
    brands_list = sorted({b[0] for b in brands})
    added = request.query_params.get("added") == "1"
    return templates.TemplateResponse("admin.html", {"request": request, "brands": brands_list, "added": added})


@app.get("/api/products")
def list_products(
    db: Session = Depends(get_db),
    q: Optional[str] = None,
    brand: Optional[str] = None,
):
    query = db.query(Product).order_by(Product.created_at.desc())
    if q:
        query = query.filter(or_(Product.name.ilike(f"%{q}%"), Product.brand.ilike(f"%{q}%")))
    if brand:
        query = query.filter(Product.brand == brand)
    products = query.all()
    return {"products": [ProductOut.from_orm(p) for p in products]}


@app.post("/admin/products")
def create_product(
    request: Request,
    db: Session = Depends(get_db),
    name: str = Form(...),
    brand: str = Form(...),
    price: str = Form(...),
    description: Optional[str] = Form(None),
    image: Optional[UploadFile] = File(None),
):
    image_url = None
    if image and image.filename:
        content = image.file.read()
        if content:
            image_url = save_upload(content, image.filename)

    data = ProductCreate(name=name, brand=brand, price=price, image_url=image_url, description=description)
    product = Product(
        name=data.name,
        brand=data.brand,
        price=data.price,
        image_url=data.image_url,
        description=data.description,
    )
    db.add(product)
    db.commit()
    db.refresh(product)
    return RedirectResponse(url="/admin?added=1", status_code=303)


# Expose WhatsApp number to frontend
@app.get("/api/config")
def config():
    return {"whatsapp_number": get_whatsapp_number()}
