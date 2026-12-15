"""Renderiza cada escena animada a un loop de video (public/media/<id>.mp4 + póster + contadores).

Los visitantes del sitio solo reciben el video y una serie de contadores agregados: nunca los puntos
ni los polígonos. Requiere el servidor de desarrollo (npx vite --port 5173) y ffmpeg en el PATH.

Uso:  python scripts/renderizar.py [escena ...]      (por defecto: todas)
"""
import json
import shutil
import subprocess
import sys
import time
from pathlib import Path
from playwright.sync_api import sync_playwright

BASE = "http://localhost:5173"
RAIZ = Path(__file__).resolve().parents[1]
MEDIA = RAIZ / "public" / "media"
FRAMES = RAIZ / "_frames"
MEDIA.mkdir(parents=True, exist_ok=True)

FPS = 25
ESCENAS = {
    # id: (segundos de animación, segundos quieto al final, tamaño)
    "yahuarcocha": (22, 3, (1600, 800)),
    "poligono-carnico": (18, 3, (1600, 800)),
    "oyambaro": (20, 3, (1600, 800)),
}
CADA = 5  # se guarda el contador cada 5 cuadros


def renderizar(pag, id_: str):
    seg, quieto, (w, h) = ESCENAS[id_]
    pag.set_viewport_size({"width": w, "height": h})
    pag.goto(f"{BASE}/render/{id_}")
    pag.wait_for_function("window.__render && window.__render.listo", timeout=90000)
    carpeta = FRAMES / id_
    shutil.rmtree(carpeta, ignore_errors=True)
    carpeta.mkdir(parents=True)
    n = seg * FPS
    cuadros = []
    t0 = time.time()
    for i in range(n + 1):
        info = pag.evaluate(f"window.__render.fijar({i / n})")
        pag.screenshot(path=str(carpeta / f"f{i:04d}.jpg"), type="jpeg", quality=92)
        if i % CADA == 0:
            cuadros.append({"c": info["contador"], "r": info["reloj"]})
        if i % 100 == 0:
            print(f"  {id_}: {i}/{n} ({time.time() - t0:.0f} s)", flush=True)
    # cuadros del final quieto
    for _ in range(quieto * FPS // CADA):
        cuadros.append(cuadros[-1])
    salida = MEDIA / f"{id_}.mp4"
    subprocess.run([
        "ffmpeg", "-v", "error", "-y", "-framerate", str(FPS), "-i", str(carpeta / "f%04d.jpg"),
        "-vf", f"tpad=stop_mode=clone:stop_duration={quieto},scale={w}:-2",
        "-c:v", "libx264", "-preset", "slow", "-crf", "27", "-pix_fmt", "yuv420p", "-an", "-movflags", "+faststart",
        str(salida),
    ], check=True)
    shutil.copy(carpeta / f"f{n:04d}.jpg", MEDIA / f"{id_}.jpg")
    (MEDIA / f"{id_}.json").write_text(
        json.dumps({"fps": FPS, "cada": CADA, "cuadros": cuadros}, ensure_ascii=False, separators=(",", ":")),
        encoding="utf-8")
    shutil.rmtree(carpeta, ignore_errors=True)
    print(f"  listo {salida.name}: {salida.stat().st_size / 1e6:.1f} MB", flush=True)


if __name__ == "__main__":
    ids = sys.argv[1:] or list(ESCENAS)
    with sync_playwright() as p:
        nav = p.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
        pag = nav.new_page(device_scale_factor=1)
        for id_ in ids:
            renderizar(pag, id_)
        nav.close()
