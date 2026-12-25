"""Dibuja las piezas de la ciudad y exporta un .glb por etapa. Uso, desde integral/:

    blender --background --python blender/ciudad.py            # todo, unos 10 minutos
    blender --background --python blender/ciudad.py -- sol     # solo esa función
    blender --background --python blender/ciudad.py -- escudo  # todos los escudos

Este guion es la fuente: ciudad.blend se regenera con él y sirve para mirar las piezas en Blender.
"""
import sys
from math import cos, pi, sin
from pathlib import Path

import bpy

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI))
sys.dont_write_bytecode = True
from piezas import FPS, NADA, Pieza, alerta, ancla, aparece, baja, caja, cilindro, engranaje, esfera, exportar, lleva, quieto, salto, unir, viaja  # noqa: E402
from escudos import ESCUDOS  # noqa: E402
from personaje import personaje  # noqa: E402
from tecnologias import TORRES_DE_TECNOLOGIA  # noqa: E402

CONTENIDO = AQUI.parent / 'contenido'
SUELO = 0.2


PISO = 0.75
BAJO = 2.9  # Donde acaba el laboratorio a pie de calle y empiezan las plantas.
FONDO = 2.1  # Las plantas van detrás: por delante taparían la maquinaria.


def franja(x, z, ancho, y, ventanas):
    """Una planta de oficinas: forjado, cristal y ventanas encendidas a ratos."""
    hueco = ancho / ventanas
    luces = [caja(x - ancho / 2 + hueco * (i + 0.5), y - 0.79, z + 0.28, hueco * 0.62, 0.04, 0.28, 'Luz' if (i * 3 + round(z * 10)) % 4 else 'Metal', 0) for i in range(ventanas)]
    return [caja(x, y, z + 0.08, ancho, 1.56, PISO - 0.08, 'Fachada', 0.03), *luces]


def piso_java(i, z):
    """Bloques desplazados, uno sobre otro."""
    x, ancho = (-0.45, 0.35, -0.15, 0.5, 0)[i], (5.6, 5, 4.4, 3.8, 3.2)[i]
    return [caja(x, FONDO, z, ancho + 0.16, 1.7, 0.09, 'Java', 0.02), *franja(x, z, ancho, FONDO, 7 - i)]


def piso_datos(i, z):
    """Dos silos de datos, con sus anillos."""
    partes = []
    for x in (-1.3, 1.3):
        partes += [cilindro(x, FONDO, z + 0.08, 0.82, PISO - 0.08, 'Fachada', 20), cilindro(x, FONDO, z, 0.9, 0.09, 'Datos', 20, bisel=0), cilindro(x, FONDO, z + 0.38, 0.84, 0.09, 'Luz', 20, bisel=0)]
    return partes + ([caja(0, FONDO, z + 0.1, 1.2, 0.5, 0.3, 'Casco', 0.03)] if i % 2 else [])


def piso_spring(i, z):
    """Terrazas con jardín, cada una más pequeña."""
    ancho = 5.6 - i * 0.75
    plantas = [esfera(lado * (ancho / 2 + 0.02), FONDO - 0.5 + d, z + 0.2, 0.2, 'Planta') for lado in (-1, 1) for d in (0, 0.55)]
    return [caja(0, FONDO, z, ancho + 0.5, 1.7, 0.1, 'Spring', 0.03), *franja(0, z, ancho - 0.3, FONDO, 7 - i), *plantas]


def piso_arquitectura(i, z):
    """Dos torres unidas por puentes."""
    partes = []
    for x in (-1.75, 1.75):
        partes += [caja(x, FONDO, z, 1.96, 1.7, 0.09, 'Arquitectura', 0.02), *franja(x, z, 1.8, FONDO, 3)]
    return partes + ([caja(0, FONDO, z + 0.12, 1.7, 0.6, 0.32, 'Cristal', 0.02), caja(0, FONDO, z + 0.06, 1.7, 0.7, 0.07, 'Oro', 0.01)] if i % 2 else [])


def piso_comun(i, z):
    return [caja(0, FONDO, z, 4.4, 1.7, 0.09, 'Metal', 0.02), *franja(0, z, 4.2, FONDO, 6)]


TORRES = {'Java': piso_java, 'Datos': piso_datos, 'Spring': piso_spring, 'Arquitectura': piso_arquitectura, 'Modulo': piso_comun}


def edificio(pieza, ruta, pasos=4):
    """Un laboratorio abierto a la calle y, encima, una planta por cada paso que se aprende."""
    plaza = unir('plaza', [
        caja(0, 0, 0, 8, 6, SUELO, 'Plaza', 0.06), caja(0, -2.85, SUELO, 7.7, 0.07, 0.02, 'Luz', 0), caja(3.85, 0, SUELO, 0.07, 5.6, 0.02, 'Luz', 0),
        *[caja(x, 0, SUELO, 0.03, 5.6, 0.01, 'Solar', 0) for x in (-2, 0, 2)],
    ], (0, 0, 0))
    bajo = unir('bajo', [
        caja(0, 2.86, SUELO, 7.8, 0.2, BAJO - SUELO - 0.12, 'Casco', 0.05), caja(-3.88, 0.1, SUELO, 0.2, 5.6, 0.8, 'Casco', 0.05),
        caja(-3.88, 0.1, 1, 0.1, 5.5, 0.55, 'Cristal', 0.01), caja(-3.88, 0.1, 1.55, 0.22, 5.6, 0.07, ruta, 0.02),
        *[caja(-2.75 + i * 1.83, 2.74, 1.25, 1.35, 0.06, 1.1, 'Fachada', 0.02) for i in range(4)],
        *[caja(-2.75 + i * 1.83, 2.7, 1.2, 1.35, 0.04, 0.05, 'Luz', 0) for i in range(4)],
        *[caja(x, 2.5, SUELO, 0.22, 0.6, BAJO - SUELO, 'Casco', 0.04) for x in (-3.75, 3.75)],
        caja(0, FONDO + 0.15, BAJO - 0.12, 7.9, 1.5, 0.12, 'Casco', 0.03), caja(0, FONDO - 0.62, BAJO - 0.1, 7.8, 0.05, 0.07, ruta, 0),
    ], (0, 0, SUELO))
    for o in (plaza, bajo):
        pieza.movil(o, visible=True)
    for i in range(pasos):
        z = BAJO + i * PISO
        pieza.pisos.append(pieza.movil(unir(f'piso-{i + 1}', TORRES[ruta](i, z), (0, FONDO, z)), visible=True))
    z = BAJO + pasos * PISO
    pieza.corona = pieza.movil(unir('corona', [
        cilindro(0, FONDO, z, 0.85, 0.12, 'Casco', 24), cilindro(0, FONDO, z + 0.12, 0.72, 0.02, ruta, 24, bisel=0), cilindro(0, FONDO, z + 0.14, 0.55, 0.01, 'Oscuro', 24, bisel=0),
        cilindro(-0.72, FONDO + 0.5, z, 0.07, 1.1, 'Metal', 8, punta=0.03), esfera(-0.72, FONDO + 0.5, z + 1.15, 0.1, 'Luz'),
    ], (0, FONDO, z)), visible=True)
    pieza.dron = pieza.movil(dron((0, FONDO, z + 0.2)), visible=True)
    return plaza, bajo


def dron(lugar):
    x, y, z = lugar
    brazos = [parte for dx in (-0.36, 0.36) for dy in (-0.28, 0.28) for parte in (
        caja(x + dx / 2, y + dy / 2, z + 0.1, 0.36, 0.06, 0.05, 'Metal', 0), cilindro(x + dx, y + dy, z + 0.14, 0.2, 0.03, 'Papel', 12, bisel=0))]
    return unir('dron', [caja(x, y, z, 0.42, 0.34, 0.2, 'Casco', 0.05), caja(x, y - 0.18, z + 0.07, 0.24, 0.03, 0.07, 'Luz', 0), *brazos], lugar)


def levantar(pieza, obra, maquinas):
    """La construcción: plaza, laboratorio y máquinas; luego el dron trae las plantas y la corona."""
    plaza, bajo = obra
    pistas = {plaza: aparece(0)}
    pistas[bajo] = [(0, {'escala': NADA}), (0.25, {'escala': NADA}), (0.6, {'escala': 1.04}), (0.75, {'escala': 1})]
    for i, o in enumerate(maquinas):
        x, y, z = o.location
        t = 0.65 + i * 0.12
        pistas[o] = [(0, {'escala': NADA, 'pos': (x, y, z + 2)}), (t, {}), (t + 0.04, {'escala': 1}), (t + 0.3, {'pos': (x, y, z)}),
                     (t + 0.38, {'pos': (x, y, z + 0.15)}), (t + 0.46, {'pos': (x, y, z)})]
    t = 0.9 + len(maquinas) * 0.12
    vuelo = [(0, {'escala': NADA})]
    for piso in pieza.pisos:
        pistas[piso] = baja(piso.location, t, 0.4)
        vuelo += lleva(piso.location, t, 0.4)
        t += 0.5
    pistas[pieza.corona] = [(0, {'escala': NADA}), (t, {}), (t + 0.2, {'escala': 1.1}), (t + 0.3, {'escala': 1})]
    x, y, z = pieza.dron.location
    pistas[pieza.dron] = [*vuelo, (t + 0.3, {'pos': (x, y, z + 1.1)}), (t + 0.35, {'escala': 1}), (t + 0.9, {'pos': (x, y, z)})]
    pieza.paso('levantar', pistas, t + 1)


def aro(x, y, z, radio, mat, tramos=16):
    partes = []
    for i in range(tramos):
        a = 2 * pi * i / tramos
        tramo = caja(0, 0, -0.05, 0.1, 0.1, 2.2 * pi * radio / tramos, mat, 0)
        tramo.rotation_euler.y = -a
        tramo.location = (x + cos(a) * radio, y, z + sin(a) * radio)
        partes.append(tramo)
    return partes


def lampara(nombre, x, y, z, color):
    return unir(nombre, [esfera(x, y, z, 0.17, color)], (x, y, z))


# ---------------------------------------------------------------- Java: el constructor

def java_producto():
    p = Pieza()
    obra = edificio(p, 'Java')
    cinta = unir('cinta', [
        caja(0, -0.6, 0.75, 7, 1.1, 0.18, 'Oscuro'), caja(0, -1.18, 0.7, 7.1, 0.1, 0.28, 'Oro'), caja(0, -0.02, 0.7, 7.1, 0.1, 0.28, 'Oro'),
        *[caja(x, -0.6, SUELO, 0.2, 0.9, 0.55, 'Metal') for x in (-3.1, -1.6, 1.4, 3.1)],
        *[cilindro(x, -1.25, 0.84, 0.09, 0.06, 'Metal', 12, 'y', 0) for x in (-3.2, -2.4, 1.4, 2.2, 3)],
    ], (0, -0.6, SUELO))
    prensa = unir('constructor', [
        caja(-0.4, 0.3, SUELO, 1.9, 0.45, 2.1, 'Java'), caja(-1.22, -1.36, SUELO, 0.2, 0.2, 2.1, 'Java'), caja(0.42, -1.36, SUELO, 0.2, 0.2, 2.1, 'Java'),
        caja(-0.4, -0.5, 2.2, 2.1, 2.1, 0.75, 'Java', 0.08), caja(-0.4, -0.5, 2.95, 1.6, 1.6, 0.14, 'Oro'),
        *engranaje(-0.4, -1.6, 2.58, 0.3, 'Oro'),
        cilindro(-0.95, -0.9, 3.05, 0.2, 0.1, 'Oscuro', 16), cilindro(0.15, -0.9, 3.05, 0.2, 0.1, 'Oscuro', 16),
    ], (-0.4, -0.5, SUELO))
    cubo = unir('cubo', [
        caja(-0.4, -2.25, SUELO, 1.25, 0.95, 0.08, 'Oscuro'), caja(-0.4, -2.7, SUELO, 1.25, 0.08, 0.5, 'Oscuro'), caja(-0.4, -1.8, SUELO, 1.25, 0.08, 0.5, 'Oscuro'),
        caja(-1, -2.25, SUELO, 0.08, 0.95, 0.5, 'Oscuro'), caja(0.2, -2.25, SUELO, 0.08, 0.95, 0.5, 'Oscuro'), caja(-0.4, -2.76, 0.4, 1.25, 0.05, 0.14, 'Rojo', 0),
    ], (-0.4, -2.25, SUELO))
    poste = unir('poste', [cilindro(2.4, 1.7, SUELO, 0.42, 0.3, 'Oscuro'), cilindro(2.4, 1.7, 0.4, 0.16, 1.95, 'Metal')], (2.4, 1.7, SUELO))
    maquinas = [p.movil(o, visible=True) for o in (cinta, prensa, cubo, poste)]
    brazo = p.movil(unir('brazo', [
        esfera(2.4, 1.7, 2.45, 0.26, 'Oro'), caja(2.4, 0.75, 2.35, 0.2, 1.8, 0.2, 'Metal'), cilindro(2.4, -0.2, 2.05, 0.1, 0.5, 'Oscuro', 12),
        caja(2.24, -0.2, 1.85, 0.08, 0.2, 0.28, 'Oscuro', 0.02), caja(2.56, -0.2, 1.85, 0.08, 0.2, 0.28, 'Oscuro', 0.02),
    ], (2.4, 1.7, 2.45)), visible=True)
    arriba = (-0.7, 0, 0)
    p.moviles[brazo]['giro'] = arriba
    sello = p.movil(unir('sello', [cilindro(-0.4, -0.6, 1.85, 0.16, 0.45, 'Metal', 12), caja(-0.4, -0.6, 1.72, 0.85, 0.75, 0.16, 'Oro')], (-0.4, -0.6, 1.72)), visible=True)
    verde = p.movil(lampara('verde', -0.95, -0.9, 3.27, 'Verde'))
    roja = p.movil(lampara('roja', 0.15, -0.9, 3.27, 'Rojo'))

    def ficha(nombre, x, color):
        return p.movil(unir(nombre, [
            caja(x, -0.6, 0.95, 0.55, 0.62, 0.1, 'Papel', 0.02), caja(x, -0.6, 1.05, 0.5, 0.56, 0.1, 'Papel', 0.02), caja(x, -0.6, 1.15, 0.3, 0.34, 0.07, color, 0.01),
        ], (x, -0.6, 0.94)))
    dato = ficha('dato', -3, 'Oro')
    malo = ficha('malo', -3, 'Rojo')
    producto = p.movil(unir('producto', [
        caja(2.4, -0.6, 0.95, 0.66, 0.66, 0.6, 'Modulo'), caja(2.4, -0.6, 0.94, 0.7, 0.16, 0.63, 'Oro', 0.01), cilindro(2.4, -0.6, 1.55, 0.15, 0.06, 'Java', 16),
    ], (2.4, -0.6, 0.94)), visible=True)
    funda = p.movil(unir('funda', [caja(2.4, -0.6, 0.94, 0.95, 0.95, 0.86, 'Cristal', 0.05)], (2.4, -0.6, 0.94)))

    ancla('r-constructor', -0.4, -0.5, 3.9)
    ancla('r-dato', -3, -0.6, 1.65, dato)
    ancla('r-malo', -3, -0.6, 1.65, malo)
    ancla('r-producto', 2.4, -0.6, 2.1, producto)
    ancla('r-excepcion', -0.4, -3.1, 0)
    ancla('r-brazo', 2.4, 1.7, 3.1)

    dentro, sale = (-0.4, -0.6, 0.94), (2.4, -0.6, 0.94)

    def golpe(t):
        return [(t, {'pos': (-0.4, -0.6, 1.72)}), (t + 0.18, {'pos': (-0.4, -0.6, 1.4)}), (t + 0.5, {'pos': (-0.4, -0.6, 1.72)})]
    fuera = [(0, {'escala': NADA})]
    toca, rebota = {'giro': (0.1, 0, 0)}, {'giro': (-0.2, 0, 0)}
    levantar(p, obra, maquinas)
    p.paso('paso-1', {producto: fuera, dato: [*aparece(0), (0.8, {}), (2.4, {'pos': dentro})]}, 2.8)
    p.paso('paso-2', {
        dato: [(0, {'escala': 1, 'pos': dentro}), (0.45, {}), (0.6, {'escala': NADA})], sello: golpe(0.3), verde: [(0, {}), (0.8, {}), (0.95, {'escala': 1})],
        producto: [(0, {'escala': NADA, 'pos': dentro}), (0.5, {}), (0.7, {'escala': 1}), (1, {}), (2.6, {'pos': sale})],
    }, 3)
    p.paso('paso-3', {
        producto: fuera, malo: [*aparece(0), (0.4, {}), (1.6, {'pos': dentro}), *salto(2.3, dentro, (-0.4, -2.25, 0.3), 1)],
        roja: [(0, {}), (1.7, {}), (1.85, {'escala': 1}), (2.05, {'escala': 0.5}), (2.25, {'escala': 1.15}), (2.5, {'escala': 1})],
    }, 3.2)
    p.paso('paso-4', {
        funda: aparece(0.2), brazo: [(0, {}), (0.7, {}), (1.2, toca), (1.45, rebota), (1.8, toca), (2.05, rebota), (2.8, {'giro': arriba})],
    }, 3)
    p.reposo()


# ---------------------------------------------------------------- Java: el pedido

def java_pedido():
    p = Pieza()
    obra = edificio(p, 'Java')
    bandeja = unir('bandeja', [
        caja(-1.6, -1.8, SUELO, 3.9, 1.1, 0.5, 'Modulo'), caja(-1.6, -1.8, 0.7, 4, 1.2, 0.06, 'Oscuro', 0.02),
        *[caja(x, -1.8, 0.76, 0.06, 1.1, 0.1, 'Oro', 0.01) for x in (-3.45, -2.22, -0.98, 0.25)], caja(-1.6, -2.37, 0.5, 3.4, 0.06, 0.14, 'Java', 0.01),
    ], (-1.6, -1.8, SUELO))
    sitios = unir('sitios', [
        *[parte for x in (-2.6, -0.8) for parte in (
            caja(x, 1.2, SUELO, 1.3, 1.1, 0.75, 'Java'), caja(x, 1.2, 0.95, 1.4, 1.2, 0.07, 'Oro', 0.02), caja(x, 0.62, 0.5, 0.8, 0.06, 0.25, 'Papel', 0.01))],
    ], (-1.7, 1.2, SUELO))
    almacen = unir('almacen', [
        *[caja(x, 1.5, SUELO, 0.12, 0.9, 2.3, 'Oscuro', 0.02) for x in (0.75, 2.95)],
        *[caja(1.85, 1.5, z, 2.3, 0.95, 0.1, 'Modulo', 0.02) for z in (0.3, 1.1, 2.4)], caja(2.1, 1.5, 1.2, 0.06, 0.9, 1.2, 'Oscuro', 0.01),
        *[caja(x, 1.5, 0.4, 0.5, 0.6, 0.45, 'Casco') for x in (1.2, 1.9, 2.5)],
    ], (1.85, 1.5, SUELO))
    mesa = unir('mesa', [
        caja(2.5, -1.8, 0.85, 1.9, 1.1, 0.12, 'Modulo'), *[caja(x, y, SUELO, 0.12, 0.12, 0.65, 'Oscuro', 0.01) for x in (1.7, 3.3) for y in (-2.2, -1.4)],
        cilindro(3.15, -1.6, 0.97, 0.2, 0.1, 'Oscuro', 16), caja(2.1, -1.8, 0.97, 0.6, 0.45, 0.05, 'Papel', 0.01),
    ], (2.5, -1.8, SUELO))
    salida = unir('salida', [caja(0.1, -0.3, SUELO, 1.5, 0.9, 0.1, 'Oscuro'), caja(0.1, -0.3, 0.3, 1.3, 0.7, 0.05, 'Oro', 0.01)], (0.1, -0.3, SUELO))
    maquinas = [p.movil(o, visible=True) for o in (bandeja, sitios, almacen, mesa, salida)]

    def taza(nombre, lugar):
        x, y, z = lugar
        return p.movil(unir(nombre, [
            cilindro(x, y, z, 0.19, 0.38, 'Java', 16, punta=0.23), cilindro(x, y, z + 0.36, 0.18, 0.04, 'Oscuro', 16, bisel=0), caja(x + 0.28, y, z + 0.1, 0.14, 0.07, 0.2, 'Java', 0.02),
        ], lugar), visible=True)
    en_taza, encima, en_plato = (-2.6, 1.2, 1.02), (-2.6, 1.2, 1.44), (-0.8, 1.2, 1.02)
    una, otra = taza('una', en_taza), taza('otra', encima)
    plato = p.movil(unir('plato', [cilindro(-0.8, 1.2, 1.02, 0.2, 0.1, 'Papel', 20, punta=0.42), cilindro(-0.8, 1.2, 1.1, 0.24, 0.03, 'Oro', 20, bisel=0)], en_plato), visible=True)
    baldas = (1.2, 1.35, 1.2), (1.75, 1.35, 1.2)
    guardadas = [taza(f'guardada-{i}', lugar) for i, lugar in enumerate(baldas)]
    hueco = p.movil(unir('hueco', [caja(2.53, 1.35, 1.2, 0.7, 0.6, 0.05, 'Rojo', 0.01)], (2.53, 1.35, 1.2)))
    visto = p.movil(lampara('visto', 1.47, 1.1, 2.65, 'Verde'))
    aviso = p.movil(lampara('aviso', 3.15, -1.6, 1.2, 'Rojo'))
    excepcion = p.movil(unir('excepcion', [esfera(2.53, 1.2, 1.5, 0.24, 'Rojo'), caja(2.53, 0.96, 1.45, 0.07, 0.06, 0.24, 'Papel', 0), caja(2.53, 0.96, 1.36, 0.07, 0.06, 0.06, 'Papel', 0)], (2.53, 1.2, 1.5)))
    lupa = p.movil(unir('lupa', [
        *aro(1.47, 0.6, 1.45, 0.42, 'Oro'), cilindro(1.47, 0.6, 1.45, 0.4, 0.03, 'Cristal', 24, 'y', 0), caja(1.47, 0.6, 0.55, 0.12, 0.12, 0.48, 'Oscuro', 0.02),
    ], (1.47, 0.6, 1.45)))

    ancla('r-lista', -1.6, -1.8, 1.9)
    ancla('r-taza', -2.6, 1.2, 2.4)
    ancla('r-plato', -0.8, 1.2, 1.75)
    ancla('r-almacen', 1.3, 1.5, 3.1)
    ancla('r-hueco', 3.6, 0.5, 1)
    ancla('r-excepcion', 2.6, -3.1, 0.2)

    huecos = [(x, -1.8, 0.77) for x in (-2.84, -1.6, -0.36)]
    fin_aviso = (2.2, -1.8, 1.25)

    def cae(segundo, hasta):
        x, y, z = hasta
        return [(0, {'escala': NADA, 'pos': (x, y, z + 1.6)}), (segundo, {}), (segundo + 0.15, {'escala': 1}), (segundo + 0.5, {'pos': hasta}),
                (segundo + 0.6, {'pos': (x, y, z + 0.12)}), (segundo + 0.7, {'pos': hasta})]

    def alarma(segundo):
        return [(0, {}), (segundo, {}), (segundo + 0.15, {'escala': 1}), (segundo + 0.35, {'escala': 0.5}), (segundo + 0.55, {'escala': 1.15}), (segundo + 0.8, {'escala': 1})]

    def salta(segundo):
        return [*aparece(segundo), *salto(segundo + 0.4, (2.53, 1.2, 1.5), fin_aviso, 1, 0.7)]
    levantar(p, obra, maquinas)
    p.paso('paso-1', {una: cae(0.1, huecos[0]), plato: cae(0.9, huecos[1]), otra: cae(1.7, huecos[2])}, 2.7)
    p.paso('paso-2', {
        una: [(0, {'pos': huecos[0]}), *salto(0.4, huecos[0], en_taza, 0.9)], plato: [(0, {'pos': huecos[1]}), *salto(1.2, huecos[1], en_plato, 0.9)],
        otra: [(0, {'pos': huecos[2]}), *salto(2, huecos[2], encima, 1.2, 0.8)],
    }, 3.2)
    p.paso('paso-3', {
        guardadas[0]: salto(0.4, baldas[0], (-0.2, -0.3, 0.36), 0.7), guardadas[1]: salto(1.1, baldas[1], (0.35, -0.3, 0.36), 0.7),
        hueco: [(0, {}), *aparece(1.9)], excepcion: [(0, {}), *salta(2.2)], aviso: alarma(3.3),
    }, 4.4)
    p.paso('paso-4', {
        lupa: [*aparece(0.1), (1.1, {}), (1.6, {'pos': (2.53, 0.6, 1.45)})], visto: [(0, {}), *aparece(0.7)],
        hueco: [(0, {}), *aparece(1.8)], excepcion: [(0, {}), *salta(2.1)], aviso: alarma(3.2),
    }, 4.3)
    p.reposo()


# ---------------------------------------------------------------- Datos: la tabla y la colección

