"""Un escudo por tramo de formación. La placa se llena de abajo arriba con la práctica; el oro llega al aprobar el examen.

Usa los mismos nombres que los edificios (`piso-N`, `corona`) para que la web los construya con la misma función.
"""
from math import cos, pi, sin

import bmesh
import bpy
from mathutils import Matrix, Vector

from piezas import NADA, Pieza, acabar, caja, cilindro, engranaje, esfera, unir

CENTRO = 1.85
FRANJAS = 5
# Girado y echado hacia atrás: la cámara de la web mira desde arriba y desde la derecha.
DE_FRENTE = Matrix.Translation((0, 0, CENTRO)) @ Matrix.Rotation(0.5, 4, 'Z') @ Matrix.Rotation(-0.38, 4, 'X')
FRENTE = -0.34  # Donde se apoya el emblema.


def contorno(escala):
    """Escudo clásico: techo en pico suave, hombros rectos y punta abajo."""
    derecha = [(1, 1.12), (1, 0.15)] + [(1 - (t / 8) ** 1.9, 0.15 - 1.5 * t / 8) for t in range(1, 9)]
    izquierda = [(-x, z) for x, z in reversed(derecha[:-1])]
    return [(x * escala, z * escala) for x, z in [(0, 1.3), *derecha, *izquierda]]


def malla(nombre, bm, mat, bisel=0):
    datos = bpy.data.meshes.new(nombre)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(datos)
    bm.free()
    o = bpy.data.objects.new(nombre, datos)
    bpy.context.collection.objects.link(o)
    bpy.ops.object.select_all(action='DESELECT')
    o.select_set(True)
    bpy.context.view_layer.objects.active = o
    return acabar(nombre, mat, bisel)


def lamina(escala, y, grueso, mat, desde=None, hasta=None, bisel=0.03):
    """El escudo macizo, o solo la franja que va de una altura a otra."""
    bm = bmesh.new()
    cara = bm.faces.new([bm.verts.new((x, y, z)) for x, z in contorno(escala)])
    salida = bmesh.ops.extrude_face_region(bm, geom=[cara])
    bmesh.ops.translate(bm, vec=(0, -grueso, 0), verts=[v for v in salida['geom'] if isinstance(v, bmesh.types.BMVert)])
    for altura, normal in ((desde, (0, 0, -1)), (hasta, (0, 0, 1))):
        if altura is None:
            continue
        corte = bmesh.ops.bisect_plane(bm, geom=[*bm.verts, *bm.edges, *bm.faces], plane_co=(0, 0, altura), plane_no=normal, clear_outer=True)
        bmesh.ops.contextual_create(bm, geom=[g for g in corte['geom_cut'] if isinstance(g, bmesh.types.BMEdge)])
    return malla('lamina', bm, mat, bisel)


def marco(fuera, dentro, y, grueso, mat):
    bm = bmesh.new()
    anillos = [[bm.verts.new((x, yy, z)) for x, z in contorno(e)] for e, yy in ((fuera, y), (fuera, y - grueso), (dentro, y - grueso), (dentro, y))]
    n = len(anillos[0])
    for a, b in zip(anillos, [*anillos[1:], anillos[0]]):
        for i in range(n):
            bm.faces.new((a[i], a[(i + 1) % n], b[(i + 1) % n], b[i]))
    return malla('marco', bm, mat, 0.02)


def barra(x1, z1, x2, z2, ancho, mat):
    """Un trazo plano entre dos puntos del emblema."""
    d = Vector((x2 - x1, z2 - z1))
    o = caja(0, 0, -0.06, d.length + ancho * 0.6, 0.12, 0.12, mat, 0.015)
    o.scale.z = ancho / 0.12
    o.rotation_euler.y = -d.angle_signed(Vector((1, 0))) if d.length else 0
    o.location = ((x1 + x2) / 2, FRENTE, (z1 + z2) / 2)
    return o


