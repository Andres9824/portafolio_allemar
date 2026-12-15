"""Genera los datos anonimizados del ecosistema a partir de las bases originales.

Las bases originales viven fuera del repositorio (Documentos/...). Este script escribe
en datos_render/ (no se publica: solo alimenta los loops de video) y en cases/resumenes/ (cifras agregadas)
campos no identificables:
  - sin nombres, telefonos, cedulas, medidores, claves catastrales, fotos ni nombres de negocios;
  - encuestadores reemplazados por un numero de brigadista;
  - puntos de hogares y negocios desplazados al azar entre 12 y 25 m (semilla fija);
  - indicadores sociales solo como totales agregados.

Uso:  python scripts/preparar_datos_publicos.py
"""
from __future__ import annotations

import json
import math
import random
from datetime import datetime, timezone, timedelta
from pathlib import Path

import pandas as pd

DOCS = Path(__file__).resolve().parents[2]
RAIZ = Path(__file__).resolve().parents[1]
# Los puntos y polígonos solo se usan para renderizar los loops de video: NO se publican.
SALIDA = RAIZ / "datos_render"
# Los resúmenes agregados sí van en el sitio (cifras y gráficos de barras).
RESUMENES = RAIZ / "cases" / "resumenes"
SALIDA.mkdir(parents=True, exist_ok=True)
RESUMENES.mkdir(parents=True, exist_ok=True)
EC = timezone(timedelta(hours=-5))
rng = random.Random(20261214)


def desplazar(lon: float, lat: float, min_m: float = 12, max_m: float = 25) -> tuple[float, float]:
    d = rng.uniform(min_m, max_m)
    a = rng.uniform(0, 2 * math.pi)
    dlat = d * math.cos(a) / 111_320
    dlon = d * math.sin(a) / (111_320 * math.cos(math.radians(lat)))
    return round(lon + dlon, 6), round(lat + dlat, 6)


def epoch(valor) -> int | None:
    if valor is None or (isinstance(valor, float) and math.isnan(valor)) or valor is pd.NaT:
        return None
    t = pd.Timestamp(valor)
    if t.tzinfo is None:
        t = t.tz_localize(EC)
    return int(t.timestamp())


def col(df: pd.DataFrame, prefijo: str) -> str:
    return next(c for c in df.columns if str(c).startswith(prefijo))