def datos_producto():
    p = Pieza()
    obra = edificio(p, 'Datos')
    equis, niveles = (-2.9, -1.95, -1), (0.55, 1.55)
    llenos = ((equis[0], niveles[0]), (equis[2], niveles[0]), (equis[1], niveles[1]))
    estante = unir('tabla', [
        *[caja(x, 1.6, SUELO, 0.1, 1.1, 2.4, 'Metal', 0.02) for x in (-3.4, -2.42, -1.48, -0.5)],
        *[caja(-1.95, 1.6, z, 3, 1.1, 0.1, 'Datos', 0.02) for z in (0.45, 1.45, 2.5)],
        *[caja(x, 1.6, z, 0.7, 0.7, 0.6, 'Modulo') for x, z in llenos],
        *[caja(x, 1.23, z + 0.2, 0.36, 0.04, 0.2, 'Papel', 0) for x, z in llenos],
        cilindro(-1.95, 1.2, 2.6, 0.2, 0.1, 'Oscuro', 16),
    ], (-1.95, 1.6, SUELO))

    def cajon(x):
        return [caja(x, 1.6, SUELO, 1.3, 1.3, 0.1, 'Datos', 0.02), *[caja(x + d, 1.6, SUELO, 0.08, 1.3, 0.75, 'Datos', 0.02) for d in (-0.62, 0.62)],
                *[caja(x, 1.6 + d, SUELO, 1.3, 0.08, 0.75, 'Datos', 0.02) for d in (-0.62, 0.62)], caja(x, 0.92, 0.6, 0.6, 0.05, 0.2, 'Oro', 0)]
    coleccion = unir('coleccion', [*cajon(0.85), *cajon(2.4)], (1.6, 1.6, SUELO))
    mostrador = unir('mostrador', [caja(1.6, -2.1, SUELO, 3.4, 0.9, 0.6, 'Modulo'), caja(1.6, -2.1, 0.8, 3.6, 1, 0.1, 'Oro', 0.03)], (1.6, -2.1, SUELO))
    maquinas = [p.movil(o, visible=True) for o in (estante, coleccion, mostrador)]
    roja = p.movil(lampara('roja', -1.95, 1.2, 2.82, 'Rojo'))
    verde = p.movil(lampara('verde', -1.95, 1.2, 2.82, 'Verde'))

    def fila(nombre, x, y, z):
        return p.movil(unir(nombre, [caja(x, y, z, 0.7, 0.7, 0.6, 'Modulo'), caja(x, y - 0.37, z + 0.2, 0.36, 0.04, 0.2, 'Papel', 0)], (x, y, z)))
    hueco, delante = (equis[1], 1.6, niveles[0]), (equis[1], -1.2, niveles[0])
    nueva = fila('fila', *delante)
    doble = fila('doble', *delante)
    rara = p.movil(unir('rara', [cilindro(equis[1], -1.2, niveles[0], 0.34, 0.62, 'Rojo', 8, punta=0.12)], delante))

    def documento(nombre, x, extras):
        partes = [caja(x, 1.6, 0.4, 0.95, 0.8, 0.12, 'Papel', 0.02), caja(x - 0.22, 1.6, 0.52, 0.4, 0.5, 0.35, 'Modulo')]
        return p.movil(unir(nombre, partes + extras, (x, 1.6, 0.4)), visible=True)
    taza = documento('taza', 0.85, [cilindro(1.11, 1.6, 0.52, 0.15, 0.3, 'Oro', 14)])
    camiseta = documento('camiseta', 2.4, [caja(2.66, 1.6 + d, 0.52, 0.2, 0.2, 0.2, 'Datos', 0.02) for d in (-0.25, 0, 0.25)])
    marca = p.movil(unir('marca', [caja(0.85, 1.6, 0.95, 0.4, 0.4, 0.3, 'Arquitectura')], (0.85, 1.6, 0.95)))

    ancla('r-tabla', -1.95, 1.6, 3.35)
    ancla('r-coleccion', 1.6, 2.6, 3.3)
    ancla('r-fila', equis[1], -1.2, 1.55, nueva)
    ancla('r-doble', equis[1], -1.2, 1.55, doble)
    ancla('r-rara', equis[1], -1.2, 1.55, rara)
    ancla('r-taza', 0.85, 1.6, 2, taza)
    ancla('r-camiseta', 2.4, 1.6, 1.25, camiseta)
    ancla('r-marca', 0.85, 0.8, 0.5, marca)

    tope, atras = (equis[1], 0.55, niveles[0]), (equis[1], 0.3, niveles[0])

    def rebote(t):
        return [(t, {'pos': tope}), *salto(t + 0.15, atras, (equis[1], -1.9, SUELO), 0.7, 0.7)]
    levantar(p, obra, maquinas)
    p.paso('paso-1', {
        nueva: [*aparece(0), (0.5, {}), (1.5, {'pos': hueco})], verde: [(0, {}), (1.5, {}), (1.65, {'escala': 1}), (2, {}), (2.15, {'escala': NADA})],
        rara: [(0, {}), *aparece(2.2), (2.5, {}), *rebote(3.2)], roja: [(0, {}), (3.2, {}), (3.35, {'escala': 1})],
    }, 4.4)
    p.paso('paso-2', {
        nueva: [(0, {'escala': 1, 'pos': hueco})], doble: [*aparece(0.2), (0.6, {}), *rebote(1.6)], roja: [(0, {}), (1.6, {}), (1.75, {'escala': 1})],
    }, 3)
    p.paso('paso-3', {
        taza: [(0, {'pos': (0.85, -1.2, 0.4), 'escala': NADA}), (0.2, {'escala': 1}), *salto(0.6, (0.85, -1.2, 0.4), (0.85, 1.6, 0.4), 1.1, 1)],
        camiseta: [(0, {'pos': (2.4, -1.2, 0.4), 'escala': NADA}), (1.6, {}), (1.8, {'escala': 1}), *salto(2.1, (2.4, -1.2, 0.4), (2.4, 1.6, 0.4), 1.1, 1)],
    }, 3.5)
    p.paso('paso-4', {
        camiseta: salto(0.4, (2.4, 1.6, 0.4), (2.55, -2.1, 0.9), 1.2, 1.1),
        taza: salto(1.8, (0.85, 1.6, 0.4), (0.9, -2.1, 0.9), 1.2, 1.1),
        marca: [*aparece(2.8), *salto(3.1, (0.85, 1.6, 0.95), (1.7, -2.1, 0.9), 1.2, 1.1)],
    }, 4.5)
    p.reposo()


# ---------------------------------------------------------------- Datos: el pedido entre tablas

def datos_pedido():
    p = Pieza()
    obra = edificio(p, 'Datos', 5)

    def mueble(nombre, x, y, ancho, fondo=1, mat='Datos'):
        return unir(nombre, [caja(x, y, SUELO, ancho, fondo, 0.7, mat), caja(x, y, 0.9, ancho + 0.1, fondo + 0.1, 0.07, 'Oro', 0.02)], (x, y, SUELO))
    clientes, pedidos = mueble('clientes', -2.5, 1.5, 2.2), mueble('pedidos', 0.4, 1.5, 2.2)
    mesa = unir('mesa', [
        caja(-1.1, -1.8, SUELO, 4.8, 1.1, 0.35, 'Modulo'), *[caja(x, -1.8, 0.55, 1.45, 0.95, 0.05, 'Oscuro', 0.01) for x in (-2.7, -1.1, 0.5)],
    ], (-1.1, -1.8, SUELO))
    almacen = unir('almacen', [
        caja(2.6, 0.55, SUELO, 1.7, 0.7, 0.7, 'Modulo'), caja(2.6, -0.45, SUELO, 1.5, 0.7, 0.08, 'Oscuro', 0.02),
        caja(2.6, 0.82, 0.9, 0.1, 0.1, 0.75, 'Metal', 0.01), cilindro(2.6, 0.82, 1.62, 0.2, 0.08, 'Oscuro', 16),
    ], (2.6, 0.55, SUELO))
    coleccion = unir('coleccion', [
        caja(2.6, -2.1, SUELO, 1.5, 1, 0.1, 'Datos', 0.02), *[caja(2.6 + d, -2.1, SUELO, 0.08, 1, 0.45, 'Datos', 0.02) for d in (-0.71, 0.71)],
        *[caja(2.6, -2.1 + d, SUELO, 1.5, 0.08, 0.45, 'Datos', 0.02) for d in (-0.46, 0.46)], caja(2.6, -2.63, 0.35, 0.6, 0.05, 0.16, 'Oro', 0),
    ], (2.6, -2.1, SUELO))
    maquinas = [p.movil(o, visible=True) for o in (clientes, pedidos, mesa, almacen, coleccion)]

    def cliente(nombre, lugar, color, visible=False):
        x, y, z = lugar
        return p.movil(unir(nombre, [cilindro(x, y, z, 0.26, 0.45, color, 12, bisel=0, punta=0.14), esfera(x, y, z + 0.56, 0.17, 'Papel')], lugar), visible)

    def pedido(nombre, lugar, color, visible=False):
        x, y, z = lugar
        return p.movil(unir(nombre, [
            caja(x, y, z, 0.6, 0.14, 0.72, 'Papel', 0.02), caja(x, y - 0.09, z + 0.5, 0.46, 0.05, 0.14, color, 0),
            *[caja(x, y - 0.09, z + d, 0.4, 0.04, 0.05, 'Oscuro', 0) for d in (0.15, 0.3)],
        ], lugar), visible)
    en_ana, en_luis, en_uno, en_dos = (-3, 1.5, 0.97), (-2, 1.5, 0.97), (-0.1, 1.5, 0.97), (0.9, 1.5, 0.97)
    cliente('ana', en_ana, 'Java', True)
    cliente('luis', en_luis, 'Arquitectura', True)
    uno = pedido('uno', en_uno, 'Java', True)
    pedido('dos', en_dos, 'Java', True)
    malo = pedido('malo', en_uno, 'Rojo')
    copias_ana = [cliente(f'ana-{i}', en_ana, 'Java') for i in (1, 2)]
    copia_luis = cliente('luis-1', en_luis, 'Arquitectura')
    copias_pedido = [pedido(f'pedido-{i}', lugar, 'Java') for i, lugar in ((1, en_uno), (2, en_dos))]
    verde, roja = p.movil(lampara('verde', 0.4, 1.9, 1.95, 'Verde')), p.movil(lampara('roja', 0.4, 1.9, 1.95, 'Rojo'))
    busca = p.movil(unir('busca', [esfera(-0.1, -0.3, 1.3, 0.13, 'Oro')], (-0.1, -0.3, 1.3)))
    nulo = p.movil(unir('nulo', [caja(0.85, -1.8, 0.6, 0.6, 0.14, 0.72, 'Cristal', 0.02)], (0.85, -1.8, 0.6)))

    def taza(nombre, lugar):
        x, y, z = lugar
        return p.movil(unir(nombre, [cilindro(x, y, z, 0.17, 0.36, 'Java', 14, punta=0.21), cilindro(x, y, z + 0.34, 0.16, 0.04, 'Oscuro', 14, bisel=0), caja(x + 0.25, y, z + 0.09, 0.13, 0.07, 0.2, 'Java', 0.02)], lugar), True)
    baldas, bandeja = ((2, 0.5, 0.9), (2.55, 0.5, 0.9)), ((2.2, -0.45, 0.28), (2.8, -0.45, 0.28))
    tazas = [taza(f'taza-{i}', lugar) for i, lugar in enumerate(baldas)]
    falta = p.movil(unir('falta', [caja(3.1, 0.5, 0.9, 0.5, 0.5, 0.06, 'Rojo', 0.01)], (3.1, 0.5, 0.9)))
    alarma = p.movil(lampara('alarma', 2.6, 0.82, 1.82, 'Rojo'))
    cupula = p.movil(unir('transaccion', [caja(2.6, 0.1, 0.22, 2, 1.9, 2.1, 'Cristal', 0.08)], (2.6, 0.1, 0.22)))
    en_coleccion, en_mesa = (2.6, -2.1, 0.32), (-1.1, -1.8, 0.6)
    documento = p.movil(unir('documento', [
        caja(2.6, -2.1, 0.32, 1.25, 0.75, 0.1, 'Papel', 0.02), caja(2.2, -2.1, 0.42, 0.3, 0.5, 0.12, 'Java', 0.02),
        *[caja(2.7, -2.1 + d, 0.42, 0.55, 0.22, 0.22, 'Modulo', 0.02) for d in (-0.17, 0.17)],
    ], en_coleccion), True)

    ancla('r-clientes', -2.5, 1.5, 2.15)
    ancla('r-pedidos', 0.4, 1.5, 2.6)
    ancla('r-bueno', -0.1, 1.5, 0.75, uno)
    ancla('r-malo', -0.1, 1.5, 0.75, malo)
    ancla('r-resultado', -1.9, -2.6, 0.1)
    ancla('r-luis', -2, 1.5, 2, copia_luis)
    ancla('r-null', 1, -2.7, 0.1, nulo)
    ancla('r-almacen', 3.7, -0.5, 0.1)
    ancla('r-transaccion', 2.9, 0.1, 3.3)
    ancla('r-documento', 2.6, -2.1, 1.1, documento)
    ancla('r-ficha', -2.7, -2.6, 0.1)

    puerta = (-0.1, -0.3, 0.6)
    izquierda, derecha = [(x - 0.35, -1.8, 0.6) for x in (-2.7, -1.1, 0.5)], [(x + 0.35, -1.8, 0.6) for x in (-2.7, -1.1)]

    def consulta(segundo, hasta):
        """La clave va a mirar a la otra tabla."""
        x, y, z = hasta
        return [(segundo, {'escala': NADA, 'pos': (-0.1, -0.3, 1.3)}), (segundo + 0.1, {'escala': 1}), *salto(segundo + 0.15, (-0.1, -0.3, 1.3), (x, y - 0.4, z + 0.4), 0.5, 0.55), (segundo + 0.8, {'escala': NADA})]

    def viaja(segundo, desde, hasta):
        return [(0, {}), (segundo, {}), (segundo + 0.1, {'escala': 1}), *salto(segundo + 0.1, desde, hasta, 0.9, 0.8)]

    def quieto(lugar):
        return [(0, {'escala': 1, 'pos': lugar})]
    levantar(p, obra, maquinas)
    p.paso('paso-1', {
        uno: [(0, {'escala': NADA, 'pos': puerta}), (0.2, {'escala': 1}), (1.2, {}), *salto(1.3, puerta, en_uno, 0.6, 0.6)],
        verde: [(0, {}), (1.1, {}), (1.25, {'escala': 1}), (1.9, {}), (2, {'escala': NADA})],
        malo: [(0, {'pos': puerta}), (2.2, {}), (2.4, {'escala': 1}), (3.4, {}), *salto(3.5, puerta, (-0.1, -0.95, SUELO), 0.6, 0.6)],
        busca: [(0, {}), *consulta(0.3, en_ana), *consulta(2.5, (-1.5, 1.5, 0.97))], roja: [(0, {}), (3.3, {}), (3.45, {'escala': 1})],
    }, 4.4)
    p.paso('paso-2', {
        copias_pedido[0]: viaja(0.2, en_uno, derecha[0]), copias_ana[0]: viaja(0.9, en_ana, izquierda[0]),
        copias_pedido[1]: viaja(2, en_dos, derecha[1]), copias_ana[1]: viaja(2.7, en_ana, izquierda[1]),
    }, 4)
    p.paso('paso-3', {
        **{copia: quieto(lugar) for copia, lugar in zip([*copias_ana, *copias_pedido], [*izquierda[:2], *derecha])},
        copia_luis: viaja(0.6, en_luis, izquierda[2]), nulo: [(0, {}), *aparece(1.8)],
    }, 3)
    p.paso('paso-4', {
        cupula: [*aparece(0.1), (4.1, {}), (4.3, {'escala': NADA})],
        **{o: [(0, {}), *salto(0.5 + i * 0.6, baldas[i], bandeja[i], 0.5), *salto(3 + i * 0.4, bandeja[i], baldas[i], 0.5)] for i, o in enumerate(tazas)},
        falta: [(0, {}), *aparece(1.8)], alarma: [(0, {}), (2, {}), (2.15, {'escala': 1}), (2.35, {'escala': 0.5}), (2.55, {'escala': 1.15}), (2.8, {'escala': 1})],
    }, 4.6)
    p.paso('paso-5', {
        documento: salto(0.4, en_coleccion, en_mesa, 1.1, 1.1), copias_ana[0]: viaja(2.2, en_ana, (-2.7, -1.8, 0.6)),
    }, 3.6)
    p.reposo()


# ---------------------------------------------------------------- Spring: la entidad y su tabla

def spring_entidad():
    p = Pieza()
    obra = edificio(p, 'Spring')
    sitio, boca = (-2.2, -1, 0.36), (0.2, -0.3, 0.9)
    columnas, colores = (1.85, 2.5, 3.15), ('Oro', 'Papel', 'Java')
    puesto = unir('memoria', [cilindro(-2.2, -1, SUELO, 1.15, 0.12, 'Oscuro', 32), cilindro(-2.2, -1, 0.3, 1, 0.06, 'Spring', 32)], (-2.2, -1, SUELO))
    arco = unir('constructor', [
        caja(-3.4, 1.5, SUELO, 0.25, 0.9, 1.5, 'Java'), caja(-2.2, 1.5, SUELO, 0.25, 0.9, 1.5, 'Java'), caja(-2.8, 1.5, 1.6, 1.6, 1.05, 0.4, 'Java', 0.06),
        cilindro(-2.8, 1.5, 2, 0.2, 0.1, 'Oscuro', 16),
    ], (-2.8, 1.5, SUELO))
    traductor = unir('hibernate', [
        caja(0.2, 0.2, SUELO, 1.5, 1.4, 1.5, 'Spring', 0.08), caja(0.2, 0.2, 1.7, 1.2, 1.1, 0.14, 'Oro'), caja(0.2, -0.52, 0.6, 1, 0.06, 0.62, 'Oscuro', 0.02),
        caja(0.2, -0.75, SUELO, 1.2, 0.5, 0.4, 'Metal'),
    ], (0.2, 0.2, SUELO))
    tabla = unir('tabla', [
        *[caja(x, 0.6, SUELO, 0.1, 0.9, 1.75, 'Metal', 0.02) for x in (1.42, 3.58)],
        *[caja(2.5, 0.6, z, 2.25, 0.9, 0.1, 'Datos', 0.02) for z in (0.45, 1.1, 1.75)], caja(2.5, 0.75, 1.85, 2.1, 0.2, 0.5, 'Datos', 0.03),
    ], (2.5, 0.6, SUELO))
    maquinas = [p.movil(o, visible=True) for o in (puesto, arco, traductor, tabla)]
    rueda = p.movil(unir('rueda', engranaje(0.2, 0.2, 2.2, 0.3, 'Oro'), (0.2, 0.2, 2.2)), visible=True)
    verde = p.movil(lampara('verde', -2.8, 1.5, 2.25, 'Verde'))

    plano = p.movil(unir('plano', [
        caja(-2.2, -0.9, 0.36, 1.5, 0.12, 1.5, 'Spring'), caja(-2.2, -0.98, 0.46, 1.3, 0.06, 1.3, 'Papel', 0.01), caja(-2.2, -1.02, 1.5, 0.9, 0.04, 0.12, 'Spring', 0),
    ], sitio))
    campos = [(-2.2, -1.06, z) for z in (1.15, 0.85, 0.55)]
    cabeceras = [(x, 0.6, 2.0) for x in columnas]
    fichas = [p.movil(unir(f'campo-{i}', [caja(x, y, z, 0.5, 0.1, 0.22, color, 0.02)], (x, y, z)), visible=True)
              for i, ((x, y, z), color) in enumerate(zip(cabeceras, colores))]

    objeto = p.movil(unir('objeto', [
        caja(-2.2, -1, 0.36, 0.8, 0.8, 0.7, 'Modulo'), caja(-2.2, -1, 0.35, 0.84, 0.18, 0.73, 'Spring', 0.01), caja(-2.2, -1.42, 0.5, 0.46, 0.06, 0.26, 'Java', 0.01),
    ], sitio))
    precio = p.movil(unir('precio', [caja(-2.2, -1.43, 0.47, 0.54, 0.09, 0.32, 'Verde', 0.01)], (-2.2, -1.43, 0.6)))
    sobre_objeto = (-2.2, -1, 1.1)
    clave = p.movil(unir('id', [cilindro(-2.2, -1, 1.1, 0.2, 0.14, 'Oro', 16)], sobre_objeto))
    hoja = p.movil(unir('hoja', [caja(-2.2, -1, 1.15, 0.7, 0.5, 0.06, 'Papel', 0.01), caja(-2.35, -1, 1.21, 0.2, 0.3, 0.04, 'Papel', 0), caja(-2.05, -1, 1.21, 0.2, 0.3, 0.04, 'Java', 0)], (-2.2, -1, 1.15)))
    hueco = (2.5, 0.6, 0.55)
    fila = p.movil(unir('fila', [caja(x, 0.5, 0.55, 0.6, 0.6, 0.34, color, 0.02) for x, color in zip(columnas, colores)], hueco))
    celda = p.movil(unir('celda', [caja(3.15, 0.49, 0.54, 0.64, 0.66, 0.4, 'Verde', 0.02)], (3.15, 0.49, 0.74)))
    copia = p.movil(unir('copia', [caja(x, 0.5, 0.55, 0.6, 0.6, 0.34, color, 0.02) for x, color in zip(columnas, colores)], hueco))
    cupula = p.movil(unir('transaccion', [caja(-2.2, -1, 0.3, 1.7, 1.7, 1.35, 'Cristal', 0.08)], (-2.2, -1, 0.3)))

    ancla('r-plano', -2.2, -1, 2.35)
    ancla('r-constructor', -2.8, 1.5, 2.85)
    ancla('r-hibernate', 0.2, 0.2, 3)
    ancla('r-tabla', 2.5, 0.6, 2.85)
    ancla('r-objeto', -2.2, -1.5, 0.05)
    ancla('r-fila', 2.5, -0.5, 0.2)
    ancla('r-id', -2.2, -1, 1.65, clave)
    ancla('r-transaccion', -2.2, -1, 2.1)
    ancla('r-precio', -2.2, -1.5, 0.05)

    delante = (2.5, -1.2, 0.55)

    def gira(t, dura):
        return [(0, {}), (t, {}), (t + dura, {'giro': (0, 2 * pi, 0)})]
    guardada = [(0, {'escala': 1})]
    levantar(p, obra, [*maquinas, rueda, *fichas])
    p.paso('paso-1', {
        plano: aparece(0),
        **{f: [(0, {'pos': campos[i]}), (0.6 + i * 0.7, {}), *salto(0.65 + i * 0.7, campos[i], cabeceras[i], 1.1, 1)] for i, f in enumerate(fichas)},
        rueda: gira(0.6, 2.6),
    }, 3.6)
    nace = (-2.8, 1.5, SUELO)
    p.paso('paso-2', {
        objeto: [(0, {'pos': nace}), (0.2, {'escala': 1}), (0.5, {}), (1.1, {'pos': sitio})], verde: [(0, {}), (0.2, {'escala': 1}), (1.3, {}), (1.5, {'escala': NADA})],
        hoja: [(0, {}), (1.2, {}), (1.35, {'escala': 1}), *salto(1.4, (-2.2, -1, 1.15), boca, 0.6), (2.1, {'escala': NADA})], rueda: gira(1.9, 0.8),
        fila: [(0, {'pos': boca}), (2.4, {}), (2.5, {'escala': 0.4}), *salto(2.55, boca, delante, 0.5), (3.2, {'escala': 1}), (3.6, {'pos': hueco})],
        clave: [(0, {'pos': (1.85, 0.2, 0.9)}), (3.6, {}), (3.75, {'escala': 1}), *salto(3.8, (1.85, 0.2, 0.9), sobre_objeto, 1.3, 0.8)],
    }, 4.8)
    p.paso('paso-3', {
        fila: guardada, copia: [(0, {}), (0.3, {'escala': 1}), (0.7, {'pos': delante}), *salto(0.8, delante, boca, 0.5), (1.5, {'escala': NADA})], rueda: gira(1.4, 0.8),
        objeto: [(0, {'pos': boca}), (2, {}), (2.1, {'escala': 0.4}), *salto(2.15, boca, sitio, 0.8, 0.8), (3.1, {'escala': 1})],
        clave: [(0, {}), (3.1, {}), (3.3, {'escala': 1})],
    }, 3.8)
    p.paso('paso-4', {
        fila: guardada, objeto: guardada, clave: guardada, cupula: [*aparece(0.1), (3.7, {}), (3.9, {'escala': NADA})],
        precio: [(0, {}), (0.9, {}), (1.05, {'escala': 1.5}), (1.25, {'escala': 1})], rueda: gira(1.9, 0.9),
        hoja: [(0, {}), (1.7, {}), (1.8, {'escala': 0.6}), *salto(1.85, (-2.2, -1, 1.15), boca, 0.6), (2.5, {'escala': NADA})],
        celda: [(0, {}), (3, {}), (3.15, {'escala': 1.4}), (3.35, {'escala': 1})],
    }, 4.2)
    p.reposo()


# ---------------------------------------------------------------- Spring: el pedido, todo o nada