def bloque(x, z, ancho, alto, mat):
    return caja(x, FRENTE, z - alto / 2, ancho, 0.14, alto, mat, 0.03)


def punto(x, z, radio, mat, lados=20):
    return cilindro(x, FRENTE, z, radio, 0.14, mat, lados, 'y', 0.02)


def anillo(x, z, radio, grueso, mat, tramos=20):
    return [barra(x + cos(a) * radio, z + sin(a) * radio, x + cos(b) * radio, z + sin(b) * radio, grueso, mat)
            for a, b in ((2 * pi * i / tramos, 2 * pi * (i + 1) / tramos) for i in range(tramos))]


def trazo(puntos, ancho, mat):
    return [barra(*a, *b, ancho, mat) for a, b in zip(puntos, puntos[1:])]


def estrella(x, z, radio, mat):
    puntas = [(x + sin(pi * i / 5) * (radio if i % 2 == 0 else radio * 0.42), z + cos(pi * i / 5) * (radio if i % 2 == 0 else radio * 0.42)) for i in range(10)]
    bm = bmesh.new()
    cara = bm.faces.new([bm.verts.new((px, FRENTE + 0.06, pz)) for px, pz in puntas])
    salida = bmesh.ops.extrude_face_region(bm, geom=[cara])
    bmesh.ops.translate(bm, vec=(0, -0.16, 0), verts=[v for v in salida['geom'] if isinstance(v, bmesh.types.BMVert)])
    return [malla('estrella', bm, mat, 0.015)]