def guardar(nombre: str, datos) -> None:
    ruta = (RESUMENES / nombre.replace("_resumen", "").replace("poligono_carnico", "poligono-carnico")) if "_resumen" in nombre else SALIDA / nombre
    ruta.write_text(json.dumps(datos, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"  {nombre}: {ruta.stat().st_size / 1024:.0f} KB")


# ---------------------------------------------------------------- Yahuarcocha
def yahuarcocha() -> None:
    base = DOCS / "consultoria_yahuracocha" / "03_LEVANTAMIENTO_CAMPO" / "Encuestas_resultados"
    h = pd.read_excel(base / "Micro-Encuesta_Hogares_Yahuarcocha_Homologada.xlsx", sheet_name="Datos")
    n = pd.read_excel(base / "Encuesta_Actividades_Económicas_y_Turísticas_Yahuarcocha_Homologada.xlsx", sheet_name="Datos")

    nombres = sorted(set(h[col(h, "Nombre del Encuestador")].dropna()) | set(n[col(n, "Nombre del Encuestador")].dropna()))
    rng_b = random.Random(7)
    rng_b.shuffle(nombres)
    brigadista = {nom: i for i, nom in enumerate(nombres)}

    def resultado(v: str) -> str:
        v = str(v)
        return "efectiva" if v.startswith("1") else "rechazo" if v.startswith("2") else "ausente"

    def actividad(v) -> str:
        if not isinstance(v, str):
            return "sin dato"
        return v.split(". ", 1)[-1].split(" (")[0]

    visitas = []
    for df, tipo in ((h, "hogar"), (n, "negocio")):
        lat_c, lon_c = col(df, "_Coordenadas GPS (WGS84)_latitude"), col(df, "_Coordenadas GPS (WGS84)_longitude")
        enc_c, res_c = col(df, "Nombre del Encuestador"), col(df, "Resultado de la Visita")
        for _, r in df.iterrows():
            if pd.isna(r[lat_c]) or pd.isna(r[enc_c]):
                continue
            lon, lat = desplazar(float(r[lon_c]), float(r[lat_c]))
            v = {"t": epoch(r["end"]) or epoch(r["start"]), "lon": lon, "lat": lat, "b": brigadista[r[enc_c]],
                 "k": tipo, "r": resultado(r[res_c])}
            if tipo == "negocio":
                v["a"] = actividad(r.get("Actividad (consolidada)"))
            visitas.append(v)
    visitas.sort(key=lambda v: v["t"])

    efectivas = h[h[col(h, "Resultado de la Visita")].astype(str).str.startswith("1")]
    personas = pd.to_numeric(efectivas[col(h, "P1. ")], errors="coerce")
    ingreso = efectivas[col(h, "P4.")].astype(str).str.split(". ", n=1).str[-1].value_counts()
    neg_ef = n[n[col(n, "Resultado de la Visita")].astype(str).str.startswith("1")]
    resumen = {
        "hogares_visitados": int(len(h)), "hogares_efectivos": int(len(efectivas)),
        "negocios_visitados": int(len(n)), "negocios_efectivos": int(len(neg_ef)),
        "personas_en_hogares": int(personas.sum()), "personas_por_hogar": round(float(personas.mean()), 1),
        "brigadistas": len(nombres),
        "dias": sorted({datetime.fromtimestamp(v["t"], EC).strftime("%Y-%m-%d") for v in visitas}),
        "ingreso_hogar": {k: int(v) for k, v in ingreso.items()},
        "actividades_negocios": {k: int(v) for k, v in pd.Series([actividad(x) for x in n["Actividad (consolidada)"]]).value_counts().items()},
    }
    guardar("yahuarcocha_visitas.json", visitas)
    guardar("yahuarcocha_resumen.json", resumen)


# ---------------------------------------------------------------- Poligono carnico
def poligono_carnico() -> None:
    carpeta = sorted((DOCS / "levantamiento_predios_nube" / "resultados").iterdir())[-1]
    g = json.loads(next(carpeta.glob("levantamiento_predios_*.geojson")).read_text(encoding="utf-8"))

    def uso(v: str) -> str:
        v = (v or "").lower()
        if v.startswith("mixto"):
            return "Mixto"
        for clave, nombre in (("residencial", "Residencial"), ("agropecuario", "Agropecuario"),
                              ("equipamiento", "Equipamiento"), ("comercio", "Comercio y servicios"),
                              ("sin uso", "Sin uso evidente")):
            if v.startswith(clave):
                return nombre
        return "Otro / no aplica"

    def redondear(coords):
        if isinstance(coords[0], (int, float)):
            return [round(coords[0], 6), round(coords[1], 6)]
        return [redondear(c) for c in coords]

    feats = []
    for f in g["features"]:
        p = f["properties"]
        if f.get("geometry") is None:
            continue
        feats.append({"type": "Feature", "geometry": {"type": f["geometry"]["type"], "coordinates": redondear(f["geometry"]["coordinates"])},
                      "properties": {"t": epoch(p.get("fin")) if p.get("fin") else None,
                                     "uso": uso(p.get("uso_suelo")), "estado": p.get("estado") or "",
                                     "area": round(float(p.get("area_m2") or 0))}})
    feats.sort(key=lambda f: f["properties"]["t"] or 0)
    guardar("poligono_carnico_predios.geojson", {"type": "FeatureCollection", "features": feats})
    usos = pd.Series([f["properties"]["uso"] for f in feats]).value_counts()
    guardar("poligono_carnico_resumen.json", {
        "poligonos": len(feats), "usos": {k: int(v) for k, v in usos.items()},
        "dias": sorted({datetime.fromtimestamp(f["properties"]["t"], EC).strftime("%Y-%m-%d") for f in feats if f["properties"]["t"]}),
    })


# ---------------------------------------------------------------- Oyambaro
def oyambaro() -> None:
    base = DOCS / "proyecto_oyambaro" / "02_Bases_Datos_y_Respaldos" / "respaldo_final_2026-12-04"
    g = json.loads((base / "puntos_censo_oyambaro_2026.geojson").read_text(encoding="utf-8"))
    enc = pd.read_csv(base / "encuestas_bruto_servidor.csv").drop_duplicates("instanceID", keep="last").set_index("instanceID")
    puntos = []
    for f in g["features"]:
        p = f["properties"]
        if p.get("estado") != "finalizada" or not f.get("geometry"):
            continue
        lon, lat = f["geometry"]["coordinates"][:2]
        lon, lat = desplazar(lon, lat)
        t = epoch(enc.loc[p["instanceID"], "end"]) if p["instanceID"] in enc.index else None
        personas = p.get("personas_hogar") if isinstance(p.get("personas_hogar"), (int, float)) else 0
        puntos.append({"t": t, "lon": lon, "lat": lat, "p": int(personas or 0),
                       "r": p.get("resultado_visita") or "", "u": p.get("uso_edificacion") or "", "m": p.get("macrolote")})
    puntos = [x for x in puntos if x["t"]]
    puntos.sort(key=lambda x: x["t"])
    por_macrolote = pd.DataFrame(puntos).groupby("m").agg(puntos=("p", "size"), personas=("p", "sum"))
    guardar("oyambaro_puntos.json", puntos)
    guardar("oyambaro_resumen.json", {
        "puntos": len(puntos), "personas": int(sum(x["p"] for x in puntos)),
        "hogares_con_personas": sum(1 for x in puntos if x["p"] > 0),
        "macrolotes": int((por_macrolote.index != 0).sum()),
        "dias": sorted({datetime.fromtimestamp(x["t"], EC).strftime("%Y-%m-%d") for x in puntos}),
    })


if __name__ == "__main__":
    print("Generando datos publicos en", SALIDA)
    yahuarcocha()
    poligono_carnico()
    oyambaro()