def spring_pedido():
    p = Pieza()
    obra = edificio(p, 'Spring', 5)
    en_pedido, en_ana, boca = (-2.6, -1.7, 0.36), (-1.2, -1.7, 0.36), (0.35, 0, 1)
    memoria = unir('memoria', [caja(-1.95, -1.7, SUELO, 3, 1.5, 0.1, 'Oscuro', 0.03), caja(-1.95, -1.7, 0.3, 2.8, 1.3, 0.06, 'Spring', 0.02)], (-1.95, -1.7, SUELO))
    traductor = unir('hibernate', [
        caja(0.35, 0.65, SUELO, 1.2, 1.1, 1.3, 'Spring', 0.08), caja(0.35, 0.65, 1.5, 0.95, 0.85, 0.12, 'Oro'), caja(0.35, 0.08, 0.6, 0.8, 0.06, 0.55, 'Oscuro', 0.02),
    ], (0.35, 0.65, SUELO))
    tablas = {nombre: unir(nombre, [caja(2.75, y, SUELO, 1.7, 0.95, 0.5, 'Datos'), caja(2.75, y, 0.7, 1.8, 1.05, 0.07, 'Oro', 0.02)], (2.75, y, SUELO))
              for nombre, y in (('clientes', 1.25), ('pedidos', -0.05), ('lineas', -1.35))}
    estante = unir('productos', [caja(0.75, -1.9, SUELO, 1.5, 0.75, 0.4, 'Modulo'), caja(0.75, -1.9, 0.6, 1.6, 0.85, 0.06, 'Oscuro', 0.02)], (0.75, -1.9, SUELO))
    servicio = unir('servicio', [
        caja(-2.75, 1.1, SUELO, 1.5, 1.1, 0.12, 'Casco'), *[caja(x, 1.1, 0.32, 0.5, 0.6, 0.6, 'Fachada') for x in (-3.15, -2.35)],
        *[caja(x, 0.78, 0.5, 0.34, 0.05, 0.22, 'Luz', 0) for x in (-3.15, -2.35)],
    ], (-2.75, 1.1, SUELO))
    proxy = unir('proxy', [*[caja(-1.5, 1.1 + d, SUELO, 0.2, 0.2, 1.35, 'Oro') for d in (-0.5, 0.5)], caja(-1.5, 1.1, 1.5, 0.24, 1.3, 0.2, 'Oro')], (-1.5, 1.1, SUELO))
    maquinas = [p.movil(o, visible=True) for o in (memoria, traductor, *tablas.values(), estante, servicio, proxy)]

    def ficha(nombre, lugar, color):
        x, y, z = lugar
        return p.movil(unir(nombre, [
            caja(x, y, z, 0.6, 0.14, 0.72, 'Papel', 0.02), caja(x, y - 0.09, z + 0.5, 0.46, 0.05, 0.14, color, 0), *[caja(x, y - 0.09, z + d, 0.4, 0.04, 0.05, 'Oscuro', 0) for d in (0.15, 0.3)],
        ], lugar))
    pedido = p.movil(unir('pedido', [caja(-2.6, -1.7, 0.36, 0.75, 0.75, 0.6, 'Casco', 0.05), caja(-2.6, -1.7, 0.96, 0.6, 0.6, 0.06, 'Spring', 0.02), caja(-2.6, -2.09, 0.5, 0.45, 0.04, 0.25, 'Spring', 0)], en_pedido))
    ana = p.movil(unir('ana', [cilindro(-1.2, -1.7, 0.36, 0.28, 0.5, 'Java', 12, bisel=0, punta=0.15), esfera(-1.2, -1.7, 0.98, 0.19, 'Papel')], en_ana))
    cable = p.movil(unir('cable', [cilindro(-1.85, -1.7, 0.75, 0.05, 0.75, 'Luz', 8, 'x', 0), *[esfera(x, -1.7, 0.75, 0.1, 'Luz') for x in (-2.22, -1.48)]], (-1.85, -1.7, 0.75)))
    en_fila = (2.45, -0.05, 0.77)
    fila = ficha('fila', en_fila, 'Spring')
    numero = p.movil(unir('numero', [cilindro(3.15, -0.05, 0.77, 0.2, 0.14, 'Java', 16)], (3.15, -0.05, 0.77)))
    en_lineas = ((2.35, -1.35, 0.77), (3.1, -1.35, 0.77))
    guardadas = [p.movil(unir(f'guardada-{i}', [caja(x, y, z, 0.5, 0.5, 0.26, 'Java' if i else 'Papel', 0.03)], (x, y, z))) for i, (x, y, z) in enumerate(en_lineas)]
    encima = [(-2.78, -1.7, 1.02), (-2.42, -1.7, 1.02)]
    nuevas = [p.movil(unir(f'nueva-{i}', [caja(x, y, z, 0.3, 0.45, 0.26, 'Java' if i else 'Papel', 0.03)], (x, y, z))) for i, (x, y, z) in enumerate(encima)]

    viajes = [p.movil(unir(f'viaje-{i}', [esfera(*boca, 0.14, 'Luz' if i == 0 else 'Verde' if i == 4 else 'Rojo')], boca)) for i in range(5)]
    cuenta = [p.movil(unir(f'cuenta-{i}', [cilindro(-2.6, -1.7, 0.36 + i * 0.22, 0.34, 0.18, 'Rojo', 20)], (-2.6, -1.7, 0.36 + i * 0.22))) for i in range(4)]
    sola = p.movil(unir('sola', [cilindro(-1.2, -1.7, 0.36, 0.34, 0.18, 'Verde', 20)], en_ana))

    def taza(nombre, lugar):
        x, y, z = lugar
        return p.movil(unir(nombre, [cilindro(x, y, z, 0.16, 0.34, 'Java', 14, punta=0.2), cilindro(x, y, z + 0.32, 0.15, 0.04, 'Oscuro', 14, bisel=0), caja(x + 0.23, y, z + 0.08, 0.12, 0.07, 0.2, 'Java', 0.02)], lugar), True)
    baldas = (0.3, -1.9, 0.66), (0.8, -1.9, 0.66)
    tazas = [taza(f'taza-{i}', lugar) for i, lugar in enumerate(baldas)]
    falta = p.movil(unir('falta', [caja(1.25, -1.9, 0.66, 0.4, 0.5, 0.06, 'Rojo', 0.01)], (1.25, -1.9, 0.66)))
    alarma = p.movil(lampara('alarma', 0.35, 0.65, 1.85, 'Rojo'))
    cupula = p.movil(unir('transaccion', [caja(1.8, -0.35, 0.22, 3.75, 4.3, 1.95, 'Cristal', 0.08)], (1.8, -0.35, 0.22)))
    burbuja = p.movil(unir('burbuja', [caja(-2.75, 1.1, 0.22, 1.75, 1.35, 1.2, 'Cristal', 0.08)], (-2.75, 1.1, 0.22)))
    fuera, arco, dentro = (-1.1, -0.5, 0.75), (-1.5, 1.1, 0.75), (-2.35, 1.1, 1.1)
    llamada = p.movil(unir('llamada', [esfera(*fuera, 0.17, 'Verde')], fuera))
    interna = p.movil(unir('interna', [esfera(-3.15, 1.1, 1.1, 0.17, 'Rojo')], (-3.15, 1.1, 1.1)))

    ancla('r-pedido', -2.6, -2.5, 0.15)
    ancla('r-hibernate', 0.35, 0.65, 2.2)
    ancla('r-clientes', 2.75, 1.25, 1.35)
    ancla('r-pedidos', 2.75, -0.05, 1.95)
    ancla('r-lineas', 2.75, -2.1, 0.4)
    ancla('r-cuatro', -2.6, -1.7, 1.75)
    ancla('r-una', -1, -2.6, 0.15)
    ancla('r-productos', 0.75, -2.6, 0.2)
    ancla('r-transaccion', 1.8, -0.35, 2.6)
    ancla('r-proxy', -0.9, 0.3, 0.2)
    ancla('r-servicio', -3.1, 0.2, 0.2)
    ancla('r-dentro', -3.15, 1.1, 1.65, interna)

    def ida_y_vuelta(segundo, hasta, dura=0.7):
        x, y, z = hasta
        destino, medio = (x - 0.6, y, z + 0.3), dura / 2
        return [(0, {}), (segundo, {}), (segundo + 0.05, {'escala': 1}), (segundo + medio, {'pos': destino}), (segundo + dura, {'pos': boca}), (segundo + dura + 0.05, {'escala': NADA})]
    levantar(p, obra, maquinas)
    p.paso('paso-1', {
        pedido: aparece(0), ana: [(0, {}), *aparece(0.4)], cable: [(0, {}), *aparece(0.9)],
        fila: viaja(1.8, boca, en_fila), numero: viaja(2.5, boca, (3.15, -0.05, 0.77)),
    }, 3.7)
    p.paso('paso-2', {
        pedido: quieto(en_pedido), ana: quieto(en_ana), cable: quieto((-1.85, -1.7, 0.75)),
        **{o: [(0, {'pos': (x, y, z + 1.3)}), (0.2 + i * 0.5, {}), (0.3 + i * 0.5, {'escala': 1}), (0.65 + i * 0.5, {'pos': (x, y, z)})] for i, (o, (x, y, z)) in enumerate(zip(nuevas, encima))},
        fila: viaja(1.6, boca, en_fila), numero: viaja(1.75, boca, (3.15, -0.05, 0.77)), **{o: viaja(2.4 + i * 0.4, boca, en_lineas[i]) for i, o in enumerate(guardadas)},
    }, 3.9)
    a_clientes = (2.75, 1.25, 0.8)
    p.paso('paso-3', {
        viajes[0]: ida_y_vuelta(0.1, en_fila), **{viajes[i]: ida_y_vuelta(0.3 + i * 0.6, a_clientes, 0.55) for i in (1, 2, 3)}, viajes[4]: ida_y_vuelta(3.2, a_clientes, 0.8),
        **{o: [(0, {}), *aparece(0.75 + i * 0.6)] for i, o in enumerate(cuenta)}, sola: [(0, {}), *aparece(3.9)],
    }, 4.2)
    p.paso('paso-4', {
        cupula: [*aparece(0.1), (3.9, {}), (4.1, {'escala': NADA})],
        **{o: [(0, {}), *salto(0.5 + i * 0.5, baldas[i], en_lineas[i], 0.5), *salto(2.9 + i * 0.3, en_lineas[i], baldas[i], 0.5)] for i, o in enumerate(tazas)},
        falta: [(0, {}), *aparece(1.6)], alarma: alerta(1.8),
    }, 4.3)
    p.paso('paso-5', {
        llamada: [*aparece(0.1), (0.8, {'pos': arco}), (1.3, {'pos': dentro}), (1.9, {}), (2.1, {'escala': NADA})], burbuja: [(0, {}), *aparece(0.8), (2, {}), (2.2, {'escala': NADA})],
        interna: [(0, {}), *aparece(2.6), *salto(3, (-3.15, 1.1, 1.1), dentro, 0.4)],
    }, 4)
    p.reposo()


# ---------------------------------------------------------------- Arquitectura: el viaje de la petición

def arquitectura_peticion():
    p = Pieza()
    obra = edificio(p, 'Arquitectura')
    via = -0.9
    rail = unir('rail', [
        caja(0.1, via, 0.45, 6.6, 0.14, 0.1, 'Oro', 0.02), *[caja(x, via, SUELO, 0.14, 0.5, 0.26, 'Metal', 0.02) for x in (-2.6, -1.4, -0.2, 1, 2.2)],
    ], (0.1, via, SUELO))
    portatil = unir('navegador', [
        caja(-3.1, via, SUELO, 0.9, 1.2, 0.5, 'Modulo'), caja(-3.1, via, 0.7, 0.7, 0.95, 0.07, 'Oscuro', 0.02),
        caja(-3.42, via, 0.77, 0.06, 0.95, 0.66, 'Oscuro', 0.02), caja(-3.38, via, 0.82, 0.04, 0.83, 0.54, 'Luz', 0),
    ], (-3.1, via, SUELO))
    torre = unir('dns', [
        caja(-2, 1.5, SUELO, 1, 0.9, 0.3, 'Oscuro'), cilindro(-2, 1.5, 0.5, 0.14, 2, 'Metal', 12),
        caja(-1.75, 1.42, 2.1, 0.9, 0.12, 0.26, 'Oro', 0.02), caja(-2.25, 1.36, 1.7, 0.9, 0.12, 0.26, 'Papel', 0.02), caja(-1.75, 1.3, 1.3, 0.9, 0.12, 0.26, 'Oro', 0.02),
    ], (-2, 1.5, SUELO))
    puerta = unir('puerta', [
        *[caja(-0.4, via + d, SUELO, 0.26, 0.26, 1.5, 'Arquitectura') for d in (-0.75, 0.75)], caja(-0.4, via, 1.7, 0.3, 1.9, 0.2, 'Arquitectura'),
    ], (-0.4, via, SUELO))
    rack = unir('servidor', [
        caja(1.2, 0.35, SUELO, 1.1, 0.95, 2, 'Oscuro', 0.05), *[caja(1.2, -0.14, z, 0.9, 0.06, 0.28, 'Metal', 0.01) for z in (0.5, 0.95, 1.4, 1.85)],
        *[caja(0.88, -0.18, z + 0.1, 0.08, 0.04, 0.08, 'Luz', 0) for z in (0.5, 0.95, 1.4, 1.85)],
    ], (1.2, 0.35, SUELO))
    base = unir('datos', [c for z in (0.25, 0.75, 1.25) for c in (cilindro(3, via, z, 0.55, 0.4, 'Datos', 24), cilindro(3, via, z + 0.4, 0.5, 0.1, 'Oro', 24, bisel=0))], (3, via, SUELO))
    maquinas = [p.movil(o, visible=True) for o in (rail, portatil, torre, puerta, rack, base)]
    barra = p.movil(unir('barra', [caja(-0.4, via, 0.85, 0.1, 1.2, 0.14, 'Rojo', 0.02)], (-0.4, via + 0.6, 0.92)), visible=True)
    verde = p.movil(lampara('verde', -0.4, via, 2.05, 'Verde'))
    pregunta = p.movil(unir('pregunta', [esfera(-2.6, via, 1, 0.2, 'Papel')], (-2.6, via, 1)))
    direccion = p.movil(unir('direccion', [esfera(-2, 1.1, 2.3, 0.2, 'Oro')], (-2, 1.1, 2.3)))

    def pulso(nombre, color):
        return p.movil(unir(nombre, [esfera(-2.5, via, 0.8, 0.14, color)], (-2.5, via, 0.8)))
    syn, synack, ack = pulso('syn', 'Papel'), pulso('synack', 'Oro'), pulso('ack', 'Papel')

    def capsula(nombre, carga):
        return p.movil(unir(nombre, [
            cilindro(-2.4, via, 0.78, 0.2, 0.6, 'Oro', 16, 'x', 0.05), caja(-2.4, via, 0.55, 0.5, 0.3, 0.08, 'Oscuro', 0.02), *carga,
        ], (-2.4, via, 0.55)))
    peticion = capsula('peticion', [])
    respuesta = capsula('respuesta', [caja(-2.4, via, 0.95, 0.42, 0.42, 0.34, 'Modulo')])

    ancla('r-navegador', -3.1, via, 1.95)
    ancla('r-dns', -2, 1.5, 3.05)
    ancla('r-servidor', 1.2, 0.35, 2.7)
    ancla('r-datos', 3, via, 2.3)
    ancla('r-puerta', -0.4, via, 2.6)
    ancla('r-pregunta', -2.6, via, 1.5, pregunta)
    ancla('r-direccion', -2, 1.1, 2.8, direccion)
    ancla('r-syn', -2.5, via, 1.2, syn)
    ancla('r-synack', -2.5, via, 1.2, synack)
    ancla('r-ack', -2.5, via, 1.2, ack)
    ancla('r-peticion', -2.4, via, 1.4, peticion)
    ancla('r-respuesta', -2.4, via, 1.6, respuesta)

    def en(x, z=0.55):
        return (x, via, z)

    def viaje(t, desde, hasta, dura=0.8):
        return [(0, {'pos': en(desde, 0.8)}), (t, {'escala': NADA}), (t + 0.1, {'escala': 1}), (t + dura, {'pos': en(hasta, 0.8)}), (t + dura + 0.1, {'escala': NADA})]
    abierta = {'giro': (-1.4, 0, 0)}
    levantar(p, obra, maquinas)
    p.paso('paso-1', {
        pregunta: [*aparece(0.2), *salto(0.6, (-2.6, via, 1), (-2, 1.1, 2.3), 0.4, 0.9), (1.7, {'escala': NADA})],
        direccion: [(0, {}), *aparece(1.8), *salto(2.1, (-2, 1.1, 2.3), (-2.6, via, 1), 0.4, 0.9)],
    }, 3.3)
    p.paso('paso-2', {
        syn: viaje(0.3, -2.5, -0.7), synack: viaje(1.3, -0.7, -2.5), ack: viaje(2.3, -2.5, -0.7),
        barra: [(0, {}), (3.2, {}), (3.6, abierta)], verde: [(0, {}), (3.2, {}), (3.35, {'escala': 1})],
    }, 3.9)
    libre = {barra: [(0, abierta)], verde: [(0, {'escala': 1})]}
    p.paso('paso-3', {**libre, peticion: [*aparece(0.1), (0.4, {}), (1.7, {'pos': en(1.2)}), (2.3, {}), (3, {'pos': en(2.2)})]}, 3.4)
    p.paso('paso-4', {
        **libre, peticion: [(0, {'pos': en(2.2), 'escala': 1}), (0.6, {}), (0.7, {'escala': NADA})],
        respuesta: [(0, {'pos': en(2.2)}), (0.6, {}), (0.8, {'escala': 1}), (1.5, {'pos': en(1.2)}), (2, {}), (3.6, {'pos': en(-2.3)})],
    }, 4)
    p.reposo()


# ---------------------------------------------------------------- Arquitectura: cuando cae la base de datos

def arquitectura_caida():
    p = Pieza()
    obra = edificio(p, 'Arquitectura', 5)
    tienda, primaria, replica = (-2.9, -1.2, 1), (-0.1, -0.35, 1.5), (2.6, -0.35, 1.5)

    def base(nombre, x):
        return unir(nombre, [
            caja(x, 0.3, SUELO, 1.3, 1, 1.75, 'Fachada', 0.05), caja(x, 0.3, 1.95, 1.4, 1.1, 0.08, 'Oro', 0.02), *[caja(x, -0.22, z, 1.05, 0.05, 0.2, 'Datos', 0) for z in (0.75, 1.1, 1.45)],
            caja(x, -1.3, SUELO, 1.9, 1, 0.22, 'Oscuro', 0.03), caja(x, -1.3, 0.42, 1.8, 0.9, 0.05, 'Datos', 0.01),
        ], (x, 0.3, SUELO))
    app = unir('tienda', [
        caja(-2.9, -1.2, SUELO, 1.2, 1.2, 0.5, 'Casco'), caja(-2.9, -1.2, 0.7, 1.3, 1.3, 0.07, 'Arquitectura', 0.02), caja(-3.2, -1.2, 0.77, 0.08, 0.9, 0.65, 'Oscuro', 0.02), caja(-3.15, -1.2, 0.83, 0.04, 0.78, 0.5, 'Luz', 0),
    ], (-2.9, -1.2, SUELO))
    torre_p, torre_r = base('primaria', -0.1), base('replica', 2.6)
    cable = unir('cable', [cilindro(1.25, 0.3, 1.7, 0.06, 1.5, 'Oro', 10, 'x', 0)], (1.25, 0.3, 1.7))
    boveda = unir('boveda', [
        caja(-2.7, 1.2, SUELO, 1.3, 1, 1.2, 'Metal', 0.08), cilindro(-2.7, 0.68, 0.8, 0.42, 0.1, 'Oscuro', 24, 'y'), cilindro(-2.7, 0.62, 0.8, 0.1, 0.1, 'Oro', 12, 'y'), caja(-2.7, 0.6, 0.77, 0.6, 0.05, 0.06, 'Oro', 0),
    ], (-2.7, 1.2, SUELO))
    vigia = unir('vigia', [cilindro(1.25, 1.2, SUELO, 0.22, 0.2, 'Oscuro', 16), cilindro(1.25, 1.2, 0.4, 0.08, 1.7, 'Metal', 10), cilindro(1.25, 1.2, 2.1, 0.28, 0.3, 'Casco', 16), cilindro(1.25, 0.92, 2.25, 0.1, 0.06, 'Luz', 12, 'y', 0)], (1.25, 1.2, SUELO))
    maquinas = [p.movil(o, visible=True) for o in (app, boveda, torre_p, torre_r, cable, vigia)]

    def pedidos(nombre, x, colores):
        lugares = [(x - 0.63 + i * 0.42, -1.3, 0.47) for i in range(len(colores))]
        return [p.movil(unir(f'{nombre}-{i}', [caja(*lugar, 0.34, 0.5, 0.36, color, 0.03)], lugar)) for i, (lugar, color) in enumerate(zip(lugares, colores))]
    en_p, en_r = pedidos('guardado', -0.1, ('Papel', 'Papel', 'Java', 'Java')), pedidos('copiado', 2.6, ('Java', 'Java', 'Spring'))
    huecos = [p.movil(unir(f'hueco-{i}', [caja(x, -1.3, 0.47, 0.36, 0.5, 0.05, 'Rojo', 0)], (x, -1.3, 0.47))) for i, x in enumerate((0.11, 0.53, 2.39))]
    foto = p.movil(unir('foto', [caja(-2.7, 0.5, 1.5, 0.75, 0.08, 0.6, 'Papel', 0.02), *[caja(x, 0.44, 1.62, 0.2, 0.04, 0.24, 'Datos', 0) for x in (-2.86, -2.54)]], (-2.7, 0.5, 1.5)))
    roja, verde, mando = p.movil(lampara('roja', -0.1, 0.3, 2.2, 'Rojo')), p.movil(lampara('verde', -0.1, 0.3, 2.2, 'Verde')), p.movil(lampara('mando', 2.6, 0.3, 2.2, 'Verde'))
    jaula = p.movil(unir('jaula', [caja(-0.1, -0.35, 0.22, 2.2, 2.6, 2.25, 'Cristal', 0.06)], (-0.1, -0.35, 0.22)))

    def punto(nombre, lugar, color):
        return p.movil(unir(nombre, [esfera(*lugar, 0.16, color)], lugar))
    envios = [punto(f'envio-{i}', tienda, 'Luz') for i in range(2)]
    acuses = [punto(f'acuse-{i}', primaria, 'Verde') for i in range(2)]
    copias = [punto(f'copia-{i}', (0.5, 0.3, 1.7), 'Luz') for i in range(2)]
    visto = [punto(f'visto-{i}', (2, 0.3, 1.7), 'Verde') for i in range(2)]
    ojo = (1.25, 0.9, 2.25)
    preguntas = [punto(f'pregunta-{i}', ojo, 'Rojo') for i in range(3)]

    def con_clave(nombre):
        x, y, z = tienda
        return p.movil(unir(nombre, [esfera(x, y, z, 0.16, 'Luz'), *aro(x, y, z + 0.36, 0.13, 'Oro', 10), caja(x, y, z + 0.12, 0.06, 0.06, 0.14, 'Oro', 0)], tienda))
    claves = [con_clave(f'clave-{i}') for i in range(2)]
    corte = p.movil(unir('corte', [esfera(-0.4, -1.9, 1.5, 0.2, 'Rojo')], (-0.4, -1.9, 1.5)))

    ancla('r-boveda', -2.7, 0.6, 2.4)
    ancla('r-primaria', -0.1, 0.3, 2.75)
    ancla('r-replica', 2.6, 0.3, 2.75)
    ancla('r-app', -2.9, -2.1, 0.15)
    ancla('r-perdidos', 0.4, -2.2, 0.15)
    ancla('r-vigia', 1.25, 1.2, 2.95)

    def viaje(segundo, desde, hasta, dura=0.4):
        return [(0, {'pos': desde}), (segundo, {}), (segundo + 0.05, {'escala': 1}), (segundo + dura, {'pos': hasta}), (segundo + dura + 0.06, {'escala': NADA})]

    def cae(segundo):
        return [(segundo, {}), (segundo + 0.1, {'giro': (0, 0.05, 0)}), (segundo + 0.2, {'giro': (0, -0.05, 0)}), (segundo + 0.3, {'giro': (0, 0.04, 0)}), (segundo + 0.4, {'giro': (0, 0, 0)})]

    def se_pierde(segundo):
        return [(segundo, {}), (segundo + 0.15, {'escala': NADA})]
    nace, llega = (0.5, 0.3, 1.7), (2, 0.3, 1.7)
    levantar(p, obra, maquinas)
    p.paso('paso-1', {
        **{o: [(0, {'escala': 1}), *se_pierde(1.6), *aparece(3.3 + i * 0.2)] for i, o in enumerate(en_p[:2])}, **{o: [(0, {}), *aparece(0.4 + i * 0.4), *se_pierde(1.6)] for i, o in enumerate(en_p[2:])},
        torre_p: cae(1.5), roja: [*alerta(1.5), (3.2, {}), (3.3, {'escala': NADA})], verde: [(0, {}), *aparece(3.5)],
        foto: [(0, {}), *aparece(2.2), *salto(2.5, (-2.7, 0.5, 1.5), (-0.1, -1.3, 0.7), 0.6, 0.8), (3.45, {'escala': NADA})], **{o: [(0, {}), *aparece(3.8)] for o in huecos[:2]},
    }, 4.2)
    p.paso('paso-2', {
        envios[0]: viaje(0.1, tienda, primaria), en_p[2]: [(0, {}), *aparece(0.5)], acuses[0]: viaje(0.7, primaria, tienda), copias[0]: viaje(1.1, nace, llega), en_r[0]: [(0, {}), *aparece(1.5)],
        envios[1]: viaje(1.9, tienda, primaria), en_p[3]: [(0, {}), *aparece(2.3), *se_pierde(3.2)], acuses[1]: viaje(2.5, primaria, tienda),
        torre_p: cae(3.1), roja: alerta(3.1), huecos[2]: [(0, {}), *aparece(3.6)],
    }, 4)

    def a_las_dos(i, t):
        return {envios[i]: viaje(t, tienda, primaria), en_p[2 + i]: [(0, {}), *aparece(t + 0.4)], copias[i]: viaje(t + 0.55, nace, llega), en_r[i]: [(0, {}), *aparece(t + 0.95)],
                visto[i]: viaje(t + 1.05, llega, nace), acuses[i]: viaje(t + 1.45, primaria, tienda)}
    p.paso('paso-3', {**a_las_dos(0, 0.1), **a_las_dos(1, 1.7), torre_p: cae(3.6), roja: alerta(3.6)}, 4.3)
    dos = {o: [(0, {'escala': 1})] for o in (*en_p[2:], *en_r[:2])}
    p.paso('paso-4', {
        **dos, torre_p: cae(0.2), roja: [*alerta(0.2), (3.6, {}), (3.7, {'escala': NADA})], **{o: viaje(0.8 + i * 0.45, ojo, (0.35, -0.1, 2.1), 0.4) for i, o in enumerate(preguntas)},
        jaula: [(0, {}), *aparece(2.2)], mando: [(0, {}), *aparece(2.6)], envios[0]: [(0, {'pos': tienda}), (2.9, {}), (2.95, {'escala': 1}), *salto(2.95, tienda, (2.6, -1.3, 1), 1.5, 0.7), (3.75, {'escala': NADA})],
        en_r[2]: [(0, {}), *aparece(3.65)], verde: [(0, {}), *aparece(3.75)],
    }, 4.2)
    arriba = (2.6, -1.3, 1)

    def por_encima(segundo, desde, hasta, dura=0.7):
        return [(0, {'pos': desde}), (segundo, {}), (segundo + 0.05, {'escala': 1}), *salto(segundo + 0.05, desde, hasta, 1.2, dura), (segundo + dura + 0.12, {'escala': NADA})]
    p.paso('paso-5', {
        **dos, jaula: [(0, {'escala': 1})], mando: [(0, {'escala': 1})], claves[0]: por_encima(0.1, tienda, arriba), en_r[2]: [(0, {}), *aparece(0.85), (3, {}), (3.15, {'escala': 1.35}), (3.35, {'escala': 1})],
        acuses[0]: [(0, {'pos': arriba}), (1.2, {}), (1.25, {'escala': 1}), (1.65, {'pos': (-0.4, -1.9, 1.5)}), (1.7, {'escala': NADA})], corte: [(0, {}), *aparece(1.6), (2.1, {}), (2.2, {'escala': NADA})],
        claves[1]: por_encima(2.2, tienda, arriba), acuses[1]: por_encima(3.3, arriba, tienda),
    }, 4.2)
    p.reposo()


# ---------------------------------------------------------------- Java: el contrato

