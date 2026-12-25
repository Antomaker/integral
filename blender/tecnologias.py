"""Una torre por tecnología, con una forma que se reconoce sin leer su nombre. Cada tramo que se domina es una planta.

Las plantas salen de `formacion.json`: un tramo nuevo hace crecer la torre sin tocar este dibujo.
Nodos que usa la web: `piso-N`, `corona`, `andamio` (la planta en marcha) y `boceto` (lo que será, en cristal).
"""
import json
from math import cos, pi, sin
from pathlib import Path

from piezas import NADA, Pieza, caja, cilindro, esfera, unir

SUELO = 0.18
FORMACIONES = json.loads((Path(__file__).resolve().parent.parent / 'contenido' / 'formacion.json').read_text(encoding='utf8'))


def aro(z, radio, mat, grueso=0.07, inclinado=0.0, tramos=18):
    """Un anillo hecho de tramos rectos; `inclinado` levanta un lado y baja el otro."""
    partes = []
    for i in range(tramos):
        a = 2 * pi * (i + 0.5) / tramos
        c = cilindro(0, 0, 0, grueso, 2 * radio * sin(pi / tramos) * 1.12, mat, 6, 'y', 0)
        c.rotation_euler.z = a
        c.location = (cos(a) * radio, sin(a) * radio, z + cos(a) * radio * inclinado)
        partes.append(c)
    return partes


def taza(i, z):
    return [
        cilindro(0, 0, z, 1.75, 0.1, 'Casco', 28), cilindro(0, 0, z + 0.1, 1.0, 0.78, 'Java' if i % 2 == 0 else 'Casco', 28, punta=1.4),
        cilindro(0, 0, z + 0.86, 1.25, 0.03, 'Oscuro', 24, bisel=0),
        *[esfera(1.35 + sin(a) * 0.42, 0, z + 0.5 + cos(a) * 0.28, 0.1, 'Casco') for a in (0.2, 0.8, 1.4, 2.0, 2.6)],
    ]


def vapor(z):
    return [esfera(x + sin(k * 1.1) * 0.18, 0, z + 0.2 + k * 0.28, 0.17 - k * 0.018, 'Oro') for x in (-0.6, 0, 0.6) for k in range(6)]


def jardin(i, z):
    giro = i * pi / 6
    return [
        cilindro(0, 0, z, 1.7, 0.14, 'Casco', 6), cilindro(0, 0, z + 0.14, 1.15, 0.8, 'Cristal', 6, bisel=0), cilindro(0, 0, z + 0.14, 0.4, 0.8, 'Spring', 12),
        *[cilindro(cos(giro + a) * 1.38, sin(giro + a) * 1.38, z + 0.14, 0.24, 0.55, 'Planta' if k % 2 else 'Spring', 8, punta=0.04) for k, a in enumerate(2 * pi * j / 6 for j in range(6))],
    ]


def brote(z):
    return [cilindro(0, 0, z, 0.1, 1.2, 'Oro', 8), esfera(0.4, 0, z + 1.0, 0.4, 'Oro'), esfera(-0.38, 0, z + 1.35, 0.34, 'Oro'), esfera(0.05, 0, z + 1.75, 0.28, 'Luz')]


def deposito(i, z):
    return [cilindro(0, 0, z, 1.7, 0.95, 'Datos', 32, bisel=0.08), cilindro(0, 0, z + 0.95, 1.55, 0.12, 'Oscuro', 32, bisel=0), cilindro(0, 0, z + 0.42, 1.73, 0.08, 'Casco', 32, bisel=0),
            *[esfera(-0.5 + k * 0.5, -1.7, z + 0.7, 0.08, 'Luz') for k in range(3)]]


def tapa(z):
    return [cilindro(0, 0, z, 1.7, 0.16, 'Oro', 32), esfera(0, 0, z + 0.55, 0.5, 'Oro'), cilindro(0, 0, z + 0.7, 0.42, 0.9, 'Oro', 12, punta=0.02)]


def orbita(i, z):
    lado = 1 if i % 2 else -1
    return [cilindro(0, 0, z, 0.2, 1.1, 'Metal', 12), esfera(0, 0, z + 0.55, 0.42, 'Spring'), *aro(z + 0.55, 1.75, 'Casco', 0.08, 0.3 * lado), esfera(1.75, 0, z + 0.55 + 0.52 * lado, 0.2, 'Luz')]


def nucleo(z):
    return [cilindro(0, 0, z, 0.2, 0.5, 'Metal', 12), esfera(0, 0, z + 1.0, 0.62, 'Oro'), *aro(z + 1.0, 1.3, 'Oro', 0.06, 0.6), *aro(z + 1.0, 1.3, 'Oro', 0.06, -0.6)]


def cubo(i, z):
    c = caja(0, 0, z, 2.1, 2.1, 1.0, ('Datos', 'Casco')[i % 2], 0.06)
    c.rotation_euler.z = i * 0.42
    borde = caja(0, 0, z + 1.0, 2.2, 2.2, 0.08, 'Luz', 0)
    borde.rotation_euler.z = i * 0.42
    return [c, borde]


