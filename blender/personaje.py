"""El constructor: un pequeño robot que recorre el camino y reacciona a lo que haces.

Gestos, cada uno de una vez y sin repetirse: `andar`, `construir`, `caerse` (fallaste: se lastima y se levanta) y
`celebrar` (lo terminaste). `reposo` es el estado quieto. Cada gesto deja escrito el estado completo.
"""
from math import cos, pi, sin

from mathutils import Vector

from piezas import NADA, Pieza, caja, cilindro, esfera, unir

CADERA, HOMBRO, CUELLO = 0.72, 1.22, 1.3


def colgar(hijo, padre):
    """El hijo se mueve con el padre. Su posición pasa a contarse desde el origen del padre."""
    donde = Vector(hijo.location) - Vector(padre.matrix_world.translation)
    hijo.parent = padre
    hijo.location = donde
    return hijo


def pierna(lado):
    x = 0.14 * lado
    return unir(f'pierna-{"d" if lado > 0 else "i"}', [
        cilindro(x, 0, 0.12, 0.085, CADERA - 0.12, 'Metal', 12, bisel=0),
        caja(x, -0.05, 0, 0.2, 0.3, 0.16, 'Oscuro', 0.05),
        cilindro(x, 0, CADERA - 0.06, 0.1, 0.1, 'Casco', 12),
    ], (x, 0, CADERA))


def brazo(lado, martillo=False):
    x = 0.33 * lado
    partes = [
        esfera(x, 0, HOMBRO, 0.1, 'Casco'),
        cilindro(x, 0, 0.8, 0.065, HOMBRO - 0.8, 'Metal', 10, bisel=0),
        esfera(x, 0, 0.76, 0.09, 'Oscuro'),
    ]
    if martillo:
        # El mango sale de la mano hacia delante; la cabeza, de oro, cruza al final.
        partes += [cilindro(x, -0.2, 0.76, 0.03, 0.42, 'Fachada', 8, 'y', 0), caja(x, -0.42, 0.68, 0.14, 0.12, 0.18, 'Oro', 0.03)]
    return unir(f'brazo-{"d" if lado > 0 else "i"}', partes, (x, 0, HOMBRO))


def cuerpo():
    return unir('cuerpo', [
        caja(0, 0, CADERA - 0.04, 0.5, 0.32, 0.56, 'Casco', 0.1),
        caja(0, -0.165, 0.92, 0.22, 0.02, 0.14, 'Oscuro', 0.02),
        esfera(0, -0.18, 0.99, 0.04, 'Luz'),
        caja(0, 0.2, 0.82, 0.32, 0.12, 0.36, 'Metal', 0.04),
        cilindro(0, 0, HOMBRO - 0.04, 0.08, 0.1, 'Metal', 12, bisel=0),
    ], (0, 0, CADERA))


def cabeza():
    return unir('cabeza', [
        caja(0, 0, CUELLO, 0.42, 0.36, 0.34, 'Casco', 0.1),
        caja(0, -0.17, CUELLO + 0.08, 0.34, 0.04, 0.16, 'Oscuro', 0.03),
        esfera(-0.08, -0.19, CUELLO + 0.16, 0.035, 'Luz'),
        esfera(0.08, -0.19, CUELLO + 0.16, 0.035, 'Luz'),
        # Casco de obra: cúpula y visera, en oro.
        cilindro(0, 0, CUELLO + 0.32, 0.25, 0.14, 'Oro', 20, punta=0.17),
        cilindro(0, -0.04, CUELLO + 0.3, 0.29, 0.03, 'Oro', 20, bisel=0),
        cilindro(0, 0, CUELLO + 0.46, 0.04, 0.04, 'Luz', 8, bisel=0),
    ], (0, 0, CUELLO))


def mareo():
    """Tres estrellas que giran sobre la cabeza al caer."""
    partes = []
    for i in range(3):
        a = 2 * pi * i / 3
        e = caja(cos(a) * 0.3, sin(a) * 0.3, CUELLO + 0.55, 0.09, 0.09, 0.09, 'Oro', 0.02)
        e.rotation_euler = (0.6, 0.6, a)
        partes.append(e)
    return unir('mareo', partes, (0, 0, CUELLO + 0.55))


def confeti():
    colores = ['Oro', 'Luz', 'Java', 'Spring', 'Datos', 'Arquitectura']
    partes = [caja(cos(i * 2.4) * (0.25 + i * 0.05), sin(i * 2.4) * 0.3, 1.9 + (i % 4) * 0.12, 0.07, 0.07, 0.03, colores[i % 6], 0) for i in range(14)]
    return unir('confeti', partes, (0, 0, 1.9))


def bloque():
    return unir('bloque', [caja(0, -0.85, 0, 0.42, 0.34, 0.3, 'Modulo', 0.04), caja(0, -0.85, 0.3, 0.44, 0.36, 0.03, 'Oro', 0)], (0, -0.85, 0))