def java_contrato():
    p = Pieza()
    obra = edificio(p, 'Java', 4)
    frente, dentro = (-2.2, -0.7, 1.1), (-2.2, 0.35, 1.1)
    muelle = unir('muelle', [
        caja(-2.2, 1.2, SUELO, 2, 0.7, 2, 'Casco', 0.06), caja(-2.2, 0.82, 0.45, 1.6, 0.08, 1.5, 'Oscuro', 0.02), *aro(-2.2, 0.76, 1.1, 0.42, 'Oro'), cilindro(-2.2, 0.76, 1.1, 0.16, 0.06, 'Oro', 16, 'y', 0),
    ], (-2.2, 1.2, SUELO))
    cinta = unir('cinta', [
        caja(0, -2, SUELO, 7, 0.8, 0.28, 'Metal', 0.03), caja(0, -2, 0.48, 7, 0.66, 0.05, 'Oscuro', 0), *[caja(-3.2 + i * 0.8, -2, 0.53, 0.06, 0.66, 0.01, 'Luz', 0) for i in range(9)],
    ], (0, -2, SUELO))
    clase = unir('clase', [
        caja(1.1, 1, SUELO, 1.3, 1.2, 1.7, 'Fachada', 0.06), caja(1.1, 1, 1.9, 1.4, 1.3, 0.1, 'Java', 0.02), caja(1.1, 0.37, 1.35, 0.9, 0.05, 0.3, 'Luz', 0), caja(1.78, 1, 0.5, 0.08, 0.8, 0.8, 'Oscuro', 0.01), cilindro(1.83, 1, 0.9, 0.24, 0.06, 'Oro', 16, 'x', 0),
    ], (1.1, 1, SUELO))
    maquinas = [p.movil(o, visible=True) for o in (muelle, clase, cinta)]

    def cubo(nombre, color, conector):
        x, y, z = frente
        partes = [caja(x, y, z - 0.4, 0.9, 0.7, 0.8, color, 0.06), caja(x, y - 0.37, z - 0.1, 0.55, 0.04, 0.3, 'Papel', 0)]
        return p.movil(unir(nombre, partes + ([cilindro(x, y + 0.42, z, 0.3, 0.16, 'Oro', 16, 'y')] if conector else [caja(x, y + 0.37, z - 0.2, 0.5, 0.04, 0.4, 'Oscuro', 0)]), frente))
    cupon, socio = cubo('cupon', 'Java', True), cubo('socio', 'Metal', False)
    bien, mal = p.movil(lampara('bien', -2.2, 1.2, 2.4, 'Verde')), p.movil(lampara('mal', -2.2, 1.2, 2.4, 'Rojo'))

    puertas = (-1.6, 0.4, 2.4)

    def arco(nombre, x, color):
        return p.movil(unir(nombre, [*[caja(x, -2 + d, SUELO, 0.3, 0.16, 1.3, color) for d in (-0.52, 0.52)], caja(x, -2, 1.5, 0.36, 1.24, 0.3, color), caja(x, -2.63, 1.57, 0.2, 0.04, 0.16, 'Luz', 0)], (x, -2, SUELO)))
    arcos = [arco(f'arco-{i}', x, color) for i, (x, color) in enumerate(zip(puertas, ('Java', 'Oro', 'Spring')))]
    inicio, fin = -3.2, 3.2
    monedas = [p.movil(unir(f'moneda-{i}', [cilindro(inicio, -2, 0.54 + i * 0.13, 0.25, 0.11, 'Luz', 18, bisel=0)], (inicio, -2, 0.54 + i * 0.13))) for i in range(4)]

    conectada, aparte = (2.5, 1, 0.45), (3.1, -0.5, 0.45)
    real = p.movil(unir('real', [*[cilindro(2.5, 1, z, 0.5, 0.36, 'Datos', 22) for z in (0.45, 0.85, 1.25)], cilindro(2.5, 1, 1.61, 0.45, 0.05, 'Oro', 22, bisel=0), cilindro(1.98, 1, 0.9, 0.2, 0.2, 'Oro', 14, 'x', 0)], conectada))
    ligera = p.movil(unir('ligera', [cilindro(2.35, 1, 0.9, 0.2, 0.5, 'Papel', 16, 'x', 0.05), cilindro(2, 1, 0.9, 0.2, 0.2, 'Oro', 14, 'x', 0)], (2.35, 1, 0.9)))
    soldadura = p.movil(unir('soldadura', [caja(1.95, 1 + d, 0.9 + e, 0.2, 0.16, 0.16, 'Rojo', 0.01) for d in (-0.3, 0.3) for e in (-0.3, 0.15)], (1.95, 1, 0.9)))
    conecta = p.movil(lampara('conecta', 1.1, 1, 2.2, 'Verde'))

    x, y, z = frente
    tapas = [p.movil(unir(nombre, [caja(x + dx, y + dy, z - 0.6 + dz, *medidas, color, 0.03)], (x + dx, y + dy, z - 0.6 + dz))) for nombre, dx, dy, dz, medidas, color in (
        ('tapa-frente', 0, -0.55, 0, (1.3, 0.1, 1.2), 'Java'), ('tapa-izquierda', -0.6, 0, 0, (0.1, 1, 1.2), 'Java'), ('tapa-derecha', 0.6, 0, 0, (0.1, 1, 1.2), 'Java'), ('tapa-arriba', 0, 0, 1.2, (1.3, 1.2, 0.1), 'Oro'))]
    esencia = p.movil(unir('esencia', [esfera(x, y, z, 0.26, 'Luz'), cilindro(x, y + 0.34, z, 0.3, 0.14, 'Oro', 16, 'y')], frente))

    ancla('r-muelle', -2.2, 0.9, 2.95)
    ancla('r-cupon', -3.2, -1.2, 0.25)
    ancla('r-socio', x, y, 1.85, socio)
    ancla('r-lista', -0.6, -2.5, 0.15)
    ancla('r-nueva', 2.4, -2, 2.2)
    ancla('r-clase', 1.1, 0.4, 2.65)
    ancla('r-real', 2.5, 1, 2, real)
    ancla('r-prueba', 2.35, 1, 1.4, ligera)
    ancla('r-caja', x, y, 2, tapas[3])
    ancla('r-lambda', x, y, 0.6, esencia)

    def recorre(i, t, arcos_vistos, dura):
        """Cada arco se queda con una moneda: la de más arriba."""
        fuera, alto = 3 - i, 0.54 + i * 0.13
        se_queda = fuera < arcos_vistos
        paradas = puertas[:fuera + 1] if se_queda else (*puertas[:arcos_vistos], fin)
        claves = [(t, {'escala': NADA, 'pos': (inicio, -2, alto)}), (t + 0.1, {'escala': 1})]
        claves += [(t + dura * (x - inicio) / (fin - inicio), {'pos': (x, -2, alto)}) for x in paradas]
        return claves + ([(claves[-1][0] + 0.08, {'escala': NADA})] if se_queda else [])
    levantar(p, obra, maquinas)
    p.paso('paso-1', {
        cupon: [*aparece(0.1), (0.5, {}), (1, {'pos': dentro}), (1.8, {}), (2.2, {'pos': (-2.6, -0.5, 1.1)}), (2.5, {'pos': (-3.3, -0.5, 0.6)})], bien: [(0, {}), *aparece(1), (1.8, {}), (1.9, {'escala': NADA})],
        socio: [(0, {'pos': (-0.4, -0.7, 1.1)}), *[(t, c) for t, c in ((2.1, {}), (2.3, {'escala': 1}), (2.6, {'pos': frente}), (2.9, {'pos': (-2.2, 0.15, 1.1)}), (3.1, {'pos': (-2, -0.5, 0.9)}), (3.4, {'pos': (-1.2, -0.7, 0.62), 'giro': (0, 0.25, 0)}))]], mal: alerta(2.9),
    }, 4)
    p.paso('paso-2', {
        arcos[0]: aparece(0), arcos[1]: aparece(0), arcos[2]: baja((2.4, -2, SUELO), 1.8, 0.5),
        **{o: [(0, {}), *recorre(i, 0.2, 2, 1.4), (2.3, {'escala': NADA}), *recorre(i, 2.5, 3, 1.5)] for i, o in enumerate(monedas)},
    }, 4.2)
    p.paso('paso-3', {
        real: [(0, {'escala': 1}), (0.9, {}), (1.4, {'pos': aparte}), (1.7, {}), (2.1, {'pos': conectada}), (2.6, {}), (3, {'pos': aparte})], soldadura: [(0, {'escala': 1}), (0.7, {}), (0.9, {'escala': NADA})],
        conecta: [(0, {}), *aparece(2.1), (2.6, {}), (2.7, {'escala': NADA}), *aparece(3.5)], ligera: [(0, {'pos': (3.4, 1, 1.6)}), (2.9, {}), (3.05, {'escala': 1}), (3.45, {'pos': (2.35, 1, 0.9)})],
    }, 4)
    vuelo = ((x, y - 1.2, 0.25), (x - 1.4, y, 0.25), (x + 1.4, y, 0.25), (x, y - 0.3, 2.4))
    p.paso('paso-4', {
        **{o: [(0, {'escala': 1}), (1, {}), (1.6, {'pos': lugar}), (2, {'escala': NADA})] for o, lugar in zip(tapas, vuelo)},
        esencia: [(0, {'escala': 1}), (2.1, {}), (2.7, {'pos': dentro})], bien: [(0, {}), *aparece(2.8)],
    }, 3.6)
    p.reposo()


# ---------------------------------------------------------------- Datos: encontrar sin recorrer

def datos_indices():
    p = Pieza()
    obra = edificio(p, 'Datos', 4)
    columnas, filas = [0.15 + i * 0.78 for i in range(5)], (0.45, 1.3)
    huecos = [(x, 1.05, z) for z in filas for x in columnas]
    estantes = unir('estantes', [
        *[caja(1.7, 1.2, z - 0.1, 4.2, 1, 0.08, 'Metal', 0.01) for z in (*filas, 2.1)], *[caja(x, 1.2, SUELO, 0.1, 1, 1.95, 'Oscuro', 0.01) for x in (-0.35, 3.78)],
        *[parte for i, (x, y, z) in enumerate(huecos) for parte in (caja(x, y, z, 0.62, 0.7, 0.56, 'Datos' if i in (2, 8) else 'Modulo', 0.03), caja(x, y - 0.37, z + 0.2, 0.34, 0.03, 0.16, 'Papel', 0))],
    ], (1.7, 1.2, SUELO))
    nodos = ((-2.5, 1.95), (-2.95, 1.5), (-2.05, 1.5), (-3.2, 1.05), (-2.72, 1.05), (-2.28, 1.05), (-1.8, 1.05))

    def rama(desde, hasta):
        (x1, z1), (x2, z2) = desde, hasta
        return [caja(x1 + (x2 - x1) * k / 5, 0.68, z1 + (z2 - z1) * k / 5 - 0.02, 0.06, 0.04, 0.06, 'Metal', 0) for k in range(1, 5)]
    fichero = unir('fichero', [
        caja(-2.5, 1.2, SUELO, 2.1, 0.9, 2.1, 'Fachada', 0.06), caja(-2.5, 1.2, 2.3, 2.2, 1, 0.08, 'Datos', 0.02), caja(-2.5, 0.73, 0.4, 1.7, 0.06, 0.3, 'Oro', 0.02),
        *[cilindro(x, 0.7, z, 0.15, 0.08, 'Papel', 14, 'y', 0) for x, z in nodos], *[parte for a, b in ((0, 1), (0, 2), (1, 3), (1, 4), (2, 5), (2, 6)) for parte in rama(nodos[a], nodos[b])],
    ], (-2.5, 1.2, SUELO))
    parada = (-0.7, -0.1, 0.55)
    maquinas = [p.movil(o, visible=True) for o in (fichero, estantes)]
    robot = p.movil(unir('robot', [
        caja(-0.7, -0.1, 0.55, 0.5, 0.42, 0.42, 'Casco', 0.08), cilindro(-0.7, 0.14, 0.76, 0.13, 0.08, 'Luz', 16, 'y', 0), caja(-0.7, -0.1, 0.97, 0.3, 0.26, 0.08, 'Datos', 0.02),
        *[cilindro(-0.7 + d, -0.1, 0.5, 0.11, 0.05, 'Oro', 14, bisel=0) for d in (-0.2, 0.2)],
    ], parada), visible=True)
    marcas = [p.movil(unir(f'marca-{i}', [caja(x, y - 0.4, z + 0.05, 0.5, 0.04, 0.1, 'Verde' if i in (2, 8) else 'Rojo', 0)], (x, y - 0.4, z + 0.05))) for i, (x, y, z) in enumerate(huecos)]
    camino = [p.movil(unir(f'camino-{i}', [cilindro(nodos[n][0], 0.64, nodos[n][1], 0.18, 0.08, 'Luz', 16, 'y', 0)], (nodos[n][0], 0.64, nodos[n][1]))) for i, n in enumerate((0, 2, 5))]

    mesa = p.movil(unir('mesa', [caja(-1.6, -1.8, SUELO, 3.6, 1, 0.3, 'Oscuro', 0.03), caja(-1.6, -1.8, 0.5, 3.5, 0.9, 0.05, 'Datos', 0.01)], (-1.6, -1.8, SUELO)))

    def ficha(nombre, lugar, color):
        x, y, z = lugar
        return p.movil(unir(nombre, [caja(x, y, z, 0.3, 0.5, 0.5, 'Papel', 0.02), caja(x, y - 0.26, z + 0.32, 0.3, 0.03, 0.14, color, 0)], lugar))
    sitios = [(-3 + i * 0.4, -1.8, 0.55) for i in range(8)]
    fichas = [ficha(f'ficha-{i}', lugar, 'Oro' if 2 <= i < 6 else 'Metal') for i, lugar in enumerate(sitios)]

    def archivador(nombre, x):
        return p.movil(unir(nombre, [caja(x, -1.7, SUELO, 1, 0.7, 1, 'Fachada', 0.05), caja(x, -1.7, 1.2, 1.1, 0.8, 0.07, 'Datos', 0.01), *[caja(x, -2.07, z, 0.7, 0.04, 0.16, 'Oro', 0) for z in (0.4, 0.7, 1)]], (x, -1.7, SUELO)))
    archivadores = [archivador('archivador-1', -3), archivador('archivador-2', -1.6)]
    entra, sitio = (1.6, -1.8, 0.25), (columnas[4], 0.6, 2.1)
    nuevo = p.movil(unir('nuevo', [caja(*entra, 0.62, 0.6, 0.56, 'Java', 0.03), caja(1.6, -2.11, 0.45, 0.34, 0.03, 0.16, 'Papel', 0)], entra))
    destinos = ((-2.5, 0.7, 1.1), (-3, -1.7, 1.3), (-1.6, -1.7, 1.3))
    copias = [ficha(f'copia-{i}', entra, 'Java') for i in range(3)]
    sellos = [p.movil(lampara(f'sello-{i}', x, y, z, 'Verde')) for i, (x, y, z) in enumerate(((-2.5, 1.2, 2.55), (-3, -1.7, 1.45), (-1.6, -1.7, 1.45)))]

    ancla('r-robot', -0.7, -0.1, 1.5, robot)
    ancla('r-estantes', 2.2, 0.4, 2.65)
    ancla('r-fichero', -2.5, 0.7, 2.9)
    ancla('r-fichas', -1.6, -2.5, 0.15)
    ancla('r-nuevo', 1.9, -2.6, 0.15)
    ancla('r-ficheros', -2.3, -2.5, 0.15)

    def ante(i):
        x, _, z = huecos[i]
        return (x, 0.05, z)
    levantar(p, obra, [*maquinas, robot])
    orden = (0, 1, 2, 3, 4, 9, 8, 7, 6, 5)
    p.paso('paso-1', {
        robot: [(0, {}), *[(0.3 + k * 0.36, {'pos': ante(i)}) for k, i in enumerate(orden)]], **{marcas[i]: [(0, {}), *aparece(0.3 + k * 0.36)] for k, i in enumerate(orden)},
    }, 3.9)
    p.paso('paso-2', {
        robot: [(0, {}), (0.4, {'pos': (-1.7, 0, 1.1)}), (1.9, {}), (2.4, {'pos': ante(2)}), (2.8, {}), (3.2, {'pos': ante(8)})],
        **{o: [(0, {}), *aparece(0.5 + i * 0.45)] for i, o in enumerate(camino)}, marcas[2]: [(0, {}), *aparece(2.4)], marcas[8]: [(0, {}), *aparece(3.2)],
    }, 3.6)
    p.paso('paso-3', {
        **{o: [(0, {'escala': 1}), (0.9, {})] for o in camino}, mesa: [(0, {}), *aparece(0.3)], **{o: baja(lugar, 0.5 + i * 0.1, 0.35) for i, (o, lugar) in enumerate(zip(fichas, sitios))},
        **{fichas[i]: [*baja(sitios[i], 0.5 + i * 0.1, 0.35), (2.2 + (5 - i) * 0.3, {}), (2.5 + (5 - i) * 0.3, {'pos': (sitios[i][0], -1.8, 1.05)})] for i in (5, 4, 3)},
        robot: [(0, {}), (1, {'pos': (-0.4, -0.6, 1.1)}), (2, {}), (2.2, {'pos': (sitios[5][0], -1, 1.2)}), (2.8, {'pos': (sitios[3][0], -1, 1.2)})],
    }, 3.7)
    p.paso('paso-4', {
        **{o: aparece(0.1 + i * 0.15) for i, o in enumerate(archivadores)}, nuevo: [(0, {}), *aparece(0.5), *salto(0.9, entra, sitio, 0.9, 0.7)],
        **{o: viaja(1.8 + i * 0.55, entra, destinos[i], 0.5) + [(2.5 + i * 0.55, {'escala': NADA})] for i, o in enumerate(copias)}, **{o: [(0, {}), *aparece(2.45 + i * 0.55)] for i, o in enumerate(sellos)},
    }, 4)
    p.reposo()


# ---------------------------------------------------------------- Spring: la puerta
def spring_api():
    p = Pieza()
    obra = edificio(p, 'Spring', 5)
    en_puerta, en_servicio, en_almacen = (-0.9, -0.6, SUELO), (1.1, 0.9, SUELO), (2.85, -0.5, SUELO)
    controlador = unir('controlador', [
        caja(-0.9, -0.6, SUELO, 1.3, 1.1, 0.95, 'Casco', 0.08), caja(-0.9, -0.6, 1.15, 1.4, 1.2, 0.1, 'Spring', 0.03), caja(-0.9, -1.17, 0.5, 0.9, 0.05, 0.4, 'Oscuro', 0.02), caja(-0.9, -1.2, 0.95, 0.9, 0.04, 0.05, 'Luz', 0),
    ], en_puerta)
    servicio = unir('servicio', [
        caja(1.1, 0.9, SUELO, 1.5, 1.1, 1.15, 'Fachada', 0.06), caja(1.1, 0.9, 1.35, 1.6, 1.2, 0.1, 'Spring', 0.03), *engranaje(1.1, 0.3, 0.85, 0.34, 'Oro'),
    ], en_servicio)
    almacen = unir('almacen', [cilindro(2.85, -0.5, SUELO + i * 0.36, 0.72, 0.3, 'Datos', 24) for i in range(3)] + [cilindro(2.85, -0.5, SUELO + 1.08, 0.6, 0.05, 'Oro', 24)], en_almacen)
    maquinas = [p.movil(o, visible=True) for o in (controlador, servicio, almacen)]
    cables = [p.movil(unir(f'cable-{i}', [cilindro(a + (b - a) * k / 6, c + (d - c) * k / 6, SUELO + 0.02, 0.08, 0.06, 'Luz', 10, bisel=0) for k in range(7)], ((a + b) / 2, (c + d) / 2, SUELO)), visible=True)
              for i, ((a, c), (b, d)) in enumerate((((-0.2, -0.1), (0.5, 0.3)), ((1.75, 0.35), (2.3, 0))))]

    fuera, boca, dentro, fondo = (-3.3, -2, 0.3), (-0.9, -1.5, 0.5), (1.1, 0.1, 1.5), (2.85, -0.5, 1.45)

    def carta(nombre, color, lugar=fuera):
        x, y, z = lugar
        return p.movil(unir(nombre, [caja(x, y, z, 0.62, 0.12, 0.44, 'Papel', 0.02), caja(x, y - 0.08, z + 0.27, 0.5, 0.04, 0.1, color, 0), caja(x, y - 0.08, z + 0.1, 0.36, 0.03, 0.06, 'Oscuro', 0)], lugar))
    cliente = p.movil(unir('cliente', [cilindro(-3.3, -1.2, SUELO, 0.3, 0.62, 'Java', 12, bisel=0, punta=0.16), esfera(-3.3, -1.2, 0.98, 0.2, 'Papel')], (-3.3, -1.2, SUELO)), visible=True)
    peticion, respuesta = carta('peticion', 'Luz'), carta('respuesta', 'Verde')
    gancho = p.movil(unir('gancho', [caja(0, 0, 2.5, 0.5, 0.5, 0.16, 'Oro', 0.03), caja(0, 0, 2.2, 0.06, 0.06, 0.3, 'Metal', 0)], (0, 0, 2.2)))

    def ficha(nombre, lugar, campos):
        x, y, z = lugar
        return p.movil(unir(nombre, [caja(x, y, z, 0.95, 0.1, 0.24 + len(campos) * 0.2, 'Papel', 0.02), *[caja(x, y - 0.07, z + 0.1 + i * 0.2, 0.76, 0.04, 0.12, c, 0) for i, c in enumerate(campos)]], lugar))
    en_mesa, copia = (0.75, -1.85, SUELO), (-0.75, -1.85, SUELO)
    entera = ficha('entera', en_mesa, ('Rojo', 'Spring', 'Spring', 'Spring'))
    vista = ficha('vista', copia, ('Spring', 'Spring', 'Spring'))
    copiados = [p.movil(unir(f'copiado-{i}', [caja(0.75, -2, 0.5 + i * 0.2, 0.76, 0.05, 0.12, 'Luz', 0)], (0.75, -2, 0.5 + i * 0.2))) for i in range(3)]

    poste = p.movil(unir('poste', [caja(-2, -1.2, SUELO, 0.24, 0.24, 0.8, 'Oscuro', 0.03), caja(-2, -2.55, SUELO, 0.2, 0.2, 0.62, 'Oscuro', 0.03)], (-2, -1.2, SUELO)))
    barra = p.movil(unir('barra', [caja(-2, -1.35 - i * 0.22, 0.72, 0.1, 0.22, 0.12, 'Rojo' if i % 2 else 'Papel', 0) for i in range(6)], (-2, -1.2, 0.78)))
    mala, buena = carta('mala', 'Rojo'), carta('buena', 'Verde')
    no, si = (p.movil(lampara(n, -2, -1.2, 1.2, c)) for n, c in (('no', 'Rojo'), ('si', 'Verde')))

    mesa = (0.9, -1.9, SUELO)
    traductor = p.movil(unir('traductor', [caja(0.9, -1.9, SUELO, 1.2, 0.8, 0.7, 'Oro', 0.06), caja(0.9, -1.9, 0.9, 1.3, 0.9, 0.08, 'Spring', 0.02), caja(0.9, -2.32, 0.4, 0.8, 0.04, 0.3, 'Oscuro', 0.01)], mesa))
    fallos = [p.movil(unir(f'fallo-{i}', [esfera(*dentro, 0.17, 'Rojo')], dentro)) for i in range(3)]
    salidas = [(-1.5 - i * 0.85, -2.35, 0.3) for i in range(3)]
    codigos = [carta(f'codigo-{i}', c, lugar) for i, (c, lugar) in enumerate(zip(('Java', 'Luz', 'Rojo'), salidas))]

    ancla('r-controlador', -0.9, -0.6, 1.6)
    ancla('r-servicio', 1.1, 0.9, 1.9)
    ancla('r-almacen', 2.85, -0.5, 1.75)
    ancla('r-cliente', -3.1, -1.2, 1.5)
    ancla('r-entidad', 0.95, -2, 1.5)
    ancla('r-visto', -0.95, -2, 1.3)
    ancla('r-barrera', -2, -1.6, 1.6)
    ancla('r-traductor', 1.2, -2.5, 1.3)
    ancla('r-respuestas', -2.3, -2.6, 1)
    levantar(p, obra, [*maquinas, cliente, *cables])

    def monta(t, lugar):
        x, y, z = lugar
        return [(0, {'escala': NADA, 'pos': (x, y, z + 1.4)}), (t, {}), (t + 0.12, {'escala': 1}), (t + 0.6, {'pos': (x, y, z)})]
    lugares = (en_almacen, en_servicio, en_puerta)
    p.paso('paso-1', {
        **{o: monta(0.3 + i * 0.8, lugar) for i, (o, lugar) in enumerate(zip((almacen, servicio, controlador), lugares))}, **{cables[i]: [(0, {'escala': NADA}), *aparece(t)] for i, t in ((1, 1.8), (0, 2.6))},
        gancho: [(0, {'escala': NADA, 'pos': (2.85, -0.5, 2.6)}), (0.3, {}), (0.4, {'escala': 1}), *[c for i, (x, y, z) in enumerate(lugares) for c in ((0.45 + i * 0.8, {'pos': (x, y, 2.6)}), (0.9 + i * 0.8, {'pos': (x, y, 1.6)}))], (2.8, {'pos': (-0.9, -0.6, 2.6), 'escala': NADA})],
    }, 3.1)
    p.paso('paso-2', {
        peticion: [*viaja(0.2, fuera, boca, 0.7), (1.2, {}), *salto(1.25, boca, dentro, 0.4, 0.6), *salto(1.9, dentro, fondo, 0.3, 0.5), (2.5, {'escala': NADA})],
        respuesta: [*viaja(2.4, fondo, dentro, 0.5), *salto(3.05, dentro, boca, 0.4, 0.55), *salto(3.65, boca, fuera, 0.5, 0.6)],
    }, 4.3)
    p.paso('paso-3', {
        entera: [*viaja(0.2, fondo, en_mesa, 0.8)], vista: [(0, {}), *aparece(1.4)],
        **{o: [(0, {}), (1.5 + i * 0.4, {}), (1.6 + i * 0.4, {'escala': 1}), *salto(1.6 + i * 0.4, (0.75, -2, 0.5 + i * 0.2), (-0.75, -2, 0.3 + i * 0.2), 0.25, 0.5)] for i, o in enumerate(copiados)},
    }, 3.4)
    ante, alto, bajo = (-2.6, -2, 0.3), {'giro': (-1.2, 0, 0)}, {'giro': (0, 0, 0)}
    p.paso('paso-4', {
        poste: aparece(0.1), barra: [*aparece(0.2), (2.3, {}), (2.6, alto), (3.4, {}), (3.7, bajo)],
        mala: [*viaja(0.5, fuera, ante, 0.5), (1.5, {}), *salto(1.5, ante, fuera, 0.3, 0.4), (2, {'escala': NADA})], no: [(0, {}), *alerta(1.1), (2, {'escala': NADA})],
        buena: [*viaja(1.8, fuera, ante, 0.4), (2.7, {}), *salto(2.7, ante, boca, 0.2, 0.5), *salto(3.3, boca, dentro, 0.4, 0.6)], si: [(0, {}), *aparece(2.3)],
    }, 4.2)
    p.paso('paso-5', {
        traductor: aparece(0.1), **{o: [*viaja(0.5 + i * 1.05, dentro, (0.9, -1.9, 1.1), 0.5), (1.2 + i * 1.05, {'escala': NADA})] for i, o in enumerate(fallos)},
        **{o: viaja(1.15 + i * 1.05, (0.6, -2.35, 0.5), salidas[i], 0.5) for i, o in enumerate(codigos)},
    }, 4.2)
    p.reposo()