# Un dibujo sencillo por tramo, que se reconozca en pequeño. Caben en un cuadro de 1,2 de lado con centro en (0, 0).
EMBLEMAS = {
    'java-objetos': lambda m: trazo([(0, 0.55), (0.5, 0.28), (0.5, -0.28), (0, -0.55), (-0.5, -0.28), (-0.5, 0.28), (0, 0.55)], 0.1, m) + trazo([(-0.5, 0.28), (0, 0), (0.5, 0.28)], 0.1, m) + trazo([(0, 0), (0, -0.55)], 0.1, m),
    'java-familias': lambda m: [punto(0, 0.42, 0.2, m), punto(-0.42, -0.4, 0.17, m), punto(0.42, -0.4, 0.17, m), *trazo([(0, 0.42), (0, 0), (-0.42, 0), (-0.42, -0.4)], 0.08, m), *trazo([(0, 0), (0.42, 0), (0.42, -0.4)], 0.08, m)],
    'java-colecciones': lambda m: [bloque(0, 0.42, 1, 0.24, m), bloque(-0.1, 0.02, 0.8, 0.24, m), bloque(-0.22, -0.38, 0.56, 0.24, m), punto(0.45, 0.02, 0.1, m), punto(0.3, -0.38, 0.1, m)],
    'java-solidez': lambda m: [bloque(x, z, 0.44, 0.24, m) for x, z in ((-0.26, 0.42), (0.26, 0.42), (0, 0.12), (-0.5, 0.12), (0.5, 0.12), (-0.26, -0.18), (0.26, -0.18), (0, -0.48))],
    'java-diseno': lambda m: [punto(0, 0.5, 0.13, m), *trazo([(0, 0.5), (-0.42, -0.5)], 0.11, m), *trazo([(0, 0.5), (0.42, -0.5)], 0.11, m), barra(-0.27, -0.1, 0.27, -0.1, 0.09, m)],
    'java-escritorio': lambda m: [*trazo([(-0.55, 0.42), (0.55, 0.42), (0.55, -0.22), (-0.55, -0.22), (-0.55, 0.42)], 0.1, m), bloque(0, 0.3, 1, 0.12, m), bloque(0, -0.34, 0.14, 0.2, m), bloque(0, -0.48, 0.6, 0.12, m)],
    'spring-cimientos': lambda m: [bloque(0, -0.45, 1.05, 0.24, m), bloque(0, -0.15, 0.76, 0.24, m), bloque(0, 0.15, 0.48, 0.24, m), bloque(0, 0.45, 0.22, 0.24, m)],
    'spring-contenedor': lambda m: [*anillo(0, 0, 0.52, 0.1, m), bloque(0, 0, 0.4, 0.4, m)],
    'spring-web': lambda m: [*trazo([(-0.25, 0.4), (-0.58, 0), (-0.25, -0.4)], 0.12, m), *trazo([(0.25, 0.4), (0.58, 0), (0.25, -0.4)], 0.12, m), barra(-0.1, -0.45, 0.1, 0.45, 0.1, m)],
    'spring-datos': lambda m: [parte for z in (0.4, 0, -0.4) for parte in (bloque(0, z, 0.7, 0.26, m), punto(-0.35, z, 0.13, m), punto(0.35, z, 0.13, m))],
    'spring-seguridad': lambda m: [*anillo(0, 0.34, 0.24, 0.12, m, 16), barra(0, 0.1, 0, -0.58, 0.13, m), bloque(0.16, -0.5, 0.24, 0.12, m), bloque(0.14, -0.28, 0.2, 0.12, m)],
    'spring-produccion': lambda m: [bloque(0, 0.02, 0.36, 0.6, m), *trazo([(-0.18, 0.32), (0, 0.62), (0.18, 0.32)], 0.1, m), *trazo([(-0.2, -0.1), (-0.42, -0.4), (-0.2, -0.3)], 0.1, m), *trazo([(0.2, -0.1), (0.42, -0.4), (0.2, -0.3)], 0.1, m), barra(0, -0.38, 0, -0.6, 0.12, m)],
    'mongodb-documentos': lambda m: [*trazo([(-0.4, 0.58), (0.18, 0.58), (0.42, 0.34), (0.42, -0.58), (-0.4, -0.58), (-0.4, 0.58)], 0.09, m), barra(-0.2, 0.2, 0.16, 0.2, 0.08, m), barra(-0.2, -0.06, 0.22, -0.06, 0.08, m), barra(-0.2, -0.32, 0.08, -0.32, 0.08, m)],
    'mongodb-consultas': lambda m: [*anillo(-0.12, 0.16, 0.34, 0.12, m), barra(0.14, -0.1, 0.5, -0.48, 0.17, m)],
    'mongodb-operar': lambda m: engranaje(0, FRENTE, 0, 0.42, m),
    'mongodb-java': lambda m: [*anillo(-0.26, 0.12, 0.28, 0.11, m, 16), *anillo(0.26, -0.12, 0.28, 0.11, m, 16)],
    'git-guardar': lambda m: [barra(0, 0.48, 0, -0.48, 0.08, m), *[punto(0, z, 0.15, m) for z in (0.45, 0, -0.45)]],
    'git-ramas': lambda m: [barra(-0.3, 0.48, -0.3, -0.48, 0.08, m), *trazo([(-0.3, -0.22), (0.3, 0.08), (0.3, 0.3)], 0.08, m), punto(-0.3, 0.45, 0.14, m), punto(-0.3, -0.45, 0.14, m), punto(0.3, 0.38, 0.14, m)],
    'git-deshacer': lambda m: [*trazo([(0.42, -0.36), (0.42, 0.22), (-0.3, 0.22)], 0.1, m), *trazo([(-0.08, 0.46), (-0.36, 0.22), (-0.08, -0.02)], 0.1, m), punto(0.42, -0.44, 0.14, m)],
    'git-equipo': lambda m: [punto(0, 0, 0.17, m), *[parte for x, z in ((0, 0.5), (-0.46, -0.3), (0.46, -0.3)) for parte in (barra(0, 0, x * 0.8, z * 0.8, 0.07, m), punto(x, z, 0.13, m))]],
    'docker-contenedores': lambda m: [bloque(0, 0, 1.1, 0.72, m), *[bloque(x, 0.46, 0.2, 0.12, m) for x in (-0.36, 0, 0.36)]],
    'docker-imagenes': lambda m: [parte for z in (0.36, 0, -0.36) for parte in trazo([(-0.55, z), (0, z + 0.2), (0.55, z), (0, z - 0.2), (-0.55, z)], 0.09, m)],
    'docker-compose': lambda m: [bloque(-0.3, 0.3, 0.46, 0.46, m), bloque(0.3, 0.3, 0.46, 0.46, m), bloque(-0.3, -0.3, 0.46, 0.46, m), bloque(0.3, -0.3, 0.46, 0.46, m)],
    'docker-redes': lambda m: [bloque(-0.4, 0.34, 0.36, 0.3, m), bloque(0.4, 0.34, 0.36, 0.3, m), bloque(0, -0.38, 0.44, 0.3, m), *trazo([(-0.4, 0.34), (-0.4, -0.02), (0.4, -0.02), (0.4, 0.34)], 0.08, m), barra(0, -0.02, 0, -0.38, 0.08, m)],
    'scraping-ofertas': lambda m: [*trazo([(-0.4, 0.55), (0.3, 0.55), (0.3, 0.2)], 0.08, m), *trazo([(-0.4, 0.55), (-0.4, -0.5), (-0.1, -0.5)], 0.08, m), barra(-0.22, 0.3, 0.1, 0.3, 0.08, m), barra(-0.22, 0.05, -0.08, 0.05, 0.08, m), *anillo(0.16, -0.12, 0.24, 0.1, m), barra(0.34, -0.3, 0.55, -0.55, 0.14, m)],
    'react-pantallas': lambda m: [*trazo([(-0.55, 0.42), (0.55, 0.42), (0.55, -0.42), (-0.55, -0.42), (-0.55, 0.42)], 0.09, m), barra(-0.55, 0.18, 0.55, 0.18, 0.08, m), bloque(-0.27, -0.13, 0.3, 0.3, m), barra(0.08, -0.02, 0.38, -0.02, 0.08, m), barra(0.08, -0.24, 0.38, -0.24, 0.08, m)],
    'react-datos': lambda m: [barra(-0.26, 0.5, -0.26, -0.25, 0.13, m), *trazo([(-0.5, -0.12), (-0.26, -0.45), (-0.02, -0.12)], 0.13, m), *[barra(0.16, z, 0.55, z, 0.12, m) for z in (0.36, 0.04, -0.28)]],
    'react-formularios': lambda m: [*trazo([(-0.5, 0.52), (0.5, 0.52), (0.5, 0.22), (-0.5, 0.22), (-0.5, 0.52)], 0.08, m), *trazo([(-0.5, 0.06), (0.5, 0.06), (0.5, -0.24), (-0.5, -0.24), (-0.5, 0.06)], 0.08, m), bloque(0.24, -0.5, 0.52, 0.22, m)],
    'react-spring': lambda m: [bloque(-0.44, 0, 0.3, 0.72, m), bloque(0.44, 0, 0.3, 0.72, m), barra(-0.3, 0.16, 0.3, 0.16, 0.09, m), barra(-0.3, -0.16, 0.3, -0.16, 0.09, m)],
    'three-escena': lambda m: [*trazo([(0, 0.58), (0.5, 0.3), (0.5, -0.3), (0, -0.58), (-0.5, -0.3), (-0.5, 0.3), (0, 0.58)], 0.1, m), *trazo([(-0.5, 0.3), (0, 0.02), (0.5, 0.3)], 0.1, m), barra(0, 0.02, 0, -0.58, 0.1, m)],
    'three-realismo': lambda m: [punto(0, 0.1, 0.24, m), *[barra(x1, z1, x2, z2, 0.1, m) for x1, z1, x2, z2 in ((0, 0.42, 0, 0.6), (-0.32, 0.1, -0.52, 0.1), (0.32, 0.1, 0.52, 0.1), (-0.23, 0.33, -0.38, 0.48), (0.23, 0.33, 0.38, 0.48))], barra(-0.5, -0.4, 0.5, -0.4, 0.14, m)],
    'three-uso': lambda m: [*trazo([(-0.3, 0.55), (-0.3, -0.38), (-0.06, -0.16), (0.36, -0.12), (-0.3, 0.55)], 0.11, m), barra(0, -0.18, 0.2, -0.56, 0.13, m)],
    'three-react': lambda m: [punto(0, 0, 0.13, m), *[barra(cos(a) * 0.24, sin(a) * 0.24, cos(a) * 0.5, sin(a) * 0.5, 0.09, m) for a in (pi / 2, pi * 7 / 6, pi * 11 / 6)], *[punto(cos(a) * 0.52, sin(a) * 0.52, 0.15, m) for a in (pi / 2, pi * 7 / 6, pi * 11 / 6)]],
    'agentes-base': lambda m: [*trazo([(-0.55, 0.45), (0.55, 0.45), (0.55, -0.25), (0, -0.25), (-0.3, -0.55), (-0.3, -0.25), (-0.55, -0.25), (-0.55, 0.45)], 0.1, m), *[punto(x, 0.1, 0.08, m) for x in (-0.27, 0, 0.27)]],
    'agentes-codigo': lambda m: [*trazo([(-0.5, 0.4), (-0.05, 0), (-0.5, -0.4)], 0.14, m), barra(0.08, -0.42, 0.55, -0.42, 0.14, m)],
    'agentes-construir': lambda m: [*trazo([(-0.45, 0.25), (0.45, 0.25), (0.45, -0.45), (-0.45, -0.45), (-0.45, 0.25)], 0.1, m), punto(-0.18, -0.03, 0.09, m), punto(0.18, -0.03, 0.09, m), barra(-0.16, -0.26, 0.16, -0.26, 0.08, m), barra(0, 0.25, 0, 0.5, 0.08, m), punto(0, 0.54, 0.1, m)],
    'agentes-empresa': lambda m: [*[bloque(x, alto / 2 - 0.5, 0.22, alto, m) for x, alto in ((-0.38, 0.35), (0, 0.6), (0.38, 0.85))], barra(-0.58, -0.52, 0.58, -0.52, 0.08, m), *trazo([(-0.45, 0.12), (-0.05, 0.36), (0.38, 0.58)], 0.07, m)],
    'sistemas-reparto': lambda m: [punto(-0.42, 0, 0.16, m), *[barra(-0.42, 0, 0.36, z, 0.09, m) for z in (-0.42, 0, 0.42)], *[bloque(0.42, z, 0.26, 0.24, m) for z in (-0.42, 0, 0.42)]],
    'sistemas-cache': lambda m: [bloque(0, 0.42, 0.9, 0.2, m), bloque(0, 0.12, 0.9, 0.2, m), bloque(0, -0.18, 0.9, 0.2, m), barra(0, -0.34, 0, -0.6, 0.1, m), *trazo([(-0.16, -0.44), (0, -0.62), (0.16, -0.44)], 0.1, m)],
    'sistemas-claves': lambda m: [*anillo(0, 0, 0.44, 0.09, m), *[punto(cos(a) * 0.44, sin(a) * 0.44, 0.14, m) for a in (pi / 2, pi * 9 / 10, pi * 13 / 10, pi * 17 / 10, pi / 10)]],
    'sistemas-disenar': lambda m: [*trazo([(-0.12, 0.2), (-0.42, 0.2), (-0.56, 0), (-0.42, -0.2), (-0.12, -0.2)], 0.12, m), *trazo([(0.12, 0.2), (0.42, 0.2), (0.56, 0), (0.42, -0.2), (0.12, -0.2)], 0.12, m), barra(-0.25, 0, 0.25, 0, 0.12, m)],
    'sistemas-tiempo-real': lambda m: [bloque(-0.14, 0.36, 0.76, 0.26, m), bloque(0.14, 0, 0.76, 0.26, m), bloque(-0.14, -0.36, 0.76, 0.26, m)],
    'sistemas-copias': lambda m: [punto(0, 0.38, 0.2, m), punto(-0.4, -0.34, 0.2, m), punto(0.4, -0.34, 0.2, m), barra(0, 0.38, -0.4, -0.34, 0.09, m), barra(0, 0.38, 0.4, -0.34, 0.09, m), barra(-0.4, -0.34, 0.4, -0.34, 0.09, m)],
    'sistemas-particiones': lambda m: [bloque(x, z, 0.4, 0.4, m) for x, z in ((-0.27, 0.27), (0.27, 0.27), (-0.27, -0.27), (0.27, -0.27))],
    'sistemas-colas': lambda m: [*[bloque(x, 0, 0.24, 0.5, m) for x in (-0.5, -0.17, 0.16)], *trazo([(0.38, 0.2), (0.58, 0), (0.38, -0.2)], 0.12, m)],
    'sistemas-mensajes': lambda m: [*trazo([(-0.5, 0.32), (0.5, 0.32), (0.5, -0.32), (-0.5, -0.32), (-0.5, 0.32)], 0.11, m), *trazo([(-0.46, 0.28), (0, -0.06), (0.46, 0.28)], 0.11, m)],
    'sistemas-registro': lambda m: [*[barra(-0.52, z, x, z, 0.12, m) for z, x in ((0.36, 0.4), (0, 0.1), (-0.36, 0.28))], *[punto(x, z, 0.12, m) for z, x in ((0.36, 0.44), (0, 0.14), (-0.36, 0.32))]],
    'algoritmos-recorrer': lambda m: [*[bloque(x, -0.1, 0.2, 0.42, m) for x in (-0.5, -0.25, 0, 0.25, 0.5)], *trazo([(-0.42, 0.44), (0.42, 0.44)], 0.09, m), *trazo([(0.24, 0.6), (0.44, 0.44), (0.24, 0.28)], 0.1, m)],
    'algoritmos-lineales': lambda m: [*[punto(x, 0, 0.18, m) for x in (-0.46, 0, 0.46)], barra(-0.46, 0, 0.46, 0, 0.09, m), *trazo([(-0.46, 0.34), (0, 0.54), (0.46, 0.34)], 0.08, m), *trazo([(-0.46, -0.34), (0, -0.54), (0.46, -0.34)], 0.08, m)],
    'algoritmos-buscar': lambda m: [*anillo(-0.1, 0.14, 0.36, 0.12, m), barra(0.18, -0.16, 0.5, -0.5, 0.15, m)],
    'algoritmos-arboles': lambda m: [punto(0, 0.46, 0.17, m), *[punto(x, 0, 0.15, m) for x in (-0.32, 0.32)], *[punto(x, -0.46, 0.13, m) for x in (-0.52, -0.14, 0.14, 0.52)], *[barra(*l, 0.08, m) for l in ((0, 0.46, -0.32, 0), (0, 0.46, 0.32, 0), (-0.32, 0, -0.52, -0.46), (-0.32, 0, -0.14, -0.46), (0.32, 0, 0.14, -0.46), (0.32, 0, 0.52, -0.46))]],
    'algoritmos-grafos': lambda m: [*[punto(x, z, 0.16, m) for x, z in ((-0.46, 0.3), (0.1, 0.5), (0.48, 0), (0.04, -0.48), (-0.42, -0.22))], *[barra(*l, 0.08, m) for l in ((-0.46, 0.3, 0.1, 0.5), (0.1, 0.5, 0.48, 0), (0.48, 0, 0.04, -0.48), (0.04, -0.48, -0.42, -0.22), (-0.42, -0.22, -0.46, 0.3), (-0.42, -0.22, 0.1, 0.5))]],
    'algoritmos-decidir': lambda m: [barra(0, -0.58, 0, -0.1, 0.13, m), *trazo([(0, -0.1), (-0.42, 0.42)], 0.13, m), *trazo([(0, -0.1), (0.42, 0.42)], 0.13, m), punto(-0.42, 0.46, 0.17, m), punto(0.42, 0.46, 0.17, m), punto(0, -0.1, 0.15, m)],
    'escudo': lambda m: estrella(0, 0, 0.6, m),
}
COLOR = {'java': 'Java', 'algoritmos': 'Java', 'spring': 'Spring', 'mongodb': 'Datos', 'git': 'Arquitectura', 'docker': 'Arquitectura', 'react': 'Spring', 'three': 'Datos', 'sistemas': 'Arquitectura', 'agentes': 'Java', 'scraping': 'Arquitectura', 'escudo': 'Modulo'}