def personaje():
    p = Pieza()
    tronco = p.movil(cuerpo(), visible=True)
    piernas = [p.movil(colgar(pierna(lado), tronco), visible=True) for lado in (-1, 1)]
    izq = p.movil(colgar(brazo(-1), tronco), visible=True)
    der = p.movil(colgar(brazo(1, martillo=True), tronco), visible=True)
    cara = p.movil(colgar(cabeza(), tronco), visible=True)
    estrellas = p.movil(colgar(mareo(), cara))
    fiesta = p.movil(confeti())
    obra = p.movil(bloque())
    pi_, pd = piernas
    alto = (0, 0, CADERA)
    giro = lambda x=0.0, y=0.0, z=0.0: {'giro': (x, y, z)}  # noqa: E731

    # Andar: cuatro zancadas en el sitio; la página lo desplaza por la calzada.
    zancadas = [0.25 * i for i in range(9)]
    p.paso('andar', {
        pi_: [(t, giro(0.45 * (1 if i % 2 else -1) if 0 < i < 8 else 0)) for i, t in enumerate(zancadas)],
        pd: [(t, giro(0.45 * (-1 if i % 2 else 1) if 0 < i < 8 else 0)) for i, t in enumerate(zancadas)],
        izq: [(t, giro(0.4 * (-1 if i % 2 else 1) if 0 < i < 8 else 0)) for i, t in enumerate(zancadas)],
        der: [(t, giro(0.4 * (1 if i % 2 else -1) if 0 < i < 8 else 0)) for i, t in enumerate(zancadas)],
        tronco: [(t, {'pos': (0, 0, CADERA + (0.04 if i % 2 else 0))}) for i, t in enumerate(zancadas)],
    }, 2.0)

    # Construir: levanta el martillo, golpea dos veces y el bloque crece con cada golpe.
    arriba, golpe = giro(-2.7), giro(-1.15)
    p.paso('construir', {
        der: [(0.3, arriba), (0.6, golpe), (1.0, arriba), (1.3, golpe), (1.9, golpe), (2.3, giro())],
        tronco: [(0.3, giro(-0.08)), (0.6, giro(0.18)), (1.0, giro(-0.08)), (1.3, giro(0.18)), (2.3, giro())],
        cara: [(0.6, giro(0.2)), (2.3, giro())],
        obra: [(0.55, {'escala': NADA}), (0.65, {'escala': 0.6}), (1.25, {'escala': 0.6}), (1.38, {'escala': 1.12}), (1.55, {'escala': 1})],
    }, 2.4)

    # Caerse: tropieza, cae sentado, ve estrellas y se levanta frotándose la cabeza.
    sentado = {'pos': (0, 0.12, 0.36), 'giro': (-0.45, 0, 0)}
    p.paso('caerse', {
        tronco: [(0.25, giro(-0.3)), (0.55, sentado), (2.3, sentado), (2.8, {'pos': alto, 'giro': (0, 0, 0)})],
        pi_: [(0.55, giro(-1.5, 0, -0.15)), (2.3, giro(-1.5, 0, -0.15)), (2.8, giro())],
        pd: [(0.55, giro(-1.5, 0, 0.15)), (2.3, giro(-1.5, 0, 0.15)), (2.8, giro())],
        izq: [(0.3, giro(-2.6, -0.4)), (0.6, giro(-0.3, -0.5)), (2.4, giro(-0.3, -0.5)), (2.8, giro(-2.75, -0.35))],
        der: [(0.3, giro(-2.6, 0.4)), (0.6, giro(-0.3, 0.5)), (2.4, giro(-0.3, 0.5)), (2.8, giro())],
        cara: [(0.55, giro(0.35, 0.25)), (1.2, giro(0.2, -0.25)), (1.8, giro(0.3, 0.25)), (2.8, giro(0.15, 0.1))],
        estrellas: [(0.6, {'escala': NADA}), (0.75, {'escala': 1}), *[(0.75 + k * 0.4, giro(0, 0, k * pi / 2)) for k in range(1, 5)], (2.4, {'escala': NADA})],
    }, 3.0)

    # Celebrar: dos saltos con los brazos arriba y confeti.
    def salto(t):
        return [(t, {'pos': alto}), (t + 0.2, {'pos': (0, 0, CADERA + 0.38)}), (t + 0.42, {'pos': alto})]
    p.paso('celebrar', {
        tronco: [*salto(0.3), *salto(1.0)],
        izq: [(0.25, giro(-2.9, -0.35)), (2.0, giro(-2.9, -0.35)), (2.4, giro(-2.6, -0.5))],
        der: [(0.25, giro(-2.9, 0.35)), (2.0, giro(-2.9, 0.35)), (2.4, giro(-2.6, 0.5))],
        pi_: [(0.35, giro(-0.4)), (0.6, giro()), (1.05, giro(-0.4)), (1.3, giro())],
        pd: [(0.35, giro(-0.4)), (0.6, giro()), (1.05, giro(-0.4)), (1.3, giro())],
        cara: [(0.5, giro(-0.2)), (2.4, giro(-0.1))],
        fiesta: [(0.35, {'escala': NADA, 'pos': (0, 0, 1.6)}), (0.5, {'escala': 1}), (2.2, {'pos': (0, 0, 2.5), 'giro': (0, 0, 1.5)}), (2.4, {'escala': NADA})],
    }, 2.4)
    p.reposo()