# ---------------------------------------------------------------- Arquitectura: la despensa
def arquitectura_cache():
    p = Pieza()
    obra = edificio(p, 'Arquitectura', 5)
    en_base = (2.6, 0.8, SUELO)
    despensa = unir('despensa', [
        caja(-0.6, 0.4, SUELO, 1.9, 1.2, 0.35, 'Casco', 0.06), caja(-0.6, 0.4, 1.75, 1.95, 1.25, 0.12, 'Arquitectura', 0.03), *[caja(-0.6 + dx, 0.4 + dy, 0.55, 0.08, 0.08, 1.2, 'Metal', 0) for dx in (-0.88, 0.88) for dy in (-0.53, 0.53)],
        caja(-0.6, 0.9, 0.6, 1.7, 0.05, 1.1, 'Cristal', 0), caja(-0.6, 0.4, 1.12, 1.7, 1, 0.05, 'Cristal', 0),
    ], (-0.6, 0.4, SUELO))
    almacen = unir('almacen', [cilindro(2.6, 0.8, SUELO + i * 0.46, 0.95, 0.38, 'Datos', 28) for i in range(4)] + [cilindro(2.6, 0.8, SUELO + 1.84, 0.8, 0.05, 'Oro', 28)], en_base)
    sitio_cliente = (-2.9, -1.4, SUELO)

    def persona(nombre, lugar, visible=False):
        x, y, z = lugar
        return p.movil(unir(nombre, [cilindro(x, y, z, 0.24, 0.55, 'Java', 10, bisel=0, punta=0.13), esfera(x, y, z + 0.66, 0.16, 'Papel')], lugar), visible=visible)
    maquinas = [p.movil(o, visible=True) for o in (despensa, almacen)]
    cliente = persona('cliente', sitio_cliente, visible=True)
    grupo = [persona(f'persona-{i}', (-2.9 + (i % 3) * 0.75, -2.2 + (i // 3) * 0.8, SUELO)) for i in range(6)]

    def taza(nombre, lugar, color):
        x, y, z = lugar
        return p.movil(unir(nombre, [cilindro(x, y, z, 0.17, 0.34, color, 14, bisel=0.02), caja(x + 0.21, y, z + 0.09, 0.1, 0.06, 0.17, color, 0.01)], lugar))
    en_mano, dentro, encima = (-2.5, -1.5, 0.75), (-0.6, 0.1, 0.56), (2.6, 0.3, 2.1)
    copia, vieja, nueva, muestra = taza('copia', dentro, 'Oro'), taza('vieja', dentro, 'Rojo'), taza('nueva', dentro, 'Verde'), taza('muestra', encima, 'Verde')
    original = taza('original', encima, 'Oro')
    servidas = [taza(f'servida-{i}', en_mano, 'Oro') for i in range(3)]
    traida, vista = taza('traida', encima, 'Oro'), taza('vista', en_mano, 'Rojo')
    buena = taza('buena', en_mano, 'Verde')
    pregunta = p.movil(unir('pregunta', [esfera(*en_mano, 0.14, 'Luz')], en_mano))
    reloj = p.movil(unir('reloj', [cilindro(-0.6, 0.1, 2.25, 0.36, 0.1, 'Papel', 24, 'y'), cilindro(-0.6, 0.16, 2.25, 0.42, 0.06, 'Oro', 24, 'y')], (-0.6, 0.1, 2.25)))
    aguja = p.movil(unir('aguja', [caja(-0.6, 0.02, 2.25, 0.05, 0.03, 0.3, 'Rojo', 0)], (-0.6, 0.02, 2.25)))
    obrero = p.movil(unir('etiqueta', [caja(2.6, -0.4, 0.9, 0.7, 0.08, 0.4, 'Papel', 0.02), caja(2.6, -0.46, 1, 0.5, 0.04, 0.14, 'Verde', 0)], (2.6, -0.4, 0.9)))
    tira = p.movil(unir('barrido', [caja(-0.6, 0.1, 0.75, 0.6, 0.06, 0.09, 'Rojo', 0)], (-0.6, 0.1, 0.75)))
    alarma = p.movil(unir('alarma', [cilindro(2.6, 0.8, SUELO + i * 0.46 + 0.1, 1, 0.14, 'Rojo', 28, bisel=0) for i in range(4)], en_base))
    ansias = [p.movil(unir(f'ansia-{i}', [esfera(*en_mano, 0.13, 'Rojo')], en_mano)) for i in range(6)]
    turno = p.movil(unir('turno', [*[caja(x, -0.75, SUELO, 0.12, 0.12, 1, 'Oro', 0.02) for x in (-1.15, -0.05)], caja(-0.6, -0.75, 1.2, 1.25, 0.14, 0.14, 'Oro', 0.02)], (-0.6, -0.75, SUELO)))

    ancla('r-cliente', -2.9, -1.6, 1.4)
    ancla('r-cache', -0.6, -0.1, 1.9)
    ancla('r-base', 2.6, 0.3, 2.65)
    ancla('r-reloj', -0.2, 0, 2.8)
    ancla('r-turno', -0.6, -1.2, 0.7)
    levantar(p, obra, [*maquinas, cliente])

    boca, al_salir = (-0.6, -0.5, 0.9), (1.5, 0.2, 1.4)
    p.paso('paso-1', {
        original: quieto(encima), pregunta: [*viaja(0.2, en_mano, boca, 0.5), (1.1, {}), *salto(1.1, boca, encima, 0.5, 0.6), (1.8, {'escala': NADA})],
        traida: [*viaja(1.8, encima, boca, 0.6), (2.6, {}), *salto(2.6, boca, en_mano, 0.4, 0.5)], copia: [(0, {}), *aparece(2.5)],
    }, 3.3)
    p.paso('paso-2', {
        original: quieto(encima), copia: quieto(dentro), **{o: [*viaja(0.5 + i * 0.95, boca, en_mano, 0.45), (1.25 + i * 0.95, {'escala': NADA})] for i, o in enumerate(servidas)},
        pregunta: [c for i in range(3) for c in ((0.05 + i * 0.95, {'pos': en_mano, 'escala': NADA}), (0.1 + i * 0.95, {'escala': 1}), (0.45 + i * 0.95, {'pos': boca}), (0.5 + i * 0.95, {'escala': NADA}))],
    }, 3.2)
    p.paso('paso-3', {
        original: [*quieto(encima), (0.4, {}), (0.6, {'escala': NADA})], muestra: [(0, {}), *aparece(0.6)], reloj: quieto((-0.6, 0.1, 2.25)), copia: [*quieto(dentro), (0.6, {}), (0.8, {'escala': NADA})], vieja: [(0, {}), *aparece(0.7), (3, {}), (3.3, {'escala': NADA})],
        aguja: [(0, {'escala': 1}), (0.6, {}), (1.4, {'giro': (0, 2.1, 0)}), (2.2, {'giro': (0, 4.2, 0)}), (3, {'giro': (0, 6.28, 0)})],
        vista: [*viaja(1.2, boca, en_mano, 0.5), (2.6, {}), (2.8, {'escala': NADA})],
    }, 3.7)
    p.paso('paso-4', {
        original: [*quieto(encima), (0.9, {}), (1.1, {'escala': NADA})], muestra: [(0, {}), *aparece(1)], obrero: [*baja((2.6, -0.4, 0.9), 0.2, 0.5), (2, {}), (2.2, {'escala': NADA})], copia: [*quieto(dentro), (1.9, {}), (2.1, {'escala': NADA})],
        tira: [(0, {}), *aparece(1.5), (2.1, {}), (2.3, {'escala': NADA})], buena: [*viaja(2.6, encima, boca, 0.55), (3.35, {}), *salto(3.35, boca, en_mano, 0.4, 0.5)], nueva: [(0, {}), *aparece(3.3)],
    }, 4.1)
    p.paso('paso-5', {
        original: quieto(encima), cliente: [(0, {'escala': NADA})], **{o: aparece(0.05 + i * 0.05) for i, o in enumerate(grupo)},
        **{o: [*viaja(0.5 + i * 0.06, (-2.9 + (i % 3) * 0.75, -2.2 + (i // 3) * 0.8, 0.9), (2.1 + (i % 3) * 0.5, 0, 0.9 + (i // 3) * 0.5), 0.7), (1.9, {}), (2.05, {'escala': NADA})] for i, o in enumerate(ansias)},
        alarma: [*alerta(1.2), (2.2, {}), (2.4, {'escala': NADA})], turno: [(0, {}), *aparece(2.2)], pregunta: [*viaja(2.4, (-1.4, -1.4, 0.9), encima, 0.6), (3.2, {'escala': NADA})], copia: [(0, {}), *aparece(3.6)],
        traida: [*viaja(3.1, encima, boca, 0.4), (3.7, {'escala': NADA})], **{o: [*viaja(3.7 + i * 0.05, boca, (-2.65 + i * 0.75, -1.5, 0.75), 0.4)] for i, o in enumerate(servidas)},
    }, 4.3)
    p.reposo()


# ---------------------------------------------------------------- Datos: las credenciales
def datos_permisos():
    p = Pieza()
    obra = edificio(p, 'Datos', 5)
    cajones = [(1.5 + i % 3 * 0.85, 1.3, 0.35 + i // 3 * 0.72) for i in range(9)]
    armario = unir('armario', [
        caja(2.35, 1.35, SUELO, 2.75, 0.9, 2.2, 'Fachada', 0.05), caja(2.35, 1.35, 2.4, 2.85, 1, 0.08, 'Datos', 0.02),
        *[parte for x, _, z in cajones for parte in (caja(x, 0.88, z - 0.06, 0.74, 0.06, 0.6, 'Modulo', 0), caja(x, 0.83, z + 0.2, 0.26, 0.05, 0.07, 'Oscuro', 0))],
    ], (2.35, 1.35, SUELO))
    panel = unir('panel', [
        caja(-2, 2.1, SUELO, 3.2, 0.2, 2.2, 'Oscuro', 0.04), caja(-2, 1.98, 2.1, 3, 0.05, 0.06, 'Datos', 0), *[caja(x, 1.97, 1.3, 0.9, 0.06, 0.5, 'Casco', 0.03) for x in (-2.8, -1.2)], *[caja(x, 1.92, 1.6, 0.6, 0.04, 0.1, 'Oro', 0) for x in (-2.8, -1.2)],
    ], (-2, 2.1, SUELO))
    maquinas = [p.movil(o, visible=True) for o in (armario, panel)]

    def persona(nombre, lugar, color):
        x, y, z = lugar
        return p.movil(unir(nombre, [cilindro(x, y, z, 0.26, 0.6, color, 10, bisel=0, punta=0.14), esfera(x, y, z + 0.72, 0.18, 'Papel')], lugar))

    def llave(nombre, lugar, color, tamano=1):
        x, y, z = lugar
        t = tamano
        return p.movil(unir(nombre, [cilindro(x, y, z, 0.13 * t, 0.06, color, 14, 'y', 0), caja(x, y, z - 0.42 * t, 0.06 * t, 0.05, 0.32 * t, color, 0), *[caja(x + 0.07 * t, y, z - (0.4 - d) * t, 0.1 * t, 0.05, 0.05 * t, color, 0) for d in (0, 0.12)]], lugar))
    en_ana, en_luis = (-2.8, 0, SUELO), (-1.2, 0, SUELO)
    ana, luis = persona('ana', en_ana, 'Java'), persona('luis', en_luis, 'Spring')

    prensa = p.movil(unir('prensa', [caja(-0.9, -1.6, SUELO, 1.1, 0.9, 0.35, 'Casco', 0.05), *[caja(-0.9 + d, -1.6, 0.5, 0.1, 0.1, 1.1, 'Metal', 0) for d in (-0.45, 0.45)], caja(-0.9, -1.6, 1.6, 1.15, 0.7, 0.14, 'Datos', 0.03)], (-0.9, -1.6, SUELO)))
    maza = p.movil(unir('maza', [caja(-0.9, -1.6, 1.15, 0.7, 0.6, 0.2, 'Oro', 0.03), cilindro(-0.9, -1.6, 1.35, 0.08, 0.3, 'Metal', 10, bisel=0)], (-0.9, -1.6, 1.15)))
    sitio, en_prensa = (-3.1, -1.6, 0.4), (-0.9, -1.6, 0.6)
    claves = [p.movil(unir(f'clave-{i}', [caja(*sitio, 0.5, 0.4, 0.3, 'Papel', 0.02), caja(-3.1, -1.82, 0.5, 0.36, 0.03, 0.08, 'Luz', 0)], sitio)) for i in range(2)]
    sales = [p.movil(unir(f'sal-{i}', [esfera(-0.9, -1.6, 1, 0.12, c)], (-0.9, -1.6, 1))) for i, c in enumerate(('Java', 'Spring'))]
    destinos = [(1.5, 0.75, 0.5), (2.35, 0.75, 0.5)]
    huellas = [p.movil(unir(f'huella-{i}', [caja(*en_prensa, 0.5, 0.4, 0.24, 'Oscuro', 0.02), *[caja(-1.07 + k * 0.11, -1.82, 0.64, 0.06, 0.03, 0.05 + (k * (3 + i * 4) % 5) * 0.03, c, 0) for k in range(4)]], en_prensa)) for i, c in enumerate(('Java', 'Spring'))]

    puestos = ((-2.8, 1.85, 1.15), (-1.2, 1.85, 1.15))
    colgadas = [llave(f'colgada-{i}', (puestos[j][0] + d, 1.85, 1.12), c) for i, (j, d, c) in enumerate(((0, -0.2, 'Oro'), (0, 0.2, 'Verde'), (1, 0, 'Luz')))]
    suyas = [llave(f'suya-{i}', (-3.15 + i * 0.35, -0.35, 1.2), c) for i, c in enumerate(('Oro', 'Verde', 'Luz'))]

    def hilo(nombre, desde, hasta, color):
        (x1, y1, z1), (x2, y2, z2) = desde, hasta
        puntos = [(x1 + (x2 - x1) * k / 8, y1 + (y2 - y1) * k / 8, z1 + (z2 - z1) * k / 8) for k in range(9)]
        return p.movil(unir(nombre, [caja(x, y, z - 0.03, 0.07, 0.07, 0.07, color, 0) for x, y, z in puntos], puntos[4]))
    ata = [hilo('ata-0', (-2.8, 0.1, 1), (-2.8, 1.9, 1.35), 'Java'), hilo('ata-1', (-2.7, 0.1, 1), (-1.3, 1.9, 1.35), 'Java'), hilo('ata-2', (-1.2, 0.1, 1), (-1.2, 1.9, 1.35), 'Spring')]

    en_puerta = (1.2, -1.3, SUELO)
    puerta = p.movil(unir('puerta', [*[caja(1.2 + d, -1.3, SUELO, 0.16, 0.3, 1.7, 'Casco', 0.03) for d in (-0.62, 0.62)], caja(1.2, -1.3, 1.9, 1.4, 0.34, 0.16, 'Datos', 0.03)], en_puerta))
    hoja = p.movil(unir('hoja', [caja(1.2, -1.3, SUELO, 1.06, 0.1, 1.68, 'Oro', 0.02), esfera(1.6, -1.4, 1, 0.07, 'Oscuro')], (0.67, -1.3, SUELO)))
    si, no = (p.movil(lampara(n, 1.2, -1.3, 2.3, c)) for n, c in (('si', 'Verde'), ('no', 'Rojo')))

    tubo = p.movil(unir('tubos', [cilindro(-1.2, y, 0.55, 0.2, 3.6, 'Cristal', 14, 'x', 0) for y in (-1.2, -2.1)] + [caja(x, y, SUELO, 0.1, 0.1, 0.22, 'Metal', 0) for x in (-2.6, 0.2) for y in (-1.2, -2.1)], (-1.2, -1.65, SUELO)))
    inicio, fin = (-2.9, -1.2, 0.55), (0.9, -1.2, 0.55)
    orden = p.movil(unir('orden', [caja(-2.9, -1.2, 0.43, 0.6, 0.24, 0.24, 'Datos', 0.03)], inicio))
    pegado = p.movil(unir('pegado', [caja(-3.4, -1.2, 0.43, 0.4, 0.24, 0.24, 'Rojo', 0.03)], (-3.4, -1.2, 0.55)))
    dato = p.movil(unir('dato', [caja(-2.9, -2.1, 0.43, 0.4, 0.24, 0.24, 'Rojo', 0.03)], (-2.9, -2.1, 0.55)))
    fichas = [p.movil(unir(f'ficha-{i}', [caja(x, 0.75, z, 0.5, 0.08, 0.36, 'Papel', 0), caja(x, 0.7, z + 0.22, 0.36, 0.03, 0.08, 'Java', 0)], (x, 0.75, z))) for i, (x, _, z) in enumerate(cajones)]
    nadie = p.movil(unir('nadie', [cilindro(2.35, -0.6, SUELO, 0.5, 0.1, 'Verde', 20)], (2.35, -0.6, SUELO)))

    robot_sitio = (0.2, -0.9, SUELO)
    robot = p.movil(unir('robot', [caja(0.2, -0.9, 0.4, 0.6, 0.5, 0.5, 'Casco', 0.08), cilindro(0.2, -1.16, 0.65, 0.14, 0.06, 'Luz', 16, 'y', 0), *[cilindro(0.2 + d, -0.9, 0.3, 0.12, 0.06, 'Oro', 14, bisel=0) for d in (-0.2, 0.2)]], robot_sitio))
    maestra, justa = llave('maestra', (0.2, -1.1, 1.65), 'Rojo', 1.5), llave('justa', (0.2, -1.1, 1.55), 'Verde')
    abiertos = [p.movil(unir(f'abierto-{i}', [caja(x, 0.7, z - 0.06, 0.74, 0.4, 0.6, 'Verde' if i in (3, 4) else 'Rojo', 0)], (x, 0.7, z))) for i, (x, _, z) in enumerate(cajones)]
    cerrados = [p.movil(unir(f'cerrado-{i}', [caja(cajones[i][0], 0.8, cajones[i][2] - 0.06, 0.74, 0.05, 0.6, 'Oscuro', 0), caja(cajones[i][0], 0.74, cajones[i][2] + 0.14, 0.3, 0.06, 0.12, 'Rojo', 0)], (cajones[i][0], 0.8, cajones[i][2]))) for i in range(9) if i not in (3, 4)]

    ancla('r-prensa', -0.9, -1.8, 2.1)
    ancla('r-caja', 2.4, 0.7, 2.75)
    ancla('r-personas', -2, -0.4, 0.15)
    ancla('r-puestos', -2, 1.8, 2.15)
    ancla('r-llaves', -2.9, -0.5, 1.75)
    ancla('r-puerta', 1.3, -1.6, 2.7)
    ancla('r-orden', -2.2, -1.2, 1.2)
    ancla('r-dato', -2.2, -2.4, 0.2)
    ancla('r-robot', 0.2, -1.2, 0.1)
    ancla('r-cajones', 2.4, 0.6, 2.75)
    levantar(p, obra, maquinas)

    def golpe(t):
        return [(t, {'pos': (-0.9, -1.6, 1.15)}), (t + 0.15, {'pos': (-0.9, -1.6, 0.85)}), (t + 0.35, {'pos': (-0.9, -1.6, 1.15)})]
    p.paso('paso-1', {
        prensa: quieto((-0.9, -1.6, SUELO)), maza: [*quieto((-0.9, -1.6, 1.15)), *golpe(1.3), *golpe(2.9)],
        **{o: [*viaja(0.2 + i * 1.6, sitio, en_prensa, 0.55), (1.4 + i * 1.6, {}), (1.45 + i * 1.6, {'escala': NADA})] for i, o in enumerate(claves)}, **{o: [(0, {}), *aparece(0.95 + i * 1.6), (1.35 + i * 1.6, {'pos': (-0.9, -1.6, 0.75)}), (1.45 + i * 1.6, {'escala': NADA})] for i, o in enumerate(sales)},
        **{o: [(0, {}), *aparece(1.45 + i * 1.6), (1.75 + i * 1.6, {}), *salto(1.75 + i * 1.6, en_prensa, destinos[i], 0.6, 0.6)] for i, o in enumerate(huellas)},
    }, 4.2)
    gente = {ana: quieto(en_ana), luis: quieto(en_luis)}
    lazos = {o: [(0, {}), *aparece(1 + i * 0.35)] for i, o in enumerate(ata)}
    p.paso('paso-2', {
        **gente, **{o: [(0, {}), *aparece(0.2 + i * 0.2)] for i, o in enumerate(colgadas)}, **lazos,
        **{o: viaja(2 + i * 0.4, (colgadas[i].location.x, 1.85, 1.12), tuple(o.location), 0.6) for i, o in enumerate(suyas)},
    }, 3.8)
    entrada = (1.2, -2.2, SUELO)
    p.paso('paso-3', {
        ana: [*quieto(en_ana), (0.4, {}), (1, {'pos': entrada}), (2.1, {}), (2.5, {'pos': (1.2, -0.5, SUELO)})], luis: [*quieto(en_luis), (2.8, {}), (3.3, {'pos': entrada})], puerta: quieto(en_puerta),
        hoja: [*quieto((0.67, -1.3, SUELO)), (1.6, {}), (1.9, {'giro': (0, 0, 1.5)}), (2.6, {}), (2.8, {'giro': (0, 0, 0)})], si: [(0, {}), *aparece(1.5), (2.6, {}), (2.7, {'escala': NADA})], no: [(0, {}), *alerta(3.5)],
        **{o: quieto(tuple(o.location)) for o in colgadas}, ata[0]: quieto(tuple(ata[0].location)), ata[2]: [(0, {}), *aparece(2.9)], suyas[1]: [*viaja(1.1, puestos[0], (1.2, -1.75, 1.3), 0.4), (2, {}), (2.2, {'escala': NADA})],
    }, 4.3)
    p.paso('paso-4', {
        tubo: quieto((-1.2, -1.65, SUELO)), orden: [*quieto(inicio), (0.3, {}), (1, {'pos': fin}), (1.2, {'escala': NADA}), (2.3, {'pos': inicio}), (2.4, {'escala': 1}), (3.1, {'pos': fin})],
        pegado: [*quieto((-3.4, -1.2, 0.55)), (0.3, {}), (1, {'pos': (0.4, -1.2, 0.55)}), (1.2, {'escala': NADA})], dato: [(0, {}), *aparece(2.3), (3, {}), (3.6, {'pos': (0.9, -2.1, 0.55)})],
        **{o: [(0, {}), (1.1, {}), (1.2, {'escala': 1}), (1.5 + i * 0.03, {'pos': (0.9 + (i % 5) * 0.62, -0.1 - (i // 5) * 0.55, 0.3)}), (2.1, {}), (2.3, {'escala': NADA})] for i, o in enumerate(fichas)}, nadie: [(0, {}), *aparece(3.6)],
    }, 4)
    prueba = {o: [(0, {}), *alerta(3 + i * 0.05)] for i, o in enumerate(cerrados)}
    p.paso('paso-5', {
        robot: quieto(robot_sitio), maestra: [*quieto((0.2, -1.1, 1.65)), (1.5, {}), (1.7, {'escala': NADA})], justa: [(0, {}), *aparece(1.8)],
        **{o: [(0, {}), *aparece(0.4 + i * 0.07), (1.5, {}), (1.7, {'escala': NADA}), *([(2.2, {}), (2.4, {'escala': 1})] if i in (3, 4) else [])] for i, o in enumerate(abiertos)}, **prueba,
    }, 4.2)
    p.reposo()


# ---------------------------------------------------------------- Spring: el portero
def spring_acceso():
    p = Pieza()
    obra = edificio(p, 'Spring', 5)
    arco = unir('arco', [
        *[caja(-0.3, y, SUELO, 0.5, 0.35, 1.9, 'Casco', 0.05) for y in (-2.2, 0.6)], caja(-0.3, -0.8, 2.05, 0.6, 3.2, 0.35, 'Spring', 0.05), *[caja(-0.61, y, 2.16, 0.04, 0.5, 0.1, 'Luz', 0) for y in (-1.8, -0.8, 0.2)],
    ], (-0.3, -0.8, SUELO))
    salas = [(2.8, y, SUELO) for y in (0.7, -0.75, -2.2)]
    controladores = [unir(f'controlador-{i}', [caja(*s, 1.1, 1, 0.8, 'Fachada', 0.06), caja(s[0], s[1], 1, 1.2, 1.1, 0.08, 'Spring', 0.03), caja(s[0] - 0.57, s[1], 0.45, 0.04, 0.6, 0.3, 'Luz', 0)], s) for i, s in enumerate(salas)]
    ventanilla = unir('ventanilla', [
        caja(-2.6, 1.9, SUELO, 1.7, 0.9, 0.75, 'Casco', 0.05), caja(-2.6, 1.9, 0.95, 1.8, 1, 0.07, 'Oro', 0.02), *[caja(-2.6 + d, 1.9, 1, 0.1, 0.8, 0.9, 'Metal', 0) for d in (-0.8, 0.8)], caja(-2.6, 1.9, 1.9, 1.8, 1, 0.1, 'Spring', 0.03),
    ], (-2.6, 1.9, SUELO))
    maquinas = [p.movil(o, visible=True) for o in (arco, *controladores, ventanilla)]

    def persona(nombre, color):
        return p.movil(unir(nombre, [cilindro(0, 0, 0, 0.25, 0.58, color, 10, bisel=0, punta=0.13), esfera(0, 0, 0.7, 0.17, 'Papel')], (0, 0, 0)))
    ana, luis, eva, ladron = persona('ana', 'Java'), persona('luis', 'Metal'), persona('eva', 'Oro'), persona('ladron', 'Oscuro')
    peticiones = [p.movil(unir(f'peticion-{i}', [esfera(0, 0, 0, 0.2, c)], (0, 0, 0))) for i, c in enumerate(('Luz', 'Rojo', 'Luz'))]
    tope = p.movil(unir('tope', [caja(-0.3, -0.75, 0.3, 0.12, 0.85, 1.1, 'Rojo', 0.02)], (-0.3, -0.75, 0.3)))

    def token(nombre, color):
        return p.movil(unir(nombre, [caja(-0.21, 0, 0, 0.2, 0.08, 0.26, 'Papel', 0.01), caja(0, 0, 0, 0.2, 0.08, 0.26, 'Spring', 0.01), caja(0.21, 0, 0, 0.2, 0.08, 0.26, color, 0.01)], (0, 0, 0)))
    pase, robado, de_eva = token('pase', 'Verde'), token('robado', 'Verde'), token('de-eva', 'Verde')
    secreto = p.movil(unir('secreto', [caja(0, 0, 0, 0.5, 0.1, 0.3, 'Oscuro', 0.02), *[esfera(-0.15 + i * 0.1, -0.07, 0.15, 0.035, 'Luz') for i in range(4)]], (0, 0, 0)))

    mesa = (-2.45, -1.6, SUELO)
    banco = p.movil(unir('banco', [caja(-2.45, -1.6, SUELO, 2.6, 1.4, 0.3, 'Oscuro', 0.04), caja(-2.45, -1.6, 0.5, 2.5, 1.3, 0.05, 'Spring', 0.01)], mesa))

    def bloque(nombre, x, y, color, detalle='Oscuro'):
        return p.movil(unir(nombre, [caja(x, y, 0.55, 0.62, 0.16, 0.5, color, 0.02), *[caja(x, y - 0.1, 0.66 + k * 0.13, 0.42, 0.03, 0.05, detalle, 0) for k in range(3)]], (x, y, 0.55)))
    datos_bien, datos_mal = bloque('datos-bien', -3.35, -1.8, 'Papel'), bloque('datos-mal', -3.35, -1.8, 'Papel', 'Rojo')
    firma = bloque('firma', -1.65, -1.8, 'Verde')
    calculada, otra = bloque('calculada', -2.4, -1.8, 'Verde'), bloque('otra', -2.4, -1.8, 'Rojo')
    sello = p.movil(unir('sello', [cilindro(-2.4, -1.3, 1.6, 0.26, 0.2, 'Oro', 20), cilindro(-2.4, -1.3, 1.8, 0.1, 0.4, 'Oscuro', 12, bisel=0), esfera(-2.4, -1.3, 2.25, 0.16, 'Oro')], (-2.4, -1.3, 1.6)))
    luz_si, luz_no = (p.movil(lampara(n, -0.75, -0.8, 2.75, c)) for n, c in (('luz-si', 'Verde'), ('luz-no', 'Rojo')))
    reloj = p.movil(unir('reloj', [cilindro(-0.3, -2.45, 1.4, 0.38, 0.1, 'Papel', 24, 'y'), cilindro(-0.3, -2.39, 1.4, 0.44, 0.06, 'Oro', 24, 'y')], (-0.3, -2.45, 1.4)))
    aguja = p.movil(unir('aguja', [caja(-0.3, -2.53, 1.4, 0.05, 0.03, 0.3, 'Rojo', 0)], (-0.3, -2.53, 1.4)))

    ancla('r-filtro', -0.3, -1, 2.85)
    ancla('r-controladores', 2.8, -0.8, 1.7)
    ancla('r-login', -2.6, 1.5, 2.3)
    ancla('r-sello', -2.4, -1.6, 2.6)
    ancla('r-datos', -3.35, -2.4, 0.2)
    ancla('r-firma', -1.65, -2.4, 0.2)
    ancla('r-no-sabe', -3.1, -2.5, 0.15)
    ancla('r-no-puede', -1.7, -2.7, 0.15)
    ancla('r-reloj', -0.3, -2.8, 2)
    levantar(p, obra, maquinas)

    def anda(puntos):
        """puntos: (segundo, lugar). Aparece en el primero y va pasando por los demás."""
        (t, lugar), *resto = puntos
        return [(0, {'escala': NADA, 'pos': lugar}), (t, {}), (t + 0.12, {'escala': 1}), *[(s, {'pos': sitio}) for s, sitio in resto]]

    def lleva_pase(puntos):
        return anda([(t, (x + 0.1, y - 0.36, z + 0.45)) for t, (x, y, z) in puntos])
    p.paso('paso-1', {
        **{peticiones[i]: anda([(0.2 + i * 0.25, (-3.4, y, 0.6)), (1 + i * 0.25, (-0.8, y, 0.6)), *([(1.8 + i * 0.25, (2.1, y, 0.6))] if i != 1 else [])]) for i, y in enumerate((0.2, -0.75, -1.7))},
        tope: [(0, {}), *alerta(1.1)],
    }, 3)
    ante, fuera = (-2.6, 1, SUELO), (-3.3, -0.8, SUELO)
    camino = [(1.9, (-2.6, 0.6, SUELO)), (2.5, (-1.6, -0.75, SUELO)), (3.5, (1.8, -0.75, SUELO))]
    p.paso('paso-2', {
        ana: anda([(0.1, fuera), (0.7, ante), (1.8, ante), *camino[1:]]), secreto: [*anda([(0.8, (-2.6, 0.65, 0.75)), (1.2, (-2.6, 1.4, 1.1))]), (1.3, {'escala': NADA})],
        pase: lleva_pase([(1.5, ante), (1.8, ante), *camino[1:]]), luz_si: [(0, {}), *aparece(2.7)],
    }, 3.8)
    arriba, abajo = (-2.4, -1.3, 1.6), (-2.4, -1.3, 1.05)

    def sella(t):
        return [(t, {'pos': arriba}), (t + 0.25, {'pos': abajo}), (t + 0.5, {'pos': arriba})]
    p.paso('paso-3', {
        banco: quieto(mesa), sello: [*quieto(arriba), *sella(0.6), *sella(2.5)], datos_bien: [*quieto((-3.35, -1.8, 0.55)), (1.9, {}), (2.1, {'escala': NADA})], firma: quieto((-1.65, -1.8, 0.55)),
        calculada: [(0, {}), *aparece(0.9), (1.9, {}), (2.1, {'escala': NADA})], luz_si: [(0, {}), *aparece(1.3), (1.9, {}), (2.1, {'escala': NADA})], datos_mal: [(0, {}), *aparece(2.1)], otra: [(0, {}), *aparece(2.8)], luz_no: [(0, {}), *alerta(3.1)],
    }, 4)
    p.paso('paso-4', {
        luis: anda([(0.1, (-3.4, -0.75, SUELO)), (0.7, (-1.1, -0.75, SUELO)), (1.1, (-1.1, -0.75, SUELO)), (1.5, (-3.1, -2, SUELO))]), luz_no: [(0, {}), *aparece(0.75), (1.1, {}), (1.2, {'escala': NADA}), (2, {}), (2.1, {'escala': 1}), (2.5, {}), (2.6, {'escala': NADA})],
        ana: anda([(1.3, (-3.4, -0.75, SUELO)), (1.9, (-1.1, -0.75, SUELO)), (2.4, (-1.1, -0.75, SUELO)), (2.8, (-1.7, -2.1, SUELO))]), pase: lleva_pase([(1.3, (-3.4, -0.75, SUELO)), (1.9, (-1.1, -0.75, SUELO)), (2.4, (-1.1, -0.75, SUELO)), (2.8, (-1.7, -2.1, SUELO))]),
        eva: anda([(2.6, (-3.4, -0.75, SUELO)), (3.2, (-1.1, -0.75, SUELO)), (4, (1.8, -0.75, SUELO))]), de_eva: lleva_pase([(2.6, (-3.4, -0.75, SUELO)), (3.2, (-1.1, -0.75, SUELO)), (4, (1.8, -0.75, SUELO))]), luz_si: [(0, {}), *aparece(3.2)],
    }, 4.2)
    p.paso('paso-5', {
        reloj: quieto((-0.3, -2.45, 1.4)), aguja: [(0, {'escala': 1}), (0.4, {}), (1.5, {'giro': (0, 3.1, 0)}), (2.6, {'giro': (0, 6.28, 0)})], ana: quieto((-3.2, 0.4, SUELO)), pase: quieto((-3.1, 0.04, 0.65)),
        ladron: anda([(0.4, (-3.2, -1.2, SUELO)), (1, (-1.1, -0.75, SUELO)), (1.7, (1.8, -0.75, SUELO)), (2.2, (1.8, -0.75, SUELO)), (2.5, (-3, -1.5, SUELO)), (3.1, (-1.7, -1, SUELO))]),
        robado: lleva_pase([(0.5, (-3.2, -1.2, SUELO)), (1, (-1.1, -0.75, SUELO)), (1.7, (1.8, -0.75, SUELO)), (2.2, (1.8, -0.75, SUELO)), (2.5, (-3, -1.5, SUELO)), (3.1, (-1.7, -1, SUELO))]),
        luz_si: [(0, {}), *aparece(1), (2.2, {}), (2.3, {'escala': NADA})], luz_no: [(0, {}), *alerta(3.1)],
    }, 4)
    p.reposo()


# ---------------------------------------------------------------- Arquitectura: el cuarto de guardia
def arquitectura_amenazas():
    p = Pieza()
    obra = edificio(p, 'Arquitectura', 5)
    cuartos = ((0.35, 0.9), (1.85, 0.9), (3.1, 0.9))
    colores = ('Java', 'Spring', 'Datos')
    piezas = [unir(f'cuarto-{i}', [
        caja(x, 0.9, SUELO, 1.05, 1.3, 0.1, 'Oscuro', 0.02), caja(x, 1.15, 0.3, 0.75, 0.6, 0.75, 'Fachada', 0.05), caja(x, 1.15, 1.05, 0.8, 0.65, 0.08, c, 0.02), caja(x, 0.83, 0.6, 0.45, 0.04, 0.2, 'Luz', 0),
    ], (x, 0.9, SUELO)) for i, ((x, _), c) in enumerate(zip(cuartos, colores))]
    cliente = unir('cliente', [cilindro(-3, 0.9, SUELO, 0.3, 0.65, 'Java', 12, bisel=0, punta=0.16), esfera(-3, 0.9, 1, 0.2, 'Papel')], (-3, 0.9, SUELO))
    maquinas = [p.movil(o, visible=True) for o in (cliente, *piezas)]

    linea = p.movil(unir('linea', [caja(-1.3, -2.5 + i * 0.62, SUELO, 0.1, 0.36, 0.3, 'Oro', 0.02) for i in range(9)], (-1.3, 0, SUELO)))

    def flecha(nombre, x1, x2, y, color):
        n = int(abs(x2 - x1) / 0.22)
        return p.movil(unir(nombre, [caja(x1 + (x2 - x1) * k / n, y, 0.5, 0.13, 0.08, 0.08, color, 0) for k in range(n + 1)], ((x1 + x2) / 2, y, 0.5)))
    cruzan = [flecha(f'cruza-{i}', -2.8, 0.1, y, 'Rojo') for i, y in enumerate((0.1, -0.7, -1.5))]
    internas = [flecha(f'interna-{i}', x, x + 0.6, 0.5, 'Verde') for i, x in enumerate((0.8, 2.2))]
    controles = [p.movil(unir(f'control-{i}', [cilindro(-1.3, y, 0.5, 0.26, 0.1, 'Luz', 18, 'x', 0.01)], (-1.3, y, 0.5))) for i, y in enumerate((0.1, -0.7, -1.5))]

    sitios = [(-2.9 + i * 1.12, -1.7, SUELO) for i in range(6)]
    pies = [p.movil(unir(f'pie-{i}', [caja(x, y, z, 0.85, 0.5, 0.5, 'Oscuro', 0.03), caja(x, y, 0.7, 0.8, 0.45, 0.05, 'Arquitectura', 0.01)], (x, y, z))) for i, (x, y, z) in enumerate(sitios)]
    escudos = [p.movil(unir(f'escudo-{i}', [caja(x, y, 0.9, 0.56, 0.12, 0.45, 'Rojo' if i == 2 else 'Verde', 0.03), cilindro(x, y, 0.92, 0.28, 0.12, 'Rojo' if i == 2 else 'Verde', 3, 'y', 0)], (x, y, 0.75))) for i, (x, y, _) in enumerate(sitios)]
    lupa = p.movil(unir('lupa', [*aro(0, 0, 0, 0.32, 'Oro', 12), caja(0, 0, -0.75, 0.09, 0.09, 0.42, 'Oscuro', 0)], (0, 0, 0)))

    def llave(nombre, color):
        return p.movil(unir(nombre, [cilindro(0, 0, 0, 0.2, 0.09, color, 16, 'y', 0), caja(0, 0, -0.62, 0.09, 0.08, 0.46, color, 0), *[caja(0.1, 0, -0.6 + d, 0.14, 0.08, 0.07, color, 0) for d in (0, 0.16)]], (0, 0, 0)))
    vieja, nueva, robada = llave('vieja', 'Oro'), llave('nueva', 'Verde'), llave('robada', 'Oro')
    caja_fuerte = p.movil(unir('caja-fuerte', [caja(1.2, -1.5, SUELO, 1.6, 1, 1.25, 'Casco', 0.07), caja(1.2, -2.02, 0.4, 1.3, 0.05, 0.9, 'Fachada', 0.02), *[cilindro(x, -2.08, 0.85, 0.2, 0.07, 'Oscuro', 18, 'y', 0) for x in (0.85, 1.55)]], (1.2, -1.5, SUELO)))
    luces = [p.movil(lampara(f'luz-{i}', x, -1.5, 1.65, c)) for i, (x, c) in enumerate(((0.85, 'Verde'), (1.55, 'Verde'), (0.85, 'Rojo')))]
    ladron = p.movil(unir('ladron', [cilindro(0, 0, 0, 0.25, 0.58, 'Oscuro', 10, bisel=0, punta=0.13), esfera(0, 0, 0.7, 0.17, 'Rojo')], (0, 0, 0)))
    puertas = [p.movil(unir(f'puerta-{i}', [caja(x, 0.3, SUELO, 0.12, 1, 1.15, 'Oro', 0.02)], (x, 0.3, SUELO))) for i, x in enumerate((1.1, 2.5))]
    tomados = [p.movil(unir(f'tomado-{i}', [caja(x, 0.9, 0.31, 1.12, 1.36, 0.06, 'Rojo', 0)], (x, 0.9, 0.31))) for i, (x, _) in enumerate(cuartos)]

    libro = (0.6, -1.6, SUELO)
    registro = p.movil(unir('registro', [caja(0.6, -1.6, SUELO, 2.4, 0.9, 0.25, 'Oscuro', 0.04), caja(0.6, -1.3, 0.45, 2.3, 0.1, 1.5, 'Papel', 0.02)], libro))
    renglones = [p.movil(unir(f'renglon-{i}', [caja(0.6, -1.38, 1.72 - i * 0.17, 1.9, 0.05, 0.09, 'Rojo' if i in (2, 4, 5, 6, 7) else 'Oscuro', 0)], (0.6, -1.38, 1.72 - i * 0.17))) for i in range(8)]
    intentos = [p.movil(unir(f'intento-{i}', [esfera(0, 0, 0, 0.12, 'Rojo' if i in (2, 4, 5, 6, 7) else 'Luz')], (0, 0, 0))) for i in range(8)]
    sirena = p.movil(unir('sirena', [cilindro(2.4, -1.6, SUELO, 0.3, 0.5, 'Casco', 16), esfera(2.4, -1.6, 0.85, 0.28, 'Rojo')], (2.4, -1.6, SUELO)))

    ancla('r-fuera', -3, -2.4, 0.2)
    ancla('r-frontera', -1.3, 2, 1.2)
    ancla('r-dentro', 1.9, 0.7, 1.7)
    ancla('r-letras', 0, -2.3, 0.2)
    ancla('r-llaves', 1.2, -2.2, 2.2)
    ancla('r-correo', 0.35, 0.9, 1.65)
    ancla('r-api', 1.85, 0.9, 1.65)
    ancla('r-base', 3.1, 0.9, 1.65)
    ancla('r-registro', 0.6, -2.1, 0.2)
    ancla('r-aviso', 2.6, -1.8, 1.5)
    levantar(p, obra, maquinas)

    def anda(puntos):
        (t, lugar), *resto = puntos
        return [(0, {'escala': NADA, 'pos': lugar}), (t, {}), (t + 0.12, {'escala': 1}), *[(s, {'pos': sitio}) for s, sitio in resto]]
    p.paso('paso-1', {
        **{o: [(0, {}), *aparece(0.2 + i * 0.35)] for i, o in enumerate(cruzan)}, **{o: [(0, {}), *aparece(0.9 + i * 0.3)] for i, o in enumerate(internas)},
        linea: baja((-1.3, 0, SUELO), 1.6, 0.4), **{o: [(0, {}), *alerta(2.2 + i * 0.3)] for i, o in enumerate(controles)},
    }, 3.7)
    p.paso('paso-2', {
        linea: quieto((-1.3, 0, SUELO)), cruzan[0]: quieto((-1.35, 0.1, 0.5)), **{o: [(0, {}), *aparece(0.1 + i * 0.05)] for i, o in enumerate(pies)},
        lupa: anda([(0.4, (-2.9, -2.1, 1.3)), *[c for i in range(6) for c in ((0.6 + i * 0.5, (sitios[i][0], -2.1, 1.3)), (0.85 + i * 0.5, (sitios[i][0], -2.1, 1.3)))], (3.7, (sitios[2][0], -2.1, 1.3))]),
        **{o: [(0, {}), *(alerta if i == 2 else aparece)(0.7 + i * 0.5)] for i, o in enumerate(escudos)},
    }, 4.1)
    en_vieja, en_nueva = (0.85, -2.15, 0.95), (1.55, -2.15, 0.95)
    p.paso('paso-3', {
        linea: quieto((-1.3, 0, SUELO)), caja_fuerte: quieto((1.2, -1.5, SUELO)), vieja: [*quieto(en_vieja), (2.1, {}), (2.4, {'escala': NADA})], luces[0]: [*quieto((0.85, -1.5, 1.65)), (2.1, {}), (2.3, {'escala': NADA})],
        ladron: anda([(0.2, (-3.2, -1.6, SUELO)), (2.5, (-3.2, -1.6, SUELO)), (3.1, (-0.1, -2, SUELO))]), robada: anda([(0.4, (-3, -2, 1.1)), (2.5, (-3, -2, 1.1)), (3.1, (0.15, -2.4, 1.1))]),
        nueva: baja(en_nueva, 0.9, 0.5), luces[1]: [(0, {}), *aparece(1.5)], luces[2]: [(0, {}), *alerta(3.2)],
    }, 4)
    paso = [(x, 0.15, SUELO) for x, _ in cuartos]
    p.paso('paso-4', {
        ladron: [*anda([(0.2, (-3, -0.8, SUELO)), (0.7, paso[0]), (1.2, paso[1]), (1.7, paso[2]), (2.2, paso[2])]), (2.4, {'escala': NADA}), (2.5, {'pos': (-3, -0.8, SUELO)}), (2.6, {'escala': 1}), (3.1, {'pos': paso[0]}), (3.5, {'pos': (0.75, 0.15, SUELO)}), (3.8, {'pos': paso[0]})],
        **{o: [(0, {}), *aparece(0.7 + i * 0.5), (2.2, {}), (2.4, {'escala': NADA}), *([(3.1, {}), (3.3, {'escala': 1})] if i == 0 else [])] for i, o in enumerate(tomados)}, **{o: baja(tuple(o.location), 2.3 + i * 0.1, 0.35) for i, o in enumerate(puertas)},
    }, 4)
    p.paso('paso-5', {
        registro: quieto(libro), **{o: [*viaja(0.2 + i * 0.35, (-2.7, -1.2, 0.9), (0.6, -1.6, 1.8 - i * 0.17), 0.45), (0.75 + i * 0.35, {}), (0.85 + i * 0.35, {'escala': NADA})] for i, o in enumerate(intentos)},
        **{o: [(0, {}), *aparece(0.7 + i * 0.35)] for i, o in enumerate(renglones)}, sirena: [(0, {}), *alerta(3.4)],
    }, 4.2)
    p.reposo()


# ---------------------------------------------------------------- Java: el banco de pruebas

def java_pruebas():
    p = Pieza()
    obra = edificio(p, 'Java', 5)
    puestos = (-2.6, -0.5, 1.6)
    mesas = [p.movil(unir(f'mesa-{i}', [
        caja(x, 0.6, SUELO, 1.5, 1.1, 0.45, 'Casco', 0.05), caja(x, 0.6, 0.65, 1.3, 0.9, 0.05, 'Oscuro', 0.01), caja(x, 0.03, 0.36, 0.9, 0.04, 0.12, 'Java', 0),
    ], (x, 0.6, SUELO)), visible=True) for i, x in enumerate(puestos)]

    encima = [(x, 0.6, 0.7) for x in puestos]
    cubo = p.movil(unir('cubo', [caja(0, 0, 0, 0.45, 0.45, 0.45, 'Modulo', 0.05)], (0, 0, 0)))
    prensa = p.movil(unir('prensa', [cilindro(0, 0, 0, 0.36, 0.14, 'Java', 18), cilindro(0, 0, 0.14, 0.1, 0.6, 'Metal', 12, bisel=0)], (0, 0, 0)))
    esperado = p.movil(unir('esperado', [caja(1.6, 1.3, SUELO, 0.9, 0.1, 1.6, 'Papel', 0.02), caja(1.6, 1.23, 1.15, 0.45, 0.04, 0.45, 'Oro', 0)], (1.6, 1.3, SUELO)))
    bien = p.movil(lampara('bien', 2.15, 0.35, 0.9, 'Verde'))

    regla = p.movil(unir('regla', [
        caja(-1.5, -1.5, SUELO, 3, 0.8, 0.16, 'Oscuro', 0.02), caja(1.5, -1.5, SUELO, 3, 0.8, 0.16, 'Java', 0.02),
        *[caja(-2.7 + i * 0.6, -1.83, 0.36, 0.05, 0.14, 0.03, 'Papel', 0) for i in range(10)],
    ], (0, -1.5, SUELO)))
    poste = p.movil(unir('poste', [caja(0, -1.15, SUELO, 0.1, 0.1, 1.15, 'Oro', 0.02), caja(0, -1.15, 1.35, 0.5, 0.08, 0.28, 'Oro', 0.02)], (0, -1.15, SUELO)))
    casos = [(-2.1, 'Verde'), (2.1, 'Verde'), (-0.35, 'Verde'), (0.12, 'Rojo')]
    sondas = [p.movil(unir(f'sonda-{i}', [cilindro(0, 0, 0, 0.05, 0.4, 'Metal', 8, bisel=0), esfera(0, 0, 0.52, 0.19, c)], (0, 0, 0))) for i, (_, c) in enumerate(casos)]

    copias = [-2.75 + i * 1.1 for i in range(6)]
    rotas = [p.movil(unir(f'rota-{i}', [
        caja(x, -1.5, SUELO, 0.75, 0.75, 0.3, 'Oscuro', 0.03), caja(x, -1.5, 0.5, 0.5, 0.5, 0.5, 'Modulo', 0.05), caja(x + (-0.14 + 0.07 * i), -1.77, 0.6, 0.07, 0.06, 0.3, 'Java', 0),
    ], (x, -1.5, SUELO))) for i, x in enumerate(copias)]
    avisos = [p.movil(lampara(f'aviso-{i}', x, -1.5, 1.2, 'Verde' if i == 3 else 'Rojo')) for i, x in enumerate(copias)]
    arco = p.movil(unir('arco', [caja(-0.5, 0, 0, 0.09, 0.2, 1.75, 'Casco', 0.02), caja(0.5, 0, 0, 0.09, 0.2, 1.75, 'Casco', 0.02), caja(0, 0, 1.7, 1.1, 0.2, 0.12, 'Java', 0.02)], (0, 0, 0)))

    enchufe = (0.15, -1.5, SUELO)
    maquina = p.movil(unir('maquina', [caja(-0.95, -1.5, SUELO, 1.4, 1, 0.95, 'Casco', 0.06), caja(-0.95, -2.02, 0.5, 0.9, 0.05, 0.4, 'Fachada', 0), caja(-0.16, -1.5, 0.5, 0.3, 0.3, 0.3, 'Oro', 0.02)], (-0.95, -1.5, SUELO)))
    banco = p.movil(unir('banco', [
        caja(0, 0, 0, 1.5, 1, 0.14, 'Papel', 0.02), *[cilindro(x, -0.3, 0.14, 0.09, 0.75, 'Papel', 10, bisel=0) for x in (-0.5, 0, 0.5)], caja(0, 0.15, 0.14, 1.2, 0.5, 0.75, 'Fachada', 0.02),
        caja(0, 0, 0.89, 1.5, 1, 0.12, 'Papel', 0.02), cilindro(0, 0, 1.12, 0.45, 0.9, 'Oro', 3, 'y', 0),
    ], (0, 0, 0)))
    doble = p.movil(unir('doble', [caja(0, 0, 0, 0.75, 0.75, 0.75, 'Java', 0.05), caja(0, -0.39, 0.2, 0.5, 0.03, 0.35, 'Papel', 0)], (0, 0, 0)))
    apuntes = [p.movil(unir(f'apunte-{i}', [caja(1.0, -1.915, 0.68 - i * 0.1, 0.38, 0.03, 0.05, 'Oscuro', 0)], (1.0, -1.915, 0.68 - i * 0.1))) for i in range(3)]
    avisa = [p.movil(unir(f'llamada-{i}', [esfera(0, 0, 0, 0.11, 'Luz')], (0, 0, 0))) for i in range(3)]

    niveles = [(7, 0, 'Verde'), (4, 1, 'Oro'), (1, 2, 'Java')]
    bloques = [[p.movil(unir(f'bloque-{z}-{i}', [caja((i - (n - 1) / 2) * 0.72, -1.6, SUELO + z * 0.55, 0.66, 0.7, 0.5, c, 0.04)], ((i - (n - 1) / 2) * 0.72, -1.6, SUELO + z * 0.55))) for i in range(n)] for n, z, c in niveles]

    ancla('r-preparar', -2.6, 0, 0.25)
    ancla('r-hacer', -0.5, 0, 0.25)
    ancla('r-comprobar', 1.6, 0, 0.25)
    ancla('r-frontera', 0, -1.15, 1.95)
    ancla('r-mutantes', -2.2, -2.2, 0.2)
    ancla('r-vivo', copias[3], -1.5, 1.6)
    ancla('r-banco', 2.6, -1.3, 2.1)
    ancla('r-doble', 1.0, -2.3, 0.2)
    ancla('r-unidad', -2.1, -2.2, 0.35)
    ancla('r-integracion', 1.9, -1.7, 1.1)
    ancla('r-punta', 0.4, -1.7, 1.95)
    levantar(p, obra, mesas)

    def anda(puntos):
        (t, lugar), *resto = puntos
        return [(0, {'escala': NADA, 'pos': lugar}), (t, {}), (t + 0.12, {'escala': 1}), *[(s, {'pos': sitio}) for s, sitio in resto]]
    arriba, abajo = (-0.5, 0.6, 1.75), (-0.5, 0.6, 1.18)
    p.paso('paso-1', {
        cubo: [(0, {'escala': NADA, 'pos': (-2.6, 0.6, 1.5)}), (0.2, {}), (0.35, {'escala': 1}), (0.8, {'pos': encima[0]}), (1.2, {}), (1.7, {'pos': encima[1]}), (2.6, {}), (3.1, {'pos': encima[2]})],
        prensa: [*quieto(arriba), (1.8, {}), (2, {'pos': abajo}), (2.2, {}), (2.4, {'pos': arriba})],
        esperado: [(0, {}), *aparece(0.2)], bien: [(0, {}), *alerta(3.4)],
    }, 3.9)
    p.paso('paso-2', {
        regla: quieto((0, -1.5, SUELO)), poste: baja((0, -1.15, SUELO), 0.2, 0.4),
        **{o: baja((x, -1.5, 0.36), 0.8 + i * 0.6, 0.4) for i, (o, (x, _)) in enumerate(zip(sondas, casos))},
    }, 3.5)
    p.paso('paso-3', {
        **{o: quieto((x, -1.5, SUELO)) for o, x in zip(rotas, copias)},
        arco: anda([(0.1, (-3.4, -1.5, SUELO)), (0.4, (-3.4, -1.5, SUELO)), (3.4, (3.3, -1.5, SUELO)), (3.6, (3.3, -1.5, SUELO))]),
        **{o: [(0, {}), *(alerta if i == 3 else aparece)(0.75 + i * 0.49)] for i, o in enumerate(avisos)},
    }, 4)
    cerca, lejos, dentro = (1.1, -1.5, SUELO), (2.6, -1.3, SUELO), (1.0, -1.5, SUELO)
    p.paso('paso-4', {
        maquina: quieto((-0.95, -1.5, SUELO)), banco: [*quieto(cerca), (0.5, {}), (1.1, {'pos': lejos})], doble: baja(dentro, 1.2, 0.5),
        **{o: [*viaja(1.9 + i * 0.6, (-0.95, -1.5, 1.2), (1.0, -1.5, 1), 0.45), (2.45 + i * 0.6, {}), (2.55 + i * 0.6, {'escala': NADA})] for i, o in enumerate(avisa)},
        **{o: [(0, {}), *aparece(2.45 + i * 0.6)] for i, o in enumerate(apuntes)},
    }, 4)
    pistas = {}
    for fila, desde, cada in zip(bloques, (0.2, 1.4, 3), (0.12, 0.35, 0)):
        for i, o in enumerate(fila):
            pistas[o] = baja(tuple(o.location), desde + i * cada, 0.35)
    p.paso('paso-5', pistas, 3.8)
    p.reposo()


# ---------------------------------------------------------------- Datos: los silos gemelos

def datos_replicas():
    p = Pieza()
    obra = edificio(p, 'Datos', 5)

    def silo(nombre, x, y):
        return unir(nombre, [
            cilindro(x, y, SUELO, 0.72, 0.12, 'Oscuro', 18, bisel=0), cilindro(x, y, 0.32, 0.6, 1.1, 'Casco', 18), cilindro(x, y, 1.42, 0.6, 0.16, 'Datos', 18, punta=0.42),
            *[cilindro(x, y, z, 0.615, 0.05, 'Datos', 18, bisel=0) for z in (0.62, 0.98)],
        ], (x, y, SUELO))
    izq, der = (-2.6, 0.7), (2.5, 0.7)
    primaria, replica = p.movil(silo('primaria', *izq), visible=True), p.movil(silo('replica', *der), visible=True)

    via = p.movil(unir('via', [caja(-0.05, 0.7, SUELO, 3.7, 0.5, 0.22, 'Oscuro', 0.03), caja(-0.05, 0.49, 0.42, 3.7, 0.04, 0.03, 'Luz', 0), caja(-0.05, 0.91, 0.42, 3.7, 0.04, 0.03, 'Luz', 0)], (0, 0.7, SUELO)))
    cambios = [p.movil(unir(f'cambio-{i}', [caja(0, 0, 0, 0.3, 0.34, 0.26, c, 0)], (0, 0, 0))) for i, c in enumerate(('Oro', 'Java', 'Spring', 'Arquitectura', 'Oro', 'Java', 'Spring'))]
    copias = [p.movil(unir(f'copia-{i}', [caja(2.5 - 0.42 + i * 0.28, -0.1, SUELO, 0.24, 0.2, 0.28, c, 0)], (2.5 - 0.42 + i * 0.28, -0.1, SUELO))) for i, c in enumerate(('Oro', 'Java', 'Spring', 'Arquitectura'))]
    origen = [p.movil(unir(f'origen-{i}', [caja(-2.6 - 0.42 + i * 0.28, -0.1, SUELO, 0.24, 0.2, 0.28, c, 0)], (-2.6 - 0.42 + i * 0.28, -0.1, SUELO))) for i, c in enumerate(('Oro', 'Java', 'Spring', 'Arquitectura'))]
    marca = p.movil(unir('marca', [caja(-0.2, 0.36, SUELO, 0.07, 0.07, 1.1, 'Oro', 0.01), caja(-0.2, 0.36, 1.2, 0.45, 0.07, 0.24, 'Oro', 0.02)], (-0.2, 0.36, SUELO)))
    aviso = p.movil(lampara('aviso', -0.2, 0.36, 1.62, 'Rojo'))

    ana = p.movil(unir('ana', [cilindro(0, -1.8, SUELO, 0.3, 0.65, 'Java', 12, bisel=0, punta=0.16), esfera(0, -1.8, 1, 0.2, 'Papel')], (0, -1.8, SUELO)))
    carta = p.movil(unir('carta', [caja(0, 0, 0, 0.34, 0.06, 0.24, 'Verde', 0.01)], (0, 0, 0)))
    vieja = p.movil(unir('vieja', [caja(0, 0, 0, 0.34, 0.06, 0.24, 'Rojo', 0.01)], (0, 0, 0)))
    nueva = p.movil(unir('nueva', [caja(0, 0, 0, 0.34, 0.06, 0.24, 'Verde', 0.01)], (0, 0, 0)))
    preguntas = [p.movil(unir(f'pregunta-{i}', [esfera(0, 0, 0, 0.12, 'Luz')], (0, 0, 0))) for i in range(2)]

    sitios = ((-2.3, -1.6), (0, -1.6), (2.3, -1.6))
    trio = [p.movil(unir(f'base-{i}', [cilindro(0, 0, 0, 0.6, 0.1, 'Oscuro', 16, bisel=0), cilindro(0, 0, 0.1, 0.48, 0.75, 'Casco', 16), cilindro(0, 0, 0.45, 0.495, 0.06, 'Datos', 16, bisel=0)], (0, 0, 0))) for i in range(3)]
    caidas = [p.movil(unir(f'caida-{i}', [cilindro(x, y, 1.06, 0.49, 0.07, 'Rojo', 20, bisel=0)], (x, y, 1.06))) for i, (x, y) in enumerate(sitios[:2])]
    corona = p.movil(unir('corona', [cilindro(0, 0, 0, 0.3, 0.1, 'Oro', 16, bisel=0), *[cilindro(cos(a) * 0.25, sin(a) * 0.25, 0.1, 0.07, 0.2, 'Oro', 6, bisel=0, punta=0.01) for a in (0, 1.26, 2.51, 3.77, 5.03)]], (0, 0, 0)))
    votos = [p.movil(unir(f'voto-{i}', [esfera(0, 0, 0, 0.13, 'Verde')], (0, 0, 0))) for i in range(2)]

    puerta = p.movil(unir('puerta', [caja(0.4, -2.05, SUELO, 0.2, 0.2, 1.3, 'Casco', 0.03), caja(0.4, -0.95, SUELO, 0.2, 0.2, 1.3, 'Casco', 0.03), caja(0.4, -1.5, 1.5, 0.24, 1.35, 0.2, 'Datos', 0.03)], (0.4, -1.5, SUELO)))
    barrera = p.movil(unir('barrera', [caja(0.4, -1.5, 0.55, 0.08, 0.9, 0.16, 'Rojo', 0.02)], (0.4, -1.5, 0.55)))
    destino = p.movil(unir('destino', [caja(2.3, -1.5, SUELO, 1.3, 1.1, 0.25, 'Oscuro', 0.03), caja(2.3, -1.5, 0.45, 1.15, 0.95, 0.04, 'Datos', 0)], (2.3, -1.5, SUELO)))

    def puntos(n):
        return [(-0.16 + 0.16 * (k % 3), 0.2 - 0.16 * (k // 3)) for k in range(n)]
    ocho = p.movil(unir('ocho', [caja(0, 0, 0, 0.6, 0.5, 0.55, 'Verde', 0.04), *[caja(a, -0.26, 0.28 + b * 0.9, 0.09, 0.03, 0.09, 'Papel', 0) for a, b in puntos(8)]], (0, 0, 0)))
    siete = p.movil(unir('siete', [caja(0, 0, 0, 0.6, 0.5, 0.55, 'Java', 0.04), *[caja(a, -0.26, 0.28 + b * 0.9, 0.09, 0.03, 0.09, 'Papel', 0) for a, b in puntos(7)]], (0, 0, 0)))

    ancla('r-primaria', -2.6, 0.7, 1.95)
    ancla('r-replica', 2.5, 0.7, 1.95)
    ancla('r-diario', 0, 0.3, 0.25)
    ancla('r-cola', -1.1, 0.2, 0.3)
    ancla('r-marca', 0.4, 0.36, 1.8)
    ancla('r-ana', 0, -2.3, 0.25)
    ancla('r-viejo', 2.5, 0.1, 1.9)
    for nombre, (x, y) in zip(('r-uno', 'r-dos', 'r-tres'), sitios):
        ancla(nombre, x, y - 0.75, 0.25)
    ancla('r-ocho', 2.3, -2.2, 0.3)
    ancla('r-siete', -1.4, -2.1, 0.3)
    ancla('r-puerta', 0.4, -1.5, 2)
    levantar(p, obra, (primaria, replica))

    def tren(i, sale, dura, hasta=1.7):
        return [(0, {'escala': NADA, 'pos': (-1.75, 0.7, 0.44)}), (sale, {}), (sale + 0.1, {'escala': 1}), (sale + dura, {'pos': (hasta, 0.7, 0.44)})]
    en_via = quieto((0, 0.7, SUELO))
    p.paso('paso-1', {
        via: en_via, **{o: [(0, {}), *aparece(0.2 + i * 0.5)] for i, o in enumerate(origen)},
        **{o: [*tren(i, 0.5 + i * 0.5, 1.3), (1.9 + i * 0.5, {'escala': NADA})] for i, o in enumerate(cambios[:4])}, **{o: [(0, {}), *aparece(1.9 + i * 0.5)] for i, o in enumerate(copias)},
    }, 3.9)
    p.paso('paso-2', {
        via: en_via, marca: quieto((-0.2, 0.36, SUELO)), **{o: tren(i, 0.2 + i * 0.35, 1.3 - i * 0.14, 1.55 - i * 0.42) for i, o in enumerate(cambios)}, aviso: [(0, {}), *alerta(2.9)],
    }, 3.6)
    mano, ante_izq, ante_der = (0.1, -1.9, 1.3), (-2.1, 0, 1.2), (2.1, 0, 1.2)
    p.paso('paso-3', {
        ana: quieto((0, -1.8, SUELO)), carta: [*viaja(0.2, mano, ante_izq, 0.6), (1, {}), (1.1, {'escala': NADA})], preguntas[0]: [*viaja(1.2, mano, ante_der, 0.5), (1.8, {}), (1.9, {'escala': NADA})],
        vieja: [*viaja(1.8, ante_der, (0.45, -1.9, 1.4), 0.5), (2.7, {}), (2.8, {'escala': NADA})], preguntas[1]: [*viaja(2.6, mano, ante_izq, 0.45), (3.1, {}), (3.2, {'escala': NADA})], nueva: viaja(3.2, ante_izq, (-0.45, -1.9, 1.4), 0.5),
    }, 4.1)
    x1, x2, x3 = [x for x, _ in sitios]
    p.paso('paso-4', {
        **{o: quieto((x, -1.6, SUELO)) for o, (x, _) in zip(trio, sitios)},
        corona: [*quieto((x1, -1.6, 1.12)), (0.6, {}), (0.8, {'escala': NADA}), (1.8, {'pos': (x2, -1.6, 1.9)}), (1.95, {'escala': 1}), (2.3, {'pos': (x2, -1.6, 1.12)}), (2.9, {}), (3.1, {'escala': NADA})],
        caidas[0]: [(0, {}), *aparece(0.6)], caidas[1]: [(0, {}), *aparece(2.9)],
        votos[0]: [*viaja(1, (x3, -1.6, 1.2), (x2 + 0.2, -1.6, 1.3), 0.5), (1.7, {}), (1.8, {'escala': NADA})], votos[1]: [*viaja(1, (x2, -1.6, 1.8), (x2 - 0.2, -1.6, 1.3), 0.5), (1.7, {}), (1.8, {'escala': NADA})],
    }, 3.9)

    def llega(segundo, *paradas):
        pista = [(0, {'escala': NADA, 'pos': (-3.2, -1.5, SUELO)}), (segundo, {}), (segundo + 0.15, {'escala': 1})]
        return pista + [(s, {'pos': (x, -1.5, z)}) for s, x, z in paradas]
    p.paso('paso-5', {
        puerta: quieto((0.4, -1.5, SUELO)), destino: quieto((2.3, -1.5, SUELO)),
        ocho: llega(0.2, (0.9, -0.4, SUELO), (1.1, -0.4, SUELO), (1.8, 2.3, 0.5)),
        siete: llega(1.9, (2.6, -0.35, SUELO), (2.9, -0.35, SUELO), (3.4, -1.4, SUELO)), barrera: [(0, {}), *alerta(2.4)],
    }, 3.8)
    p.reposo()


# ---------------------------------------------------------------- Spring: la terminal de carga

def spring_operar():
    p = Pieza()
    obra = edificio(p, 'Spring', 5)
    bases = ((-2.6, 1.0), (2.6, 1.0))
    torres = [p.movil(unir(f'torre-{i}', [
        caja(x, y, SUELO, 1.3, 0.9, 1.1, 'Casco', 0.05), caja(x, y - 0.46, 0.5, 0.9, 0.04, 0.45, 'Fachada', 0), caja(x, y, 1.3, 1.36, 0.96, 0.1, 'Spring', 0.02),
    ], (x, y, SUELO)), visible=True) for i, (x, y) in enumerate(bases)]

    arcos = [p.movil(unir(f'arco-{i}', [caja(x, -2, SUELO, 0.14, 0.14, 1.2, 'Casco', 0.02), caja(x, -0.8, SUELO, 0.14, 0.14, 1.2, 'Casco', 0.02), caja(x, -1.4, 1.4, 0.2, 1.36, 0.16, c, 0.02)], (x, -1.4, SUELO))) for i, (x, c) in enumerate(((-1.5, 'Spring'), (0, 'Oro'), (1.5, 'Arquitectura')))]
    peticion = p.movil(unir('peticion', [esfera(0, 0, 0, 0.2, 'Luz')], (0, 0, 0)))
    json_ = p.movil(unir('json', [caja(0, 0, 0, 0.55, 0.1, 0.65, 'Papel', 0.02), *[caja(-0.04, -0.06, 0.13 + i * 0.15, 0.34, 0.02, 0.06, 'Oscuro', 0) for i in range(3)]], (0, 0, 0)))
    visto = p.movil(lampara('visto', 2.9, -1.4, 1.35, 'Verde'))

    muelles = [p.movil(unir(f'muelle-{i}', [caja(x, -1.4, SUELO, 2, 1.5, 0.14, 'Oscuro', 0.03), caja(x, -2.1, 0.34, 1.8, 0.05, 0.03, c, 0)], (x, -1.4, SUELO))) for i, (x, c) in enumerate(((-1.9, 'Arquitectura'), (1.9, 'Oro')))]
    cajas = [p.movil(unir(f'caja-{i}', [caja(0, 0, 0, 1.15, 0.9, 0.9, 'Spring', 0.04), *[caja(x, 0, 0.05, 0.06, 0.94, 0.8, 'Casco', 0) for x in (-0.4, 0.4)]], (0, 0, 0))) for i in range(2)]
    tarjetas = [p.movil(unir(f'tarjeta-{i}', [caja(0, 0, 0, 0.5, 0.05, 0.36, c, 0.01), *[caja(0, -0.035, 0.09 + k * 0.12, 0.32, 0.02, 0.04, 'Papel', 0) for k in range(2)]], (0, 0, 0))) for i, c in enumerate(('Arquitectura', 'Oro'))]

    def losa(nombre, z, alto, color):
        return p.movil(unir(nombre, [caja(0, -1.4, z, 2.4, 1.5, alto, color, 0.04), caja(0, -2.16, z + alto / 2 - 0.02, 2, 0.03, 0.04, 'Papel', 0)], (0, -1.4, z)))
    sistema, bibliotecas, codigo, nuevo = losa('sistema', SUELO, 0.55, 'Fachada'), losa('bibliotecas', 0.78, 0.45, 'Arquitectura'), losa('codigo', 1.26, 0.22, 'Spring'), losa('codigo-nuevo', 1.26, 0.22, 'Oro')

    tienda = p.movil(unir('tienda', [caja(0, -1.4, SUELO, 1.5, 1.1, 1, 'Casco', 0.06), caja(0, -1.96, 0.4, 1, 0.04, 0.5, 'Fachada', 0), caja(0, -1.4, 1.2, 1.56, 1.16, 0.1, 'Spring', 0.02)], (0, -1.4, SUELO)))
    base = p.movil(unir('base', [cilindro(2.6, -1.4, SUELO, 0.55, 0.95, 'Datos', 18), cilindro(2.6, -1.4, 0.6, 0.565, 0.05, 'Papel', 18, bisel=0)], (2.6, -1.4, SUELO)))
    base_rota = p.movil(unir('base-rota', [cilindro(2.6, -1.4, 1.16, 0.56, 0.07, 'Rojo', 18, bisel=0)], (2.6, -1.4, 1.16)))
    viva = p.movil(lampara('viva', -0.4, -1.4, 1.55, 'Verde'))
    lista, no_lista = p.movil(lampara('lista', 0.4, -1.4, 1.55, 'Verde')), p.movil(lampara('no-lista', 0.4, -1.4, 1.55, 'Rojo'))
    clientes = [p.movil(unir(f'cliente-{i}', [cilindro(0, 0, 0, 0.18, 0.42, 'Java', 10, bisel=0, punta=0.1), esfera(0, 0, 0.5, 0.13, 'Papel')], (0, 0, 0))) for i in range(2)]

    def copia(nombre, color):
        return p.movil(unir(nombre, [caja(0, 0, 0, 1.05, 0.9, 0.8, 'Casco', 0.05), caja(0, -0.46, 0.15, 0.7, 0.04, 0.4, 'Fachada', 0), caja(0, 0, 0.8, 1.1, 0.95, 0.12, color, 0.02)], (0, 0, 0)))
    viejas = [copia(f'vieja-{i}', 'Arquitectura') for i in range(2)]
    nuevas = [copia(f'nueva-{i}', 'Oro') for i in range(2)]
    plazas = [(-2.2, -1.4, SUELO), (0, -1.4, SUELO), (2.2, -1.4, SUELO)]
    luces = [p.movil(lampara(f'luz-{i}', x, y, 1.4, 'Verde')) for i, (x, y, _) in enumerate(plazas)]

    ancla('r-peticion', -2.9, -1.6, 1.5)
    ancla('r-camino', 0, -2.3, 0.25)
    ancla('r-mira', 2.7, -2.1, 0.3)
    ancla('r-tuya', -1.9, -2.3, 0.25)
    ancla('r-verdad', 1.9, -2.3, 0.25)
    ancla('r-sistema', -1.7, -2, 0.45)
    ancla('r-bibliotecas', 1.75, -1.7, 1)
    ancla('r-codigo', -1.5, -1.7, 1.5)
    ancla('r-viva', -0.65, -1.4, 2.1)
    ancla('r-lista', 0.75, -1.4, 2.1)
    ancla('r-base', 2.6, -2.1, 0.25)
    ancla('r-copias', 0, -2.4, 0.25)
    levantar(p, obra, torres)

    def anda(puntos):
        (t, lugar), *resto = puntos
        return [(0, {'escala': NADA, 'pos': lugar}), (t, {}), (t + 0.12, {'escala': 1}), *[(s, {'pos': sitio}) for s, sitio in resto]]
    p.paso('paso-1', {
        **{o: [(0, {}), *aparece(0.1 + i * 0.1)] for i, o in enumerate(arcos)}, peticion: [*anda([(0.5, (-2.9, -1.4, 0.8)), (0.7, (-2.9, -1.4, 0.8)), (2.2, (1.5, -1.4, 0.8))]), (2.25, {}), (2.35, {'escala': NADA})],
        json_: anda([(2.25, (1.5, -1.4, 0.5)), (2.4, (1.5, -1.4, 0.5)), (2.9, (2.6, -1.4, 0.5))]), visto: [(0, {}), *alerta(3)],
    }, 3.6)
    p.paso('paso-2', {
        **{o: quieto(tuple(o.location)) for o in muelles}, cajas[0]: baja((-1.9, -1.4, 0.34), 0.3, 0.5), tarjetas[0]: baja((-1.9, -1.92, 0.6), 1, 0.4),
        cajas[1]: [*viaja(1.7, (-1.9, -1.4, 1.3), (1.9, -1.4, 0.34), 1)], tarjetas[1]: baja((1.9, -1.92, 0.6), 3, 0.4),
    }, 3.7)
    p.paso('paso-3', {
        sistema: baja((0, -1.4, SUELO), 0.2, 0.45), bibliotecas: baja((0, -1.4, 0.78), 0.8, 0.45), codigo: [*baja((0, -1.4, 1.26), 1.4, 0.45), (2.5, {}), (2.7, {'escala': NADA})], nuevo: baja((0, -1.4, 1.26), 2.8, 0.45),
    }, 3.6)

    def llega(segundo, *sitios):
        return anda([(segundo, (-3.3, -1.9, SUELO)), *[(segundo + s, (x, -1.9, SUELO)) for s, x in sitios]])
    p.paso('paso-4', {
        tienda: quieto((0, -1.4, SUELO)), base: quieto((2.6, -1.4, SUELO)), viva: quieto((-0.4, -1.4, 1.55)),
        base_rota: [(0, {}), *aparece(1.1), (3, {}), (3.2, {'escala': NADA})], no_lista: [(0, {}), *alerta(1.5), (3.2, {}), (3.3, {'escala': NADA})],
        lista: [*quieto((0.4, -1.4, 1.55)), (1.4, {}), (1.5, {'escala': NADA}), (3.3, {}), (3.5, {'escala': 1})],
        clientes[0]: [*llega(0.1, (0.8, -1)), (1, {}), (1.1, {'escala': NADA})], clientes[1]: [*llega(1.4, (0.7, -2), (2.1, -2), (2.8, -1)), (4.25, {}), (4.35, {'escala': NADA})],
    }, 4.4)
    p.paso('paso-5', {
        viejas[0]: [*quieto(plazas[0]), (1.4, {}), (1.6, {'escala': NADA})], viejas[1]: [*quieto(plazas[1]), (2.9, {}), (3.1, {'escala': NADA})],
        nuevas[0]: baja(plazas[2], 0.3, 0.5), nuevas[1]: baja(plazas[0], 1.8, 0.5),
        luces[0]: [*quieto(tuple(luces[0].location)), (1.2, {}), (1.4, {'escala': NADA}), (2.5, {}), (2.7, {'escala': 1})], luces[1]: [*quieto(tuple(luces[1].location)), (2.7, {}), (2.9, {'escala': NADA})], luces[2]: [(0, {}), *aparece(1)],
    }, 3.6)
    p.reposo()


# ---------------------------------------------------------------- Arquitectura: la torre de control

def arquitectura_operar():
    p = Pieza()
    obra = edificio(p, 'Arquitectura', 5)
    radar = unir('radar', [cilindro(-2.9, 1.2, SUELO, 0.5, 0.3, 'Casco', 18), cilindro(-2.9, 1.2, 0.5, 0.12, 0.9, 'Metal', 10, bisel=0), cilindro(-2.9, 1.05, 1.75, 0.55, 0.16, 'Arquitectura', 20, 'y', 0, punta=0.2), esfera(-2.9, 0.9, 1.75, 0.1, 'Luz')], (-2.9, 1.2, SUELO))
    pupitre = unir('pupitre', [caja(2.2, 1.1, SUELO, 2.4, 0.8, 0.6, 'Casco', 0.05), caja(2.2, 1.3, 0.8, 2.2, 0.08, 0.7, 'Fachada', 0.02), *[caja(1.4 + i * 0.4, 1.25, 0.9, 0.22, 0.03, 0.15 + 0.1 * (i % 3), c, 0) for i, c in enumerate(('Java', 'Datos', 'Spring', 'Arquitectura', 'Oro'))]], (2.2, 1.1, SUELO))
    maquinas = [p.movil(radar, visible=True), p.movil(pupitre, visible=True)]

    tienda = p.movil(unir('tienda', [caja(2.2, -1.4, SUELO, 1.5, 1.2, 1.1, 'Casco', 0.06), caja(1.43, -1.4, SUELO, 0.05, 0.5, 0.8, 'Fachada', 0), caja(2.2, -2.01, 0.5, 1, 0.04, 0.4, 'Luz', 0), caja(2.2, -1.4, 1.3, 1.6, 1.3, 0.12, 'Arquitectura', 0.02)], (2.2, -1.4, SUELO)))
    caida = p.movil(unir('caida', [caja(2.2, -1.4, 1.43, 1.62, 1.32, 0.05, 'Rojo', 0), caja(2.2, -2.04, 0.48, 1.04, 0.04, 0.44, 'Oscuro', 0)], (2.2, -1.4, 1.43)))
    gente = [p.movil(unir(f'persona-{i}', [cilindro(0, 0, 0, 0.17, 0.4, c, 8, bisel=0, punta=0.09), esfera(0, 0, 0.48, 0.12, 'Papel')], (0, 0, 0))) for i, c in enumerate(('Java', 'Datos', 'Spring', 'Oro') * 3)]

    cola = p.movil(unir('cola', [caja(-0.9, -1.4, SUELO, 2.5, 0.8, 0.1, 'Arquitectura', 0.02), *[caja(-0.9, y, SUELO, 2.5, 0.05, 0.35, 'Casco', 0) for y in (-1.83, -0.97)], caja(-2.16, -1.83, SUELO, 0.1, 0.1, 1, 'Oro', 0.01), caja(-2.16, -0.97, SUELO, 0.1, 0.1, 1, 'Oro', 0.01)], (-0.9, -1.4, SUELO)))
    tope = p.movil(unir('tope', [caja(-2.16, -1.4, 0.75, 0.1, 0.96, 0.2, 'Rojo', 0.02)], (-2.16, -1.4, 0.75)))
    copia = p.movil(unir('copia', [caja(0.5, 0.4, SUELO, 1.2, 0.8, 0.85, 'Casco', 0.05), caja(0.5, 0.4, 1.05, 1.26, 0.86, 0.1, 'Oro', 0.02)], (0.5, 0.4, SUELO)))

    fichas = [p.movil(unir(f'ficha-{i}', [cilindro(-2.7 + i * 0.42, -1.5, 0.5, 0.18, 0.5, 'Oro', 14, bisel=0.02)], (-2.7 + i * 0.42, -1.5, 0.5))) for i in range(10)]
    bandeja = p.movil(unir('bandeja', [caja(-0.81, -1.5, SUELO, 4.3, 0.7, 0.3, 'Oscuro', 0.04), caja(-0.81, -1.86, 0.3, 4, 0.03, 0.06, 'Luz', 0)], (-0.81, -1.5, SUELO)))
    golpes = [p.movil(unir(f'golpe-{i}', [esfera(0, 0, 0, 0.2, 'Rojo')], (0, 0, 0))) for i in range(3)]
    postes = p.movil(unir('postes', [caja(2, -1.5, SUELO, 0.18, 0.18, 1.1, 'Casco', 0.02), caja(3.4, -1.5, SUELO, 0.18, 0.18, 1.1, 'Casco', 0.02)], (2.7, -1.5, SUELO)))
    paso_libre = p.movil(lampara('publicar', 2, -1.5, 1.5, 'Verde'))
    cerrado = p.movil(unir('cerrado', [caja(2.7, -1.5, 0.75, 1.3, 0.1, 0.18, 'Rojo', 0.02), esfera(2, -1.5, 1.5, 0.18, 'Rojo')], (2.7, -1.5, 0.75)))

    def maquina(nombre, x):
        return p.movil(unir(nombre, [caja(x, -1.5, SUELO, 1.15, 1, 0.22, 'Oscuro', 0.03), caja(x, -2.02, 0.28, 0.7, 0.03, 0.05, 'Luz', 0)], (x, -1.5, SUELO)))
    sola = maquina('sola', -2.6)
    varias = [maquina(f'varias-{i}', x) for i, x in enumerate((0.2, 1.6, 3))]
    en_sola = [(-2.6 - 0.3 + 0.6 * (i % 2), -1.5, 0.42 + 0.4 * (i // 2)) for i in range(3)]
    en_varias = [(0.2, -1.5, 0.42), (1.6, -1.5, 0.42), (3, -1.5, 0.42)]
    bloques = [p.movil(unir(f'bloque-{i}', [caja(0, 0, 0, 0.5, 0.6, 0.36, c, 0.03)], (0, 0, 0))) for i, c in enumerate(('Spring', 'Datos', 'Java') * 2)]
    rotas = [p.movil(unir(f'rota-{i}', [caja(x, -1.5, 0.2, 1.2, 1.05, 0.06, 'Rojo', 0)], (x, -1.5, 0.2))) for i, x in enumerate((-2.6, 0.2))]

    pagina = p.movil(unir('pagina', [caja(0, -1.2, SUELO, 2.2, 0.3, 0.15, 'Oscuro', 0.03), caja(0, -1.15, 0.35, 1.9, 0.1, 2, 'Papel', 0.02), caja(0, -1.22, 2.05, 1.5, 0.04, 0.14, 'Arquitectura', 0)], (0, -1.2, SUELO)))
    renglones = [p.movil(unir(f'linea-{i}', [caja(-0.1 * (i % 2), -1.22, 1.75 - i * 0.25, 1.5 - 0.2 * (i % 2), 0.04, 0.1, 'Oro' if i == 3 else 'Oscuro', 0)], (0, -1.22, 1.75 - i * 0.25))) for i in range(5)]
    ciudad = [(-3.1, 0.7, 'Java'), (-2.1, 1, 'Datos'), (2.1, 1.1, 'Spring'), (3.1, 0.8, 'Arquitectura')]
    casas = [p.movil(unir(f'casa-{i}', [caja(x, -1.4, SUELO, 0.75, 0.75, alto, 'Fachada', 0.03), *[caja(x, -1.79, 0.4 + k * 0.3, 0.5, 0.03, 0.12, 'Luz', 0) for k in range(int(alto / 0.36))], caja(x, -1.4, SUELO + alto, 0.82, 0.82, 0.1, c, 0.02)], (x, -1.4, SUELO))) for i, (x, alto, c) in enumerate(ciudad)]

    ancla('r-fila', -1.6, -2, 0.25)
    ancla('r-tienda', 2.2, -1.4, 1.9)
    ancla('r-cola', -0.6, -2.2, 0.25)
    ancla('r-no', -2.9, -2.4, 0.3)
    ancla('r-nueva', 0.5, 0.4, 1.6)
    ancla('r-fichas', -0.8, -2.2, 0.25)
    ancla('r-barrera', 2.7, -2, 0.3)
    ancla('r-una', -2.6, -2.3, 0.25)
    ancla('r-muchas', 1.6, -2.3, 0.25)
    ancla('r-decision', 0, -1.2, 2.6)
    ancla('r-cede', 1.4, -1.3, 1.05)
    levantar(p, obra, maquinas)

    def anda(puntos):
        (t, lugar), *resto = puntos
        return [(0, {'escala': NADA, 'pos': lugar}), (t, {}), (t + 0.1, {'escala': 1}), *[(s, {'pos': sitio}) for s, sitio in resto]]
    inicio = (-3.5, -1.4, SUELO)
    fila = [(1.1 - (i % 6) * 0.72, -1.2 - 0.45 * (i // 6), SUELO) for i in range(12)]
    en_tienda = quieto((2.2, -1.4, SUELO))
    p.paso('paso-1', {tienda: en_tienda, **{o: anda([(0.1 + i * 0.22, inicio), (0.8 + i * 0.22, fila[i])]) for i, o in enumerate(gente)}, caida: [(0, {}), *alerta(3.2)]}, 3.8)
    dentro = [(0, -1.4, 0.3), (-0.6, -1.4, 0.3), (-1.2, -1.4, 0.3), (-1.8, -1.4, 0.3)]
    p.paso('paso-2', {
        tienda: en_tienda, cola: quieto((-0.9, -1.4, SUELO)),
        **{o: anda([(0.1 + i * 0.3, inicio), (0.7 + i * 0.3, dentro[i])]) for i, o in enumerate(gente[:4])}, tope: [(0, {}), *aparece(1.7)],
        gente[4]: [*anda([(1.6, inicio), (2, (-2.7, -1.4, SUELO)), (2.3, (-2.7, -1.4, SUELO)), (2.8, (-3.2, -2.3, SUELO))])], copia: baja((0.5, 0.4, SUELO), 3, 0.5),
    }, 3.8)
    gasta = [(0.9, (9, 8, 7)), (1.8, (6, 5, 4, 3)), (2.7, (2, 1, 0))]
    pistas = {bandeja: quieto((-0.81, -1.5, SUELO)), postes: quieto((2.7, -1.5, SUELO)), paso_libre: [*quieto((2, -1.5, 1.5)), (3, {}), (3.1, {'escala': NADA})], cerrado: [(0, {}), *alerta(3.1)]}
    for golpe, (cuando, cuales) in zip(golpes, gasta):
        x = -2.7 + cuales[len(cuales) // 2] * 0.42
        pistas[golpe] = [(0, {'escala': NADA, 'pos': (x, -1.5, 2.5)}), (cuando - 0.4, {}), (cuando - 0.3, {'escala': 1}), (cuando, {'pos': (x, -1.5, 1)}), (cuando + 0.05, {}), (cuando + 0.15, {'escala': NADA})]
        for k in cuales:
            pistas[fichas[k]] = [*quieto(tuple(fichas[k].location)), (cuando, {}), (cuando + 0.2, {'escala': NADA})]
    p.paso('paso-3', pistas, 3.7)
    destino = (1.6, -1.5, 0.78)
    p.paso('paso-4', {
        **{o: quieto(tuple(o.location)) for o in (sola, *varias)},
        **{o: [*quieto(s), (1.2, {}), (1.5, {'escala': NADA})] for o, s in zip(bloques[:3], en_sola)}, rotas[0]: [(0, {}), *alerta(1)],
        bloques[3]: [*quieto(en_varias[0]), (2.4, {}), (2.8, {'pos': (0.9, -1.5, 1.5)}), (3.2, {'pos': destino})], bloques[4]: quieto(en_varias[1]), bloques[5]: quieto(en_varias[2]), rotas[1]: [(0, {}), *alerta(2)],
    }, 3.8)
    p.paso('paso-5', {
        pagina: baja((0, -1.2, SUELO), 0.2, 0.5), **{o: [(0, {}), *aparece(0.9 + i * 0.35)] for i, o in enumerate(renglones)}, **{o: baja(tuple(o.location), 1.2 + i * 0.5, 0.45) for i, o in enumerate(casas)},
    }, 3.8)
    p.reposo()


def java_cuentas():
    p = Pieza()
    obra = edificio(p, 'Java', 4)
    banco, centro, cierre = -1.7, 0, 2.45
    prensa = unir('prensa', [
        caja(-2.5, 0.7, SUELO, 1.5, 1.2, 0.5, 'Oscuro', 0.05), caja(-2.5, 0.7, 0.7, 1.1, 0.9, 0.08, 'Metal', 0.02), *[cilindro(-2.5 + dx, 0.9, 0.7, 0.09, 1.7, 'Metal', 12, bisel=0) for dx in (-0.6, 0.6)],
        caja(-2.5, 0.8, 2.3, 1.6, 0.9, 0.4, 'Fachada', 0.06), caja(-2.5, 0.33, 2.42, 1, 0.04, 0.14, 'Luz', 0),
    ], (-2.5, 0.7, SUELO))
    panel = unir('panel', [
        caja(centro, 1.3, SUELO, 2.5, 0.3, 2.2, 'Fachada', 0.06), caja(centro, 1.2, 2.4, 2.6, 0.5, 0.1, 'Java', 0.02),
        *[caja(centro + dx, 1.13, 0.6, 0.62, 0.06, 1.55, 'Oscuro', 0.02) for dx in (-0.78, 0, 0.78)], *[caja(centro + dx, 1.11, 0.5, 0.4, 0.05, 0.05, 'Luz', 0) for dx in (-0.78, 0, 0.78)],
    ], (centro, 1.3, SUELO))
    puerta = unir('puerta', [
        caja(cierre, 1.2, SUELO, 1.5, 0.5, 2.2, 'Casco', 0.07), caja(cierre, 0.93, 0.4, 1.15, 0.06, 1.8, 'Fachada', 0.03), *aro(cierre, 0.88, 1.25, 0.36, 'Oro'),
        cilindro(cierre, 0.88, 1.32, 0.13, 0.05, 'Oscuro', 16, 'y', 0), caja(cierre, 0.88, 1, 0.1, 0.05, 0.3, 'Oscuro', 0),
    ], (cierre, 1.2, SUELO))
    mesa = unir('mesa', [caja(0, banco, SUELO, 6.6, 1, 0.35, 'Metal', 0.04), caja(0, banco, 0.55, 6.6, 0.86, 0.05, 'Oscuro', 0), caja(0, banco - 0.51, 0.36, 6.4, 0.03, 0.06, 'Java', 0)], (0, banco, SUELO))
    piston = unir('piston', [cilindro(-2.5, 0.7, 1.75, 0.16, 0.6, 'Metal', 14), caja(-2.5, 0.7, 1.6, 0.95, 0.7, 0.18, 'Oro', 0.03)], (-2.5, 0.7, 1.6))
    maquinas = [p.movil(o, visible=True) for o in (prensa, panel, puerta, mesa, piston)]

    def llave(nombre, color, dientes):
        """De pie y de frente: la cabeza arriba, los dientes a la derecha. El origen, en el centro."""
        cabeza = [cilindro(0, 0, 0.42, 0.29, 0.14, color, 22, 'y'), cilindro(0, -0.05, 0.42, 0.12, 0.1, 'Oscuro', 14, 'y', 0)]
        guardas = [caja(0.15, 0, -0.58 + i * 0.17, ancho, 0.1, 0.1, color, 0) for i, ancho in enumerate(dientes)]
        return p.movil(unir(nombre, [*cabeza, caja(0, 0, -0.6, 0.14, 0.12, 0.78, color, 0.02), *guardas], (0, 0, 0)))
    lisa = llave('lisa', 'Metal', ())
    cliente, empleado, visitante = llave('cliente', 'Java', (0.22, 0.12)), llave('empleado', 'Oro', (0.14, 0.26, 0.18)), llave('visitante', 'Papel', (0.2,))
    falsa = llave('falsa', 'Rojo', (0.3, 0.3, 0.3))
    vidrio = p.movil(unir('vidrio', [caja(centro, 1, 0.45, 2.4, 0.05, 1.85, 'Cristal', 0.01), *[caja(centro + dx, 1, 0.45, 0.06, 0.09, 1.85, 'Oro', 0) for dx in (-1.2, 1.2)]], (centro, 1, 0.45)))
    bien, mal = p.movil(lampara('bien', cierre, 1.1, 2.55, 'Verde')), p.movil(lampara('mal', cierre, 1.1, 2.55, 'Rojo'))
    fuera = p.movil(lampara('fuera', centro, 1.1, 2.65, 'Rojo'))
    anilla = p.movil(unir('anilla', [*aro(0, 0, 0, 0.42, 'Metal', 14)], (0, 0, 0)))
    permisos = [p.movil(unir(f'permiso-{i}', [caja(0, 0, -0.5, 0.42, 0.08, 0.5, color, 0.04), caja(0, -0.05, -0.28, 0.24, 0.02, 0.06, 'Papel', 0), cilindro(0, 0, 0, 0.07, 0.1, 'Oro', 10, 'y', 0)], (0, 0, 0))) for i, color in enumerate(('Datos', 'Spring', 'Arquitectura'))]

    ancla('r-base', -2.5, 0.2, 2.95)
    ancla('r-cliente', 0, 0, 0.95, cliente)
    ancla('r-empleado', 0, 0, 0.95, empleado)
    ancla('r-lisa', 0, 0, 0.95, lisa)
    ancla('r-dientes', 0, 0, -0.95, cliente)
    ancla('r-panel', centro, 1, 2.85)
    ancla('r-falsa', 0, 0, 0.95, falsa)
    ancla('r-llavero', 0, 0, 0.95, empleado)
    ancla('r-permiso', 1.5, -1.2, 0.95)

    bajo_prensa, alto = (-2.5, 0.05, 1.35), 1.3
    sitio_cliente, sitio_empleado = (-0.7, banco, alto), (1.5, banco, alto)
    ante = (cierre, 0.35, 1.3)
    levantar(p, obra, maquinas)

    def prensada(t, destino):
        return [(t, {'escala': NADA, 'pos': bajo_prensa}), (t + 0.1, {'escala': 1}), (t + 0.3, {}), (t + 0.9, {'pos': destino}), (t + 1.1, {}), (t + 1.15, {'escala': NADA})]

    def golpe(t):
        x, y, z = piston.location
        return [(t, {}), (t + 0.2, {'pos': (x, y, z - 0.7)}), (t + 0.4, {'pos': (x, y, z)})]
    p.paso('paso-1', {
        piston: [(0, {}), *golpe(0.2), *golpe(1.8)], lisa: [(0, {}), *prensada(0.4, sitio_cliente), *prensada(2, sitio_empleado)],
        cliente: [(0, {'pos': sitio_cliente}), *aparece(1.5)], empleado: [(0, {'pos': sitio_empleado}), *aparece(3.1)],
    }, 3.5)
    p.paso('paso-2', {
        lisa: [(0, {'pos': (0.3, banco, alto)}), *aparece(0.1), (0.4, {}), (0.9, {'pos': ante}), (1.1, {'giro': (0, 0.25, 0)}), (1.3, {'giro': (0, -0.25, 0)}), (1.5, {'giro': (0, 0, 0)}), (1.7, {}), (2.2, {'pos': (0.9, banco, alto)})],
        mal: [*alerta(1.2), (2.1, {}), (2.2, {'escala': NADA})], bien: [(0, {}), *aparece(3.5)],
        cliente: [(0, {'pos': (-1.1, banco, alto)}), *aparece(0.1), (2.4, {}), (3, {'pos': ante}), (3.4, {'giro': (0, pi / 2, 0)})],
    }, 3.9)
    huecos = {o: (centro + dx, 1.02, 1.45) for o, dx in ((visitante, -0.78), (cliente, 0), (empleado, 0.78))}
    p.paso('paso-3', {
        **{o: [(0, {'pos': (x * 2.2, banco, alto)}), *aparece(0.1), (0.4 + i * 0.4, {}), (0.95 + i * 0.4, {'pos': (x, y, z)})] for i, (o, (x, y, z)) in enumerate(huecos.items())},
        vidrio: [(0, {'pos': (centro, 1, 2.5)}), (1.8, {}), (1.85, {'escala': 1}), (2.3, {'pos': (centro, 0.9, 0.45)})],
        falsa: [(0, {'pos': (3, banco, alto)}), *aparece(2.3), (2.6, {}), (3, {'pos': (0.4, 0.45, alto)}), (3.2, {'pos': (0.7, -0.4, 1.5), 'giro': (0, 0.5, 0)}), (3.5, {'pos': (1.6, banco, 0.85), 'giro': (0, 1.35, 0)})], fuera: alerta(3),
    }, 4)
    mano, colgar = (0, -1.2, 1.7), (0, -1.3, 1.95)

    def cuelga(dx):
        return (dx, -1.36, 1.6)
    p.paso('paso-4', {
        empleado: [(0, {'pos': mano}), *aparece(0)], anilla: [(0, {'pos': colgar}), *aparece(0.3)],
        permisos[0]: [(0, {'pos': (-2.6, banco, 1.3)}), *aparece(0.5), (0.8, {}), (1.2, {'pos': cuelga(-0.42)}), (2.4, {}), (2.9, {'pos': (-2.6, banco, 1.3)})],
        permisos[1]: [(0, {'pos': (2.6, banco, 1.3)}), *aparece(0.9), (1.2, {}), (1.7, {'pos': cuelga(0.42)})],
        permisos[2]: [(0, {'pos': (2.9, banco, 1.3)}), *aparece(2.6), (2.9, {}), (3.4, {'pos': cuelga(-0.42)})],
    }, 3.7)
    p.reposo()


# ---------------------------------------------------------------- Lo común

def edificio_comun():
    """Para una etapa terminada que no tiene modelo propio."""
    p = Pieza()
    obra_comun = edificio(p, 'Modulo')
    cajas = unir('cajas', [
        caja(-1.6, 0.6, SUELO, 1.2, 1.2, 0.9, 'Modulo'), caja(-0.1, 0.9, SUELO, 1, 1, 0.7, 'Modulo'), caja(-1.3, 0.7, 1.1, 0.8, 0.8, 0.6, 'Modulo'),
        caja(1.6, -0.4, SUELO, 1.6, 1, 0.8, 'Oscuro'), caja(1.6, -0.4, 1, 1.7, 1.1, 0.1, 'Oro', 0.03),
    ], (0, 0, SUELO))
    levantar(p, obra_comun, [p.movil(cajas, visible=True)])
    p.reposo()


def obra():
    """Medio levantado: dos plantas puestas, la siguiente dibujada en luz y la grúa."""
    andamio = [caja(x, y, BAJO + 2 * PISO, 0.05, 0.05, 1.7, 'Oro', 0) for x in (-2.1, 0, 2.1) for y in (FONDO - 0.75, FONDO + 0.75)]
    unir('obra', [
        caja(0, 0, 0, 8, 6, SUELO, 'Plaza', 0.06), caja(0, 2.86, SUELO, 7.8, 0.2, BAJO - SUELO, 'Casco', 0.05),
        *[caja(x, y, SUELO, 0.24, 0.24, BAJO - SUELO, 'Metal', 0.02) for x in (-3, -1, 1, 3) for y in (1.5, 2.6)], caja(0, FONDO, BAJO - 0.12, 7.2, 1.7, 0.12, 'Casco', 0.02),
        *[parte for i in range(2) for parte in piso_comun(i, BAJO + i * PISO)], *andamio,
        *[caja(0, y, BAJO + 2 * PISO + z, 4.25, 0.05, 0.05, 'Oro', 0) for z in (PISO, 1.65) for y in (FONDO - 0.75, FONDO + 0.75)],
        caja(-2.4, -1.5, SUELO, 1.5, 1, 0.5, 'Fachada'), caja(-2.4, -1.5, 0.7, 1.5, 1, 0.5, 'Modulo'), caja(-0.7, -1.7, SUELO, 1.2, 0.9, 0.5, 'Fachada'),
        cilindro(2.6, -0.6, SUELO, 0.55, 0.25, 'Oscuro'), caja(2.6, -0.6, 0.4, 0.28, 0.28, 6.3, 'Oro', 0.02), caja(1.2, -0.6, 6.6, 4.6, 0.24, 0.22, 'Oro', 0.02),
        caja(3.3, -0.6, 6.2, 0.6, 0.5, 0.5, 'Oscuro'), caja(-0.6, -0.6, 3.5, 0.04, 0.04, 3.2, 'Oscuro', 0), caja(-0.6, -0.6, 2.95, 1.3, 0.7, 0.55, 'Fachada'), caja(-0.6, -0.97, 3.1, 1, 0.04, 0.2, 'Luz', 0),
    ], (0, 0, 0))


def parcela():
    """El solar reservado: el borde encendido y el contorno de la torre que vendrá."""
    unir('parcela', [
        caja(0, 0, 0, 8, 6, 0.1, 'Solar', 0.04), *[caja(0, y, 0.1, 7.4, 0.05, 0.03, 'Oro', 0) for y in (-2.7, 2.7)], *[caja(x, 0, 0.1, 0.05, 5.4, 0.03, 'Oro', 0) for x in (-3.7, 3.7)],
        *[caja(x, y, 0.1, 0.05, 0.05, 1.5, 'Metal', 0) for x in (-2, 2) for y in (0.6, 2.2)], *[caja(0, y, 1.6, 4.05, 0.05, 0.05, 'Metal', 0) for y in (0.6, 2.2)], *[caja(x, 1.4, 1.6, 0.05, 1.6, 0.05, 'Metal', 0) for x in (-2, 2)],
        *[cilindro(x, -2.1, 0.1, 0.3, 0.5, 'Planta', 8, punta=0.1) for x in (-3, 3)],
    ], (0, 0, 0))


def calle():
    """Lo que rodea cada manzana. Las baldosas casan entre sí y forman la red de calles."""
    unir('calle', [
        caja(0, 0, -0.12, 9.4, 7.4, 0.12, 'Oscuro', 0),
        *[caja(-4.1 + i * 1.64, y, 0, 0.8, 0.06, 0.012, 'Luz', 0) for i in range(6) for y in (-3.67, 3.67)],
        *[caja(x, -2.8 + i * 1.4, 0, 0.06, 0.7, 0.012, 'Luz', 0) for i in range(5) for x in (-4.67, 4.67)],
    ], (0, 0, 0))


def sol():
    """El campo del código de acceso: mira siempre a la cámara y el campo va en su centro. Cerrado, rayos cortos; al abrir, amanece."""
    p = Pieza()

    def rayos(nombre, desfase, largo, ancho, mat):
        partes = []
        for i in range(12):
            a = 2 * pi * (i + desfase) / 12
            rayo = cilindro(0, 0, 0, ancho, largo, mat, 4, bisel=0, punta=0.02)
            rayo.rotation_euler.y = pi / 2 - a
            rayo.location = (cos(a) * (1.16 + largo / 2), 0, sin(a) * (1.16 + largo / 2))
            partes.append(rayo)
        return unir(nombre, partes, (0, 0, 0))

    disco = p.movil(unir('disco', [
        cilindro(0, 0.1, 0, 1.06, 0.2, 'Oro', 40, 'y', 0.03), cilindro(0, -0.05, 0, 0.94, 0.2, 'Luz', 40, 'y', 0.05),
    ], (0, 0, 0)), visible=True)
    cortos = p.movil(rayos('cortos', 0, 0.2, 0.13, 'Luz'), visible=True)
    largos = p.movil(rayos('largos', 0.5, 0.42, 0.12, 'Oro'))
    p.paso('amanecer', {
        disco: [(0, {'escala': 0.8}), (0.9, {'escala': 1.08}), (1.2, {'escala': 1})],
        cortos: [(0, {'escala': 0.8}), (1.1, {'escala': 1}), (2.4, {'giro': (0, pi / 3, 0)})],
        largos: [(0, {}), (0.7, {}), (1.5, {'escala': 1.04}), (1.8, {'escala': 1}), (2.4, {'giro': (0, -pi / 3, 0)})],
    }, 2.4)
    p.reposo()


PIEZAS = {
    'etapas/java-producto/pieza.glb': java_producto,
    'etapas/java-pedido/pieza.glb': java_pedido,
    'etapas/datos-producto/pieza.glb': datos_producto,
    'etapas/datos-pedido/pieza.glb': datos_pedido,
    'etapas/spring-entidad/pieza.glb': spring_entidad,
    'etapas/spring-pedido/pieza.glb': spring_pedido,
    'etapas/arquitectura-peticion/pieza.glb': arquitectura_peticion,
    'etapas/arquitectura-caida/pieza.glb': arquitectura_caida,
    'etapas/java-contrato/pieza.glb': java_contrato,
    'etapas/datos-indices/pieza.glb': datos_indices,
    'etapas/spring-api/pieza.glb': spring_api,
    'etapas/arquitectura-cache/pieza.glb': arquitectura_cache,
    'etapas/datos-permisos/pieza.glb': datos_permisos,
    'etapas/spring-acceso/pieza.glb': spring_acceso,
    'etapas/arquitectura-amenazas/pieza.glb': arquitectura_amenazas,
    'etapas/java-pruebas/pieza.glb': java_pruebas,
    'etapas/datos-replicas/pieza.glb': datos_replicas,
    'etapas/spring-operar/pieza.glb': spring_operar,
    'etapas/arquitectura-operar/pieza.glb': arquitectura_operar,
    'etapas/java-cuentas/pieza.glb': java_cuentas,
    'ciudad/edificio.glb': edificio_comun,
    'ciudad/obra.glb': obra,
    'ciudad/parcela.glb': parcela,
    'ciudad/calle.glb': calle,
    'ciudad/sol.glb': sol,
    'ciudad/personaje.glb': personaje,
    **ESCUDOS,
    **TORRES_DE_TECNOLOGIA,
}


def preparar(nombre):
    """Con un nombre se parte de ciudad.blend y se sustituye solo esa escena, o todas las que empiezan así; sin él, de cero."""
    if not nombre:
        bpy.ops.wm.read_factory_settings(use_empty=True)
        return bpy.context.scene, PIEZAS
    bpy.ops.wm.open_mainfile(filepath=str(AQUI / 'ciudad.blend'))
    piezas = {ruta: f for ruta, f in PIEZAS.items() if f.__name__ == nombre or f.__name__.startswith(f'{nombre}_')}
    vacia = bpy.data.scenes.new('vacia')
    for vieja in [bpy.data.scenes.get(f.__name__) for f in piezas.values()]:
        if vieja:
            bpy.data.batch_remove([*vieja.objects, vieja])
    return vacia, piezas


def main():
    vacia, piezas = preparar(''.join(sys.argv[sys.argv.index('--') + 1:]) if '--' in sys.argv else '')
    for ruta, dibujar in piezas.items():
        escena = bpy.data.scenes.new(dibujar.__name__)
        escena.render.fps = FPS
        bpy.context.window.scene = escena
        dibujar()
        exportar(str(CONTENIDO / ruta))
        for o in escena.objects:  # Los nombres se repiten entre piezas: se dejan libres para la siguiente.
            o.name = f'{escena.name}.{o.name}'
    bpy.data.scenes.remove(vacia)
    bpy.ops.wm.save_as_mainfile(filepath=str(AQUI / 'ciudad.blend'))


main()