def colocar(partes):
    bpy.context.view_layer.update()
    for o in partes:
        o.matrix_world = DE_FRENTE @ o.matrix_world
    return partes


def dibujar(tramo):
    p = Pieza()
    color, emblema = COLOR[tramo.split('-')[0]], EMBLEMAS[tramo]
    pie = p.movil(unir('pie', [cilindro(0, 0, 0, 1.05, 0.16, 'Casco', 32), cilindro(0, 0, 0.16, 0.86, 0.1, 'Oscuro', 32), cilindro(0, 0, 0.2, 0.9, 0.03, color, 32, bisel=0)], (0, 0, 0)), visible=True)
    placa = p.movil(unir('placa', colocar([lamina(1.04, 0, 0.16, 'Oscuro'), marco(1.06, 0.95, 0.02, 0.22, 'Metal')]), (0, 0, CENTRO)), visible=True)
    marca = p.movil(unir('marca', colocar(emblema('Metal')), (0, 0, CENTRO)), visible=True)
    abajo, alto = -1.35 * 0.93, 2.65 * 0.93 / FRANJAS
    pisos = []
    for i in range(FRANJAS):
        franja = lamina(0.93, -0.16, 0.11, color, None if i == 0 else abajo + alto * i, None if i == FRANJAS - 1 else abajo + alto * (i + 1) - 0.03, 0.015)
        pisos.append(p.movil(unir(f'piso-{i + 1}', colocar([franja]), (0, 0, CENTRO)), visible=True))
    # El oro va un punto más grande que lo que tapa, para que no asomen las dos capas.
    oro = emblema('Oro')
    for o in oro:
        o.location.y -= 0.05
    corona = p.movil(unir('corona', [
        *colocar([marco(1.13, 0.93, 0.04, 0.3, 'Oro'), *oro]),
        *[esfera(sin(a) * 0.98, -cos(a) * 0.98, 0.2, 0.07, 'Luz') for a in (-1, -0.5, 0, 0.5, 1)],
    ], (0, 0, CENTRO)), visible=True)

    pistas = {pie: [(0, {'escala': NADA}), (0.25, {'escala': 1.06}), (0.35, {'escala': 1})]}
    caida = [(0, {'escala': NADA, 'giro': (0, 0, -2 * pi)}), (0.2, {'escala': NADA}), (0.9, {'escala': 1, 'giro': (0, 0, 0)})]
    pistas |= {placa: caida, marca: caida}
    for i, piso in enumerate(pisos):
        t = 0.9 + i * 0.22
        pistas[piso] = [(0, {'escala': NADA}), (t, {}), (t + 0.18, {'escala': 1.05}), (t + 0.28, {'escala': 1})]
    pistas[corona] = [(0, {'escala': NADA}), (2.1, {}), (2.35, {'escala': 1.18}), (2.55, {'escala': 0.97}), (2.7, {'escala': 1})]
    p.paso('levantar', pistas, 2.8)
    p.reposo()


def funcion(tramo):
    def escudo():
        dibujar(tramo)
    escudo.__name__ = f'escudo_{tramo}'
    return escudo


ESCUDOS = {f'formacion/{tramo}.glb': funcion(tramo) for tramo in EMBLEMAS}
