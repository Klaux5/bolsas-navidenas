"""
Optimiza las fotos originales para la landing.

Entrada (carpeta ignorada por git):
    originales/bolsas/g1.jpg, g2.jpg, g3.jpg, p1.jpg, p2.jpg   (nombre = id en js/catalogo.js)
    originales/tarjetas/01.jpg ... 12.jpg
    originales/og.jpg                                          (opcional: imagen para vista previa al compartir)

Salida:
    assets/img/bolsas/{id}-480.webp, {id}-960.webp
    assets/img/tarjetas/{id}.webp      (400 px de alto)
    assets/img/og.jpg                  (1200 x 630)

Qué hace con cada imagen:
- Aplica la orientación EXIF y luego descarta TODOS los metadatos (incluida la ubicación GPS).
- Redimensiona por ancho/alto sin recortar (respeta la proporción).
- Convierte a WebP calidad 80.
- Informa la proporción detectada para ajustar --ratio-bolsa / --ratio-tarjeta en css/styles.css.

Uso:
    pip install pillow
    python scripts/optimizar_imagenes.py
"""

from fractions import Fraction
from pathlib import Path

from PIL import Image, ImageOps

RAIZ = Path(__file__).resolve().parent.parent
ORIGEN = RAIZ / "originales"
DESTINO = RAIZ / "assets" / "img"
EXTENSIONES = {".jpg", ".jpeg", ".png", ".webp"}
CALIDAD = 80
CREMA = (255, 248, 225)


def abrir_limpia(ruta: Path) -> Image.Image:
    """Abre, corrige orientación y devuelve una copia sin metadatos."""
    with Image.open(ruta) as img:
        img = ImageOps.exif_transpose(img)
        tiene_alfa = img.mode in ("RGBA", "LA") or "transparency" in img.info
        img = img.convert("RGBA" if tiene_alfa else "RGB")
        # Reconstruir desde los píxeles crudos garantiza que no viaje ningún metadato.
        return Image.frombytes(img.mode, img.size, img.tobytes())


def redimensionar(img: Image.Image, ancho=None, alto=None) -> Image.Image:
    w, h = img.size
    if ancho:
        nuevo = (ancho, round(h * ancho / w))
    else:
        nuevo = (round(w * alto / h), alto)
    if nuevo[0] >= w:  # nunca ampliar
        return img.copy()
    return img.resize(nuevo, Image.LANCZOS)


def guardar_webp(img: Image.Image, ruta: Path) -> None:
    ruta.parent.mkdir(parents=True, exist_ok=True)
    img.save(ruta, "WEBP", quality=CALIDAD, method=6)
    print(f"  {ruta.relative_to(RAIZ)}  {img.size[0]}x{img.size[1]}  {ruta.stat().st_size / 1024:.0f} KB")


def proporcion(img: Image.Image) -> str:
    f = Fraction(img.size[0], img.size[1]).limit_denominator(20)
    return f"{f.numerator} / {f.denominator}"


def archivos(carpeta: Path):
    return sorted(p for p in carpeta.glob("*") if p.suffix.lower() in EXTENSIONES)


def procesar_bolsas():
    print("Bolsas:")
    ratios = set()
    for ruta in archivos(ORIGEN / "bolsas"):
        img = abrir_limpia(ruta)
        ratios.add(proporcion(img))
        for ancho in (480, 960):
            guardar_webp(redimensionar(img, ancho=ancho), DESTINO / "bolsas" / f"{ruta.stem}-{ancho}.webp")
    informar(ratios, "--ratio-bolsa")


def procesar_tarjetas():
    print("Tarjetas:")
    ratios = set()
    for ruta in archivos(ORIGEN / "tarjetas"):
        img = abrir_limpia(ruta)
        ratios.add(proporcion(img))
        guardar_webp(redimensionar(img, alto=400), DESTINO / "tarjetas" / f"{ruta.stem}.webp")
    informar(ratios, "--ratio-tarjeta")


def procesar_og():
    candidatos = [p for p in ORIGEN.glob("og.*") if p.suffix.lower() in EXTENSIONES]
    if not candidatos:
        return
    print("Vista previa (og):")
    img = abrir_limpia(candidatos[0]).convert("RGB")
    img.thumbnail((1200, 630), Image.LANCZOS)
    lienzo = Image.new("RGB", (1200, 630), CREMA)  # se centra sin recortar
    lienzo.paste(img, ((1200 - img.width) // 2, (630 - img.height) // 2))
    ruta = DESTINO / "og.jpg"
    lienzo.save(ruta, "JPEG", quality=82, optimize=True, progressive=True)
    print(f"  {ruta.relative_to(RAIZ)}  1200x630  {ruta.stat().st_size / 1024:.0f} KB")


def informar(ratios: set, variable: str):
    if not ratios:
        print("  (sin archivos)")
    elif len(ratios) == 1:
        print(f"  Proporción común: en css/styles.css usar  {variable}: {next(iter(ratios))};")
    else:
        print(f"  AVISO: proporciones distintas {sorted(ratios)}. Se verán con relleno crema (sin recorte).")


if __name__ == "__main__":
    procesar_bolsas()
    procesar_tarjetas()
    procesar_og()