def piramide(z):
    return [cilindro(0, 0, z + 0.05, 1.35, 1.6, 'Oro', 4, punta=0.02)]


def ramal(i, z):
    lado = 1 if i % 2 else -1
    rama = cilindro(lado * 0.72, 0, z + 0.62, 0.13, 1.6, 'Arquitectura', 10, 'x')
    rama.rotation_euler.y = -lado * 0.35
    return [cilindro(0, 0, z, 0.24, 1.2, 'Casco', 14), esfera(0, 0, z + 0.35, 0.42, 'Arquitectura'), rama, esfera(lado * 1.5, 0, z + 0.92, 0.38, 'Luz')]


def fusion(z):
    return [cilindro(0, 0, z, 0.24, 0.5, 'Oro', 14), esfera(0, 0, z + 0.85, 0.6, 'Oro')]


def contenedores(i, z):
    colores = ('Arquitectura', 'Java', 'Casco', 'Datos')
    partes = []
    for k, y in enumerate((-0.72, 0.72)):
        color = colores[(i * 2 + k + i // 2) % 4]
        partes += [caja(0, y, z, 3.7, 1.34, 1.02, color, 0.03), *[caja(-1.6 + n * 0.4, y - 0.69, z + 0.1, 0.09, 0.05, 0.82, 'Oscuro', 0) for n in range(9)], caja(1.87, y, z + 0.12, 0.05, 1.1, 0.78, 'Metal', 0)]
    return partes


def grua(z):
    return [caja(-1.2, 0, z, 0.24, 0.24, 1.9, 'Oro', 0.02), caja(0.3, 0, z + 1.9, 3.6, 0.22, 0.2, 'Oro', 0.02), caja(1.5, 0, z + 0.95, 0.05, 0.05, 0.95, 'Oscuro', 0), caja(1.5, 0, z + 0.55, 0.9, 0.5, 0.4, 'Oro', 0.03)]


def antena(i, z):
    patas = [caja(x, y, z, 0.13, 0.13, 2.4, 'Metal', 0) for x in (-0.6, 0.6) for y in (-0.6, 0.6)]
    plato = cilindro(0, -0.55, z + 3.0, 0.3, 0.5, 'Casco', 24, 'y', 0, punta=1.35)
    plato.rotation_euler.x = -0.35
    return [*patas, *[caja(0, y, z + h, 1.3, 0.09, 0.09, 'Metal', 0) for h in (0.7, 1.5, 2.3) for y in (-0.6, 0.6)], caja(0, 0, z + 2.4, 1.5, 1.5, 0.14, 'Casco'), cilindro(0, 0, z + 2.5, 0.16, 0.6, 'Metal', 10), plato]


def baliza(z):
    return [cilindro(0, 0.3, z - 0.3, 0.08, 1.2, 'Oro', 8), esfera(0, 0.3, z + 1.0, 0.24, 'Oro'), *aro(z + 1.0, 0.7, 'Oro', 0.04)]


def rama_de(total):
    """Un árbol visto desde abajo: cada nivel tiene un nodo menos, hasta la raíz."""
    def nivel(i, z):
        nodos = total + 1 - i
        xs = [(k - (nodos - 1) / 2) * 0.62 for k in range(nodos)]
        partes = [esfera(x, 0, z + 0.24, 0.24, 'Java' if (i + k) % 2 else 'Casco') for k, x in enumerate(xs)]
        for x in xs[:-1]:
            for lado in (0, 0.62):
                enlace = cilindro(x + 0.155 + lado / 2, 0, z + 0.6, 0.05, 0.75, 'Metal', 6, 'x', 0)
                enlace.rotation_euler.y = -1.16 if lado == 0 else 1.16
                partes.append(enlace)
        return partes
    return nivel


def raiz(z):
    return [esfera(0, 0, z + 0.3, 0.42, 'Oro'), cilindro(0, 0, z + 0.55, 0.05, 0.6, 'Oro', 6), esfera(0, 0, z + 1.2, 0.14, 'Luz')]


def servidores(i, z):
    return [caja(0, 0, z, 3.5, 2.3, 0.56, 'Fachada', 0.03), caja(0, 0, z + 0.56, 3.6, 2.4, 0.07, 'Arquitectura', 0),
            *[caja(x, -1.17, z + 0.16, 0.7, 0.05, 0.22, 'Oscuro', 0) for x in (-1.2, 0, 1.2)], *[esfera(x + 0.22, -1.2, z + 0.27, 0.06, 'Luz' if (i + k) % 3 else 'Verde') for k, x in enumerate((-1.2, 0, 1.2))]]


def nube(z):
    return [caja(0, 0, z, 0.2, 0.2, 0.5, 'Oro', 0), *[esfera(x, 0, z + h, r, 'Oro') for x, h, r in ((-0.75, 0.8, 0.45), (0, 1.0, 0.65), (0.75, 0.8, 0.45))]]


def torso(i, z):
    ancho = 2.0 + 0.22 * i
    return [caja(0, 0, z, ancho, 1.7, 0.92, 'Casco' if i % 2 == 0 else 'Java', 0.1), cilindro(0, 0, z + 0.92, 0.7, 0.13, 'Oscuro', 20, bisel=0),
            *[caja(x, -0.87, z + 0.36, 0.34, 0.05, 0.18, 'Luz', 0) for x in (-0.5, 0, 0.5)], *[esfera(s * (ancho / 2 + 0.15), 0, z + 0.5, 0.22, 'Metal') for s in (-1, 1)]]


def cabeza(z):
    return [cilindro(0, 0, z, 0.4, 0.25, 'Metal', 16), caja(0, 0, z + 0.25, 1.9, 1.5, 1.25, 'Oro', 0.18), caja(0, -0.76, z + 0.55, 1.5, 0.06, 0.65, 'Oscuro', 0),
            *[esfera(x, -0.8, z + 0.88, 0.17, 'Luz') for x in (-0.38, 0.38)], cilindro(0, 0, z + 1.5, 0.05, 0.5, 'Metal', 8), esfera(0, 0, z + 2.05, 0.15, 'Luz')]


# Color de la ruta, alto de planta, qué se repite y qué la remata.
FORMAS = {
    'java': ('Java', 1.0, lambda n: taza, vapor), 'spring': ('Spring', 0.98, lambda n: jardin, brote), 'mongodb': ('Datos', 1.1, lambda n: deposito, tapa),
    'react': ('Spring', 1.12, lambda n: orbita, nucleo), 'three': ('Datos', 1.1, lambda n: cubo, piramide), 'git': ('Arquitectura', 1.2, lambda n: ramal, fusion),
    'docker': ('Arquitectura', 1.06, lambda n: contenedores, grua), 'scraping': ('Arquitectura', 3.6, lambda n: antena, baliza), 'algoritmos': ('Java', 0.96, rama_de, raiz),
    'sistemas': ('Arquitectura', 0.65, lambda n: servidores, nube), 'agentes': ('Java', 1.06, lambda n: torso, cabeza),
}


def andamio(alto, color):
    alto = min(alto, 1.2)
    return [*[caja(x, y, 0, 0.07, 0.07, alto, 'Oro', 0) for x in (-2, 2) for y in (-1.4, 1.4)], *[caja(0, y, alto, 4.07, 0.07, 0.07, 'Oro', 0) for y in (-1.4, 1.4)],
            *[caja(x, 0, alto, 0.07, 2.8, 0.07, 'Oro', 0) for x in (-2, 2)], caja(0, 0, 0, 1.6, 1.1, 0.4, color, 0.03)]


def de_cristal(o):
    """El mismo dibujo, sin color: lo que habrá cuando empieces."""
    from piezas import material
    o.data.materials.clear()
    o.data.materials.append(material('Modulo'))
    for cara in o.data.polygons:
        cara.material_index = 0
    return o


def dibujar(tecnologia, pisos):
    ruta, alto, planta_de, remate = FORMAS[tecnologia]
    planta = planta_de(pisos)
    p = Pieza()
    plaza = p.movil(unir('plaza', [
        caja(0, 0, 0, 8, 6, SUELO, 'Plaza', 0.06), caja(0, -2.85, SUELO, 7.7, 0.08, 0.03, ruta, 0), caja(3.85, 0, SUELO, 0.08, 5.6, 0.03, ruta, 0),
        *[cilindro(x, 2.2, SUELO, 0.3, 0.7, 'Planta', 8, punta=0.05) for x in (-3.2, 3.2)],
    ], (0, 0, 0)), visible=True)
    torre = [p.movil(unir(f'piso-{i + 1}', planta(i, SUELO + i * alto), (0, 0, SUELO + i * alto)), visible=True) for i in range(pisos)]
    cima = SUELO + pisos * alto
    corona = p.movil(unir('corona', remate(cima), (0, 0, cima)), visible=True)
    unir('andamio', andamio(alto, ruta), (0, 0, 0))
    boceto = de_cristal(unir('boceto', planta_de(2)(0, 0), (0, 0, 0)))
    boceto.scale = (0.8, 0.8, 0.8)
    boceto.location = (0, 0, SUELO)

    pistas = {plaza: [(0, {'escala': NADA}), (0.25, {'escala': 1})]}
    for i, piso in enumerate(torre):
        x, y, z = piso.location
        t = 0.3 + i * 0.2
        pistas[piso] = [(0, {'escala': NADA, 'pos': (x, y, z + 1.2)}), (t, {}), (t + 0.1, {'escala': 1}), (t + 0.35, {'pos': (x, y, z)})]
    fin = 0.7 + pisos * 0.2
    pistas[corona] = [(0, {'escala': NADA}), (fin, {}), (fin + 0.2, {'escala': 1.15}), (fin + 0.35, {'escala': 1})]
    p.paso('levantar', pistas, fin + 0.4)
    p.reposo()


def funcion(tecnologia, pisos):
    def torre():
        dibujar(tecnologia, pisos)
    torre.__name__ = f'torre_{tecnologia}'
    return torre


TORRES_DE_TECNOLOGIA = {f"formacion/{f['id']}/torre.glb": funcion(f['id'], len(f['tramos'])) for f in FORMACIONES}
