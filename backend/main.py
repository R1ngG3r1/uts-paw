from typing import Annotated, Literal

from fastapi import Depends, FastAPI, HTTPException, Response
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy import select
from sqlalchemy.orm import Session

from database import get_db
from models import Item, Kategori

app = FastAPI(title="API Koleksi Tanaman")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

DB = Annotated[Session, Depends(get_db)]


class ItemIn(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    judul: str = Field(min_length=3)
    kategori: str
    namaLatin: str | None = None
    frekuensiSiram: int | None = Field(default=None, ge=0)
    kebutuhanCahaya: Literal["tinggi", "sedang", "teduh"]
    favorit: bool = False


class ItemOut(ItemIn):
    id: int


def respons_item(item: Item, kategori: str) -> ItemOut:
    return ItemOut(
        id=item.id,
        judul=item.judul,
        kategori=kategori,
        namaLatin=item.nama_latin,
        frekuensiSiram=item.frekuensi_siram,
        kebutuhanCahaya=item.kebutuhan_cahaya,
        favorit=item.favorit,
    )


def nilai_item(data: ItemIn, db: Session) -> dict:
    kategori_id = db.scalar(
        select(Kategori.id).where(Kategori.nama == data.kategori)
    )
    if kategori_id is None:
        raise HTTPException(status_code=422, detail="Kategori tidak ditemukan")

    return {
        "kategori_id": kategori_id,
        "judul": data.judul,
        "nama_latin": data.namaLatin,
        "frekuensi_siram": data.frekuensiSiram,
        "kebutuhan_cahaya": data.kebutuhanCahaya,
        "favorit": data.favorit,
    }


def cari_item(item_id: int, db: Session) -> Item:
    item = db.get(Item, item_id)
    if item is None:
        raise HTTPException(status_code=404, detail="Tanaman tidak ditemukan")
    return item


@app.get("/item", response_model=list[ItemOut])
def daftar_item(db: DB):
    query = (
        select(Item, Kategori.nama)
        .join(Kategori, Kategori.id == Item.kategori_id)
        .order_by(Item.id)
    )
    return [respons_item(item, kategori) for item, kategori in db.execute(query)]


@app.post("/item", response_model=ItemOut, status_code=201)
def tambah_item(data: ItemIn, db: DB):
    item = Item(**nilai_item(data, db))
    db.add(item)
    db.commit()
    db.refresh(item)
    return respons_item(item, data.kategori)


@app.put("/item/{item_id}", response_model=ItemOut)
def ubah_item(item_id: int, data: ItemIn, db: DB):
    item = cari_item(item_id, db)
    for kolom, nilai in nilai_item(data, db).items():
        setattr(item, kolom, nilai)

    db.commit()
    db.refresh(item)
    return respons_item(item, data.kategori)


@app.delete("/item/{item_id}", status_code=204)
def hapus_item(item_id: int, db: DB):
    item = cari_item(item_id, db)
    db.delete(item)
    db.commit()
    return Response(status_code=204)