"""La intro: la ciudad en paz, el sismo, el atlas que queda en pie y el primer edificio que vuelve. Uso, desde integral/:

    blender --background --python blender/intro.py -- montar              # arma la escena y la guarda en blender/intro.blend
    blender --background --python blender/intro.py -- prueba 60 200 400   # solo esos fotogramas, pequeños
    blender --background --python blender/intro.py -- dibujar 1 144       # un tramo de fotogramas
    blender --background --python blender/intro.py -- video               # los une en contenido/ciudad/intro.mp4 y guarda el último en intro.jpg

`dibujar` guarda cada fotograma en blender/intro/ (se puede borrar después) y salta los que ya están: así se puede
repartir en tramos o seguir tras un corte. La intro parte de los .glb de contenido/: si un edificio cambia, se vuelve a
dibujar. Los textos no van en el vídeo, sino en web/src/dominio/intro.ts: si mueves una escena, mueve su texto allí.
"""
import random
import shutil
import sys
from math import cos, pi, sin, sqrt
from pathlib import Path

import bpy
from mathutils import Vector

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI))
sys.dont_write_bytecode = True
from piezas import FPS, NADA, caja, cilindro, esfera, material, unir  # noqa: E402

CONTENIDO = AQUI.parent / 'contenido'
FOTOGRAMAS = AQUI / 'intro'
ESCENA = AQUI / 'intro.blend'

# Segundos en que empieza cada escena.
SISMO, DERRUMBE, SILENCIO, ATLAS, OBRA, FIN = 5.0, 7.0, 11.0, 13.0, 18.0, 24.0

ANCHO, FONDO_PARCELA = 9.4, 7.4
HEROE = (-1, 0)  # El primer edificio que se restaura, junto a la plaza del atlas.
MANZANAS = {
    (-2, 0): 'datos-producto', (-1, 0): 'java-producto', (1, 0): 'spring-entidad', (2, 0): 'arquitectura-peticion',
    (-2, 1): 'arquitectura-cache', (-1, 1): 'spring-api', (0, 1): 'java-pedido', (1, 1): 'datos-pedido', (2, 1): 'java-contrato',
    (-2, 2): 'spring-pedido', (-1, 2): 'datos-replicas', (0, 2): 'arquitectura-operar', (1, 2): 'java-cuentas', (2, 2): 'datos-indices',
}
BRILLOS = {'Luz': 2.6, 'Oro': 0.5, 'Java': 0.35, 'Datos': 0.35, 'Spring': 0.35, 'Arquitectura': 0.35, 'Verde': 1.5, 'Rojo': 1.5}

azar = random.Random(7)


def cuadro(segundo):
    return 1 + segundo * FPS


def clave(o, canal, segundo, valor):
    setattr(o, canal, valor)
    o.keyframe_insert(canal, frame=cuadro(segundo))


def curvas_de(accion):
    return [c for capa in accion.layers for tira in capa.strips for bolsa in tira.channelbags for c in bolsa.fcurves]


def lineales(dueno):
    for curva in curvas_de(dueno.animation_data.action):
        for k in curva.keyframe_points:
            k.interpolation = 'LINEAR'


def vacio(nombre, x, y, z=0.0):
    o = bpy.data.objects.new(nombre, None)
    bpy.context.collection.objects.link(o)
    o.location = (x, y, z)
    return o


# ── Modelos ───────────────────────────────────────────────────────

def importar(ruta):
    antes = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(CONTENIDO / ruta))
    nuevos = [o for o in bpy.data.objects if o not in antes]
    for o in nuevos:
        for hueco in o.material_slots:
            base = hueco.material.name.split('.')[0]
            hueco.material = material(base)
    return nuevos


def colgar_de(padre, objetos):
    for o in objetos:
        if o.parent is None:
            o.parent = padre


def edificio(etapa, columna, fila):
    """El edificio terminado: laboratorio, plantas y corona. La maquinaria de las lecciones no se ve a esta distancia."""
    objetos = importar(f'etapas/{etapa}/pieza.glb')
    base = vacio(f'manzana-{etapa}', columna * ANCHO, fila * FONDO_PARCELA)
    colgar_de(base, objetos)
    partes = {}
    for o in objetos:
        nombre = o.name.split('.')[0]
        o.animation_data_clear()
        o.rotation_mode = 'XYZ'
        if nombre in ('plaza', 'bajo', 'corona') or nombre.startswith('piso-'):
            o.rotation_euler, o.scale = (0, 0, 0), (1, 1, 1)
            partes[nombre] = o
        else:
            o.hide_render = True
    return base, partes


def suelo():
    bpy.ops.mesh.primitive_plane_add(size=400, location=(0, 40, -0.14))
    bpy.context.object.data.materials.append(material('Oscuro'))
    calle = importar('ciudad/calle.glb')[0]
    for columna in range(-4, 5):
        for fila in range(-1, 5):
            copia = calle if (columna, fila) == (-4, -1) else calle.copy()
            if copia is not calle:
                bpy.context.collection.objects.link(copia)
            copia.location = (columna * ANCHO, fila * FONDO_PARCELA, 0)


def lejania():
    """La ciudad sigue detrás: torres sencillas que pierden la luz con las demás."""
    torres = []
    for i in range(46):
        x, y = azar.uniform(-62, 62), azar.uniform(27, 60)
        alto, ancho = azar.uniform(4, 13), azar.uniform(2.6, 5)
        partes = [caja(x, y, 0, ancho, ancho, alto, 'Fachada', 0)]
        for z in range(1, int(alto)):
            if azar.random() < 0.75:
                partes.append(caja(x + azar.uniform(-0.2, 0.2) * ancho, y - ancho / 2 - 0.03, z, ancho * azar.uniform(0.25, 0.5), 0.05, 0.22, 'Luz', 0))
        torres.append(unir(f'lejos-{i}', partes, (x, y, 0)))
    return torres


# ── El sismo ──────────────────────────────────────────────────────

def temblar(base, desde, hasta, fuerza):
    x, y, _ = base.location
    clave(base, 'location', desde, (x, y, 0))
    t = desde
    while t < hasta:
        t += 1 / 12
        f = fuerza * min(1, (t - desde) / 0.6)
        clave(base, 'location', t, (x + azar.uniform(-f, f), y + azar.uniform(-f, f), 0))
    clave(base, 'location', hasta + 0.1, (x, y, 0))


def caer(o, segundo, destino, giro):
    """Caída libre desde donde está hasta los escombros, con un rebote corto."""
    x, y, z = o.location
    fx, fy, fz = destino
    dura = max(0.35, sqrt(2 * max(0.1, z - fz) / 9.8))
    clave(o, 'location', segundo, (x, y, z))
    clave(o, 'rotation_euler', segundo, (0, 0, 0))
    for k in (0.25, 0.5, 0.75, 1):
        clave(o, 'location', segundo + dura * k, (x + (fx - x) * k, y + (fy - y) * k, z + (fz - z) * k * k))
        clave(o, 'rotation_euler', segundo + dura * k, tuple(g * k for g in giro))
    clave(o, 'location', segundo + dura + 0.12, (fx, fy, fz + 0.12))
    clave(o, 'location', segundo + dura + 0.26, (fx, fy, fz))
    return segundo + dura


def derrumbar(partes, segundo):
    """Las plantas caen de abajo arriba, unas sobre otras, y el laboratorio queda vencido."""
    plantas = sorted((n for n in partes if n.startswith('piso-')), key=lambda n: int(n[5:]))
    for i, nombre in enumerate(plantas):
        lado = -1 if i % 2 else 1
        caer(partes[nombre], segundo + 0.12 * i, (lado * azar.uniform(0.3, 1.7), azar.uniform(-0.9, 1.6), 0.45 + 0.5 * i),
             (azar.uniform(-0.3, 0.3), lado * azar.uniform(0.12, 0.42), azar.uniform(-0.5, 0.5)))
    caer(partes['corona'], segundo + 0.12 * len(plantas), (azar.uniform(-3, 3), -2.2, 0.35), (1.1, 0.5, 0.4))
    bajo = partes['bajo']
    clave(bajo, 'rotation_euler', segundo, (0, 0, 0))
    clave(bajo, 'scale', segundo, (1, 1, 1))
    clave(bajo, 'rotation_euler', segundo + 0.7, (azar.uniform(-0.05, 0.08), azar.uniform(-0.06, 0.06), 0))
    clave(bajo, 'scale', segundo + 0.7, (1, 1, azar.uniform(0.45, 0.7)))


def cascotes(x, y, segundo, cuantos=16):
    for i in range(cuantos):
        lado = azar.uniform(0.18, 0.55)
        o = caja(0, 0, 0, lado, lado * azar.uniform(0.5, 1), lado * 0.6, azar.choice(['Fachada', 'Casco', 'Modulo', 'Metal']), 0)
        o.name = f'cascote-{i}'
        a, lejos, alto = azar.uniform(0, 2 * pi), azar.uniform(2, 5.2), azar.uniform(3, 6)
        origen = Vector((x + azar.uniform(-1.5, 1.5), y + 1.5, alto))
        final = Vector((x + cos(a) * lejos, y + sin(a) * lejos * 0.8, 0.05))
        clave(o, 'scale', segundo - 0.05, (NADA,) * 3)
        clave(o, 'scale', segundo, (1, 1, 1))
        for k in range(6):
            p = k / 5
            clave(o, 'location', segundo + p * 0.95, tuple(origen.lerp(final, p) + Vector((0, 0, 2.4 * p * (1 - p) * 2 - 0 * p))))
            clave(o, 'rotation_euler', segundo + p * 0.95, (p * 5 * sin(a), p * 4 * cos(a), a * p))
        lineales(o)


def material_polvo():
    """Más denso en el centro y nada en el borde; la opacidad de cada nube es la de su color."""
    m = bpy.data.materials.new('Polvo')
    m.use_nodes = True
    m.surface_render_method = 'BLENDED'
    m.use_transparency_overlap = False
    nodos, enlaces = m.node_tree.nodes, m.node_tree.links
    bsdf = nodos['Principled BSDF']
    bsdf.inputs['Base Color'].default_value = (0.5, 0.44, 0.39, 1)
    bsdf.inputs['Roughness'].default_value = 1
    borde, info = nodos.new('ShaderNodeLayerWeight'), nodos.new('ShaderNodeObjectInfo')
    borde.inputs['Blend'].default_value = 0.35
    centro, suave, total = (nodos.new('ShaderNodeMath') for _ in range(3))
    centro.operation, suave.operation, total.operation = 'SUBTRACT', 'POWER', 'MULTIPLY'
    centro.inputs[0].default_value, suave.inputs[1].default_value = 1, 2.2
    enlaces.new(borde.outputs['Facing'], centro.inputs[1])
    enlaces.new(centro.outputs[0], suave.inputs[0])
    enlaces.new(suave.outputs[0], total.inputs[0])
    enlaces.new(info.outputs['Alpha'], total.inputs[1])
    enlaces.new(total.outputs[0], bsdf.inputs['Alpha'])
    return m


def polvareda(polvo, x, y, segundo, cuantas=5):
    for i in range(cuantas):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=12, radius=1, location=(0, 0, 0))
        o = bpy.context.object
        bpy.ops.object.shade_smooth()
        o.name = f'polvo-{i}'
        o.visible_shadow = False
        o.data.materials.append(polvo)
        a = 2 * pi * i / cuantas + azar.uniform(-0.4, 0.4)
        t, grande = segundo + 0.3 + azar.uniform(0, 0.35), azar.uniform(2.6, 4.2)
        clave(o, 'location', t, (x, y, 0.8))
        clave(o, 'location', t + 4.6, (x + cos(a) * 3.4, y + sin(a) * 2.6, azar.uniform(1.6, 3.4)))
        clave(o, 'scale', t, (NADA,) * 3)
        clave(o, 'scale', t + 0.9, (grande * 0.75, grande * 0.75, grande * 0.55))
        clave(o, 'scale', t + 4.6, (grande * 1.35, grande * 1.35, grande * 0.8))
        clave(o, 'color', t, (1, 1, 1, 0.7))
        clave(o, 'color', t + 1.2, (1, 1, 1, 0.62))
        clave(o, 'color', t + 4.6, (1, 1, 1, 0))


def grieta():
    """Una herida que cruza la calle principal y se abre hacia el fondo."""
    y, x, bordes = -10.0, 0.0, []
    while y < 26:
        bordes.append((x, y, azar.uniform(0.18, 0.6)))
        x += azar.uniform(-0.9, 0.9) - x * 0.15
        y += azar.uniform(0.7, 1.5)
    vertices = [(cx + lado * w, cy + 10, 0) for cx, cy, w in bordes for lado in (-1, 1)]
    caras = [(i, i + 1, i + 3, i + 2) for i in range(0, len(vertices) - 2, 2)]
    malla = bpy.data.meshes.new('grieta')
    malla.from_pydata(vertices, [], caras)
    o = bpy.data.objects.new('grieta', malla)
    bpy.context.collection.objects.link(o)
    o.location = (ANCHO / 2, -10, 0.03)
    negro = bpy.data.materials.new('Grieta')
    negro.use_nodes = True
    negro.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0.004, 0.004, 0.006, 1)
    malla.materials.append(negro)
    clave(o, 'scale', SISMO + 0.6, (1, NADA, 1))
    clave(o, 'scale', SISMO + 2.4, (1, 1, 1))


# ── Luces de la ciudad ────────────────────────────────────────────

def brillo_de(m):
    return m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength']


def grabar_brillo(m, claves):
    entrada = brillo_de(m)
    for segundo, parte in claves:
        entrada.default_value = parte
        entrada.keyframe_insert('default_value', frame=cuadro(segundo))
    for curva in curvas_de(m.node_tree.animation_data.action):
        for k in curva.keyframe_points:
            k.interpolation = 'LINEAR'


def oscurecer(m, claves):
    """Una ventana sin luz es cristal negro: sin esto, su color seguiría pareciendo encendido."""
    entrada = m.node_tree.nodes['Principled BSDF'].inputs['Base Color']
    r, g, b, _ = entrada.default_value
    for segundo, parte in claves:
        k = max(0.03, min(1, parte))
        entrada.default_value = (r * k, g * k, b * k, 1)
        entrada.keyframe_insert('default_value', frame=cuadro(segundo))


def apagon():
    """Dos bajones de tensión, lejos de los tres destellos por segundo que pueden dañar, y la ciudad se apaga."""
    propias = {}
    for nombre, fuerza in BRILLOS.items():
        m = material(nombre)
        color = m.node_tree.nodes['Principled BSDF']
        color.inputs['Emission Color'].default_value = color.inputs['Base Color'].default_value
        caida = [(0, 1), (SISMO + 0.5, 1), (SISMO + 0.8, 0.35), (SISMO + 1.2, 1), (DERRUMBE - 0.2, 1), (DERRUMBE + 0.2, 0.3), (DERRUMBE + 0.7, 0.75), (DERRUMBE + 2.4, 0.0)]
        nueva = m.copy()
        nueva.name = f'{nombre}-heroe'
        propias[nombre] = nueva
        grabar_brillo(m, [(t, fuerza * k) for t, k in caida])
        vuelta = [*caida, (OBRA + 0.6, 0.0), (OBRA + 3.6, 1.2)]
        grabar_brillo(nueva, [(t, fuerza * k) for t, k in vuelta])
        if nombre == 'Luz':
            oscurecer(m, caida)
            oscurecer(nueva, vuelta)
    return propias


def luz_propia(partes, propias):
    for o in partes.values():
        o.data = o.data.copy()
        for i, m in enumerate(o.data.materials):
            if m.name in propias:
                o.data.materials[i] = propias[m.name]


# ── La vida, antes ────────────────────────────────────────────────

def coche(y, x0, x1, desde, hasta, color):
    lado = 1 if x1 > x0 else -1
    o = unir('coche', [
        caja(0, 0, 0.1, 1.1, 0.5, 0.24, color, 0.08), caja(-0.05 * lado, 0, 0.32, 0.6, 0.42, 0.2, 'Oscuro', 0.06),
        caja(0.56 * lado, 0, 0.18, 0.04, 0.4, 0.08, 'Luz', 0), caja(-0.56 * lado, 0, 0.18, 0.04, 0.4, 0.06, 'Rojo', 0),
    ], (0, 0, 0))
    clave(o, 'location', desde, (x0, y, 0))
    clave(o, 'location', hasta, (x1, y, 0))
    lineales(o)
    if hasta > SISMO:  # el sismo lo deja donde lo pilla
        parado = x0 + (x1 - x0) * (SISMO + 0.7 - desde) / (hasta - desde)
        o.animation_data_clear()
        clave(o, 'location', desde, (x0, y, 0))
        clave(o, 'location', SISMO + 0.7, (parado, y, 0))
        clave(o, 'rotation_euler', SISMO + 0.4, (0, 0, 0))
        clave(o, 'rotation_euler', SISMO + 0.9, (0, 0, azar.uniform(-0.5, 0.5)))
        lineales(o)


def dron():
    brazos = [p for dx in (-0.36, 0.36) for dy in (-0.28, 0.28) for p in (
        caja(dx / 2, dy / 2, 0.1, 0.36, 0.06, 0.05, 'Metal', 0), cilindro(dx, dy, 0.14, 0.2, 0.03, 'Papel', 12, bisel=0))]
    return unir('dron', [caja(0, 0, 0, 0.42, 0.34, 0.2, 'Casco', 0.05), caja(0, -0.18, 0.07, 0.24, 0.03, 0.07, 'Luz', 0), *brazos], (0, 0, 0))


def trafico():
    calle_delante, calle_media = -FONDO_PARCELA / 2, FONDO_PARCELA / 2
    coche(calle_delante - 0.5, -26, 22, -1, 6.5, 'Oro')
    coche(calle_delante + 0.45, 24, -20, -0.5, 6, 'Casco')
    coche(calle_delante - 0.5, -38, 14, 0, 8, 'Datos')
    coche(calle_media, 20, -24, 0, 7, 'Java')
    for i in range(4):
        o = dron()
        o.scale = (1.5,) * 3
        x, y, z = (-15, -3, 8, 17)[i], (1, 5, -1, 6)[i], (8.5, 10, 7.6, 9.4)[i]
        for k in range(6):
            clave(o, 'location', k * 1.2, (x + k * (1.1 if i % 2 else -1.1), y, z + 0.35 * (k % 2)))
        clave(o, 'location', DERRUMBE + 0.6, (x + 5, y + 5, 26))
        clave(o, 'hide_render', DERRUMBE + 0.6, True)
        clave(o, 'hide_render', 0, False)


# ── El atlas ──────────────────────────────────────────────────────

def hexagono(x, y, z, radio, alto, mat):
    return cilindro(x, y, z, radio, alto, mat, 6, bisel=0)


def holograma():
    """Luz sin sombra: el plano de una arquitectura, con lo que el atlas enseña a unir."""
    m = bpy.data.materials.new('Plano')
    m.use_nodes = True
    m.surface_render_method = 'BLENDED'
    bsdf = m.node_tree.nodes['Principled BSDF']
    bsdf.inputs['Base Color'].default_value = (1, 0.62, 0.2, 1)
    bsdf.inputs['Emission Color'].default_value = (1, 0.6, 0.2, 1)
    bsdf.inputs['Emission Strength'].default_value = 1.3
    bsdf.inputs['Alpha'].default_value = 0.85
    return m


def alambre(o, m, grosor=0.05):
    mod = o.modifiers.new('Alambre', 'WIREFRAME')
    mod.thickness = grosor
    o.data.materials.clear()
    o.data.materials.append(m)
    o.visible_shadow = False
    return o


def barra(a, b, m):
    a, b = Vector(a), Vector(b)
    bpy.ops.mesh.primitive_cylinder_add(vertices=6, radius=0.03, depth=(b - a).length, location=(a + b) / 2)
    o = bpy.context.object
    o.rotation_euler = (b - a).to_track_quat('Z', 'Y').to_euler()
    o.data.materials.append(m)
    o.visible_shadow = False
    return o


def atlas():
    """En la plaza, una mesa de seis lados como las del atlas. De ella sale el plano: quien pide, la entrada, los servicios, la caché y los datos."""
    unir('mesa-atlas', [
        hexagono(0, 0, 0, 3.4, 0.16, 'Plaza'), hexagono(0, 0, 0.16, 2.7, 0.1, 'Oscuro'), hexagono(0, 0, 0.26, 1.9, 0.5, 'Casco'), hexagono(0, 0, 0.76, 2.1, 0.1, 'Oro'),
    ], (0, 0, 0))
    m = holograma()
    raiz = vacio('plano', 0, 0, 1.0)
    raiz.scale = (1.25,) * 3
    puestos = {'pide': (-2.3, 0, 0.5), 'entrada': (-1.0, 0, 0.9), 'servicio-1': (0.4, -0.75, 1.5), 'servicio-2': (0.4, 0.75, 1.5), 'cache': (1.5, -0.8, 0.8), 'datos': (2.0, 0.6, 0.6)}
    piezas = []
    for i, (nombre, (x, y, z)) in enumerate(puestos.items()):
        if nombre == 'datos':
            o = cilindro(x, y, z, 0.42, 0.8, 'Oro', 14, bisel=0)
        elif nombre == 'entrada':
            o = hexagono(x, y, z, 0.48, 0.5, 'Oro')
        else:
            o = caja(x, y, z, 0.7, 0.6, 0.55, 'Oro', 0)
        o.name = f'plano-{nombre}'
        piezas.append((alambre(o, m), i * 0.28))
    uniones = [('pide', 'entrada'), ('entrada', 'servicio-1'), ('entrada', 'servicio-2'), ('servicio-1', 'cache'), ('servicio-2', 'datos'), ('servicio-1', 'datos')]
    medio = lambda n: (puestos[n][0], puestos[n][1], puestos[n][2] + 0.28)  # noqa: E731
    piezas += [(barra(medio(a), medio(b), m), 0.6 + i * 0.25) for i, (a, b) in enumerate(uniones)]
    for lado in (1.6, 2.6):
        piezas.append((alambre(hexagono(0, 0, 0.02, lado, 0.02, 'Oro'), m, 0.03), 0))
    for o, retraso in piezas:
        o.parent = raiz
        t = ATLAS + 0.7 + retraso
        clave(o, 'scale', t, (NADA,) * 3)
        clave(o, 'scale', t + 0.35, (1.12,) * 3)
        clave(o, 'scale', t + 0.5, (1, 1, 1))
    clave(raiz, 'rotation_euler', ATLAS, (0, 0, -0.35))
    clave(raiz, 'rotation_euler', FIN, (0, 0, 0.55))
    luz = bpy.data.lights.new('luz-atlas', 'POINT')
    luz.color, luz.shadow_soft_size = (1, 0.66, 0.3), 0.5
    foco = bpy.data.objects.new('luz-atlas', luz)
    bpy.context.collection.objects.link(foco)
    foco.location = (0, -0.4, 2.6)
    for t, fuerza in ((0, 0), (ATLAS + 0.6, 0), (ATLAS + 2.2, 170), (FIN, 170)):
        luz.energy = fuerza
        luz.keyframe_insert('energy', frame=cuadro(t))


def constructor():
    """El mismo robot de la app: llega a la plaza, mira el plano, y golpea con el martillo cuando empieza la obra."""
    objetos = importar('ciudad/personaje.glb')
    base = vacio('constructor', 0, 0)
    colgar_de(base, objetos)
    base.scale = (1.35,) * 3
    guion = [('andar', ATLAS - 0.6), ('andar', ATLAS + 1.4), ('construir', OBRA + 0.8), ('celebrar', OBRA + 3.5)]
    for o in objetos:
        if not o.animation_data:
            continue
        datos = o.animation_data
        acciones = {pista.name.split('.')[0]: pista.strips[0] for pista in datos.nla_tracks if pista.strips}
        guardadas = {n: (t.action, t.action_slot, t.action_frame_end - t.action_frame_start) for n, t in acciones.items()}
        for pista in list(datos.nla_tracks):
            datos.nla_tracks.remove(pista)
        datos.action = None
        pista = datos.nla_tracks.new()
        for i, (gesto, segundo) in enumerate(guion):
            if gesto not in guardadas:
                continue
            accion, ranura, _ = guardadas[gesto]
            tira = pista.strips.new(f'{gesto}-{i}', int(cuadro(segundo)), accion)
            tira.action_slot = ranura
            tira.extrapolation = 'HOLD' if i == 0 else 'HOLD_FORWARD'
    camino = [(ATLAS - 0.6, (-5.4, -6.4)), (ATLAS + 1.4, (-3.6, -4.6)), (ATLAS + 3.4, (-1.9, -2.7))]
    for t, (x, y) in camino:
        clave(base, 'location', t, (x, y, 0.02))
    lineales(base)
    clave(base, 'rotation_euler', ATLAS - 0.6, (0, 0, pi * 0.78))
    clave(base, 'rotation_euler', ATLAS + 3.4, (0, 0, pi * 0.82))
    clave(base, 'rotation_euler', OBRA, (0, 0, pi * 0.82))
    clave(base, 'rotation_euler', OBRA + 0.7, (0, 0, -0.35))
    for o in objetos:
        o.hide_render = True
        o.keyframe_insert('hide_render', frame=1)
        o.hide_render = False
        o.keyframe_insert('hide_render', frame=cuadro(ATLAS - 0.6))


# ── La obra ───────────────────────────────────────────────────────

def restaurar(partes, sitios, base):
    """El primer edificio vuelve: el dron recoge cada planta de los escombros y la deja en su sitio."""
    bajo = partes['bajo']
    clave(bajo, 'scale', OBRA + 0.2, tuple(bajo.scale))
    clave(bajo, 'rotation_euler', OBRA + 0.2, tuple(bajo.rotation_euler))
    clave(bajo, 'scale', OBRA + 0.9, (1, 1, 1))
    clave(bajo, 'rotation_euler', OBRA + 0.9, (0, 0, 0))
    volador = dron()
    volador.parent, volador.scale = base, (1.6,) * 3
    clave(volador, 'location', OBRA - 0.6, (9, -7, 11))
    plantas = sorted((n for n in partes if n.startswith('piso-')), key=lambda n: int(n[5:]))
    for i, nombre in enumerate([*plantas, 'corona']):
        o, (x, y, z), t = partes[nombre], sitios[nombre], OBRA + 0.6 + i * 0.62
        clave(o, 'location', t, tuple(o.location))
        clave(o, 'rotation_euler', t, tuple(o.rotation_euler))
        clave(o, 'location', t + 0.42, (x, y, z + 0.9))
        clave(o, 'rotation_euler', t + 0.42, (0, 0, 0))
        clave(o, 'location', t + 0.6, (x, y, z))
        clave(volador, 'location', t + 0.42, (x, y, z + 2.2))
        clave(volador, 'location', t + 0.6, (x, y, z + 1.5))
    clave(volador, 'location', FIN, (3.5, -2, 10.5))


# ── Cielo, luz y cámara ───────────────────────────────────────────

def cielo(escena):
    """De la noche al amanecer: dos degradados y la mezcla entre ambos."""
    mundo = bpy.data.worlds.new('cielo')
    escena.world = mundo
    mundo.use_nodes = True
    nodos, enlaces = mundo.node_tree.nodes, mundo.node_tree.links
    fondo = nodos['Background']
    donde, separar = nodos.new('ShaderNodeTexCoord'), nodos.new('ShaderNodeSeparateXYZ')
    enlaces.new(donde.outputs['Generated'], separar.inputs[0])

    def degradado(abajo, medio, arriba):
        rampa = nodos.new('ShaderNodeValToRGB')
        e = rampa.color_ramp.elements
        e[0].position, e[0].color = 0.0, (*abajo, 1)
        e[1].position, e[1].color = 0.55, (*arriba, 1)
        m = e.new(0.16)
        m.color = (*medio, 1)
        enlaces.new(separar.outputs['Z'], rampa.inputs[0])
        return rampa

    noche = degradado((0.055, 0.062, 0.11), (0.022, 0.032, 0.075), (0.006, 0.009, 0.026))
    alba = degradado((0.95, 0.45, 0.2), (0.42, 0.27, 0.32), (0.05, 0.085, 0.2))
    mezcla = nodos.new('ShaderNodeMix')
    mezcla.data_type = 'RGBA'
    enlaces.new(noche.outputs[0], mezcla.inputs[6])
    enlaces.new(alba.outputs[0], mezcla.inputs[7])
    enlaces.new(mezcla.outputs[2], fondo.inputs['Color'])
    for t, k in ((0, 0), (OBRA - 0.5, 0), (FIN - 0.8, 1)):
        mezcla.inputs[0].default_value = k
        mezcla.inputs[0].keyframe_insert('default_value', frame=cuadro(t))
    for t, k in ((0, 1.5), (SISMO, 1.5), (DERRUMBE + 2.5, 0.75), (OBRA, 0.8), (FIN - 0.8, 1.0)):
        fondo.inputs['Strength'].default_value = k
        fondo.inputs['Strength'].keyframe_insert('default_value', frame=cuadro(t))


def lampara_sol(nombre, giro, color, claves):
    luz = bpy.data.lights.new(nombre, 'SUN')
    luz.color, luz.angle = color, 0.06
    o = bpy.data.objects.new(nombre, luz)
    bpy.context.collection.objects.link(o)
    o.rotation_euler = giro
    for t, fuerza in claves:
        luz.energy = fuerza
        luz.keyframe_insert('energy', frame=cuadro(t))


def camara(escena):
    datos = bpy.data.cameras.new('camara')
    datos.clip_end = 400
    o = bpy.data.objects.new('camara', datos)
    mira = vacio('mira', 0, 0)
    bpy.context.collection.objects.link(o)
    sigue = o.constraints.new('TRACK_TO')
    sigue.target, sigue.track_axis, sigue.up_axis = mira, 'TRACK_NEGATIVE_Z', 'UP_Y'
    escena.camera = o
    # (segundo, cámara, adónde mira, focal)
    planos = [
        (0, (-15, -31, 13), (-1, 6, 3.4), 38), (SISMO, (-7, -28, 10.5), (0, 6, 3.4), 38),
        (DERRUMBE, (-5, -28, 10), (0, 6, 3.2), 36), (SILENCIO, (2, -30, 12), (0, 5, 1.8), 36),
        (ATLAS, (3.5, -20, 6.5), (0, 0.5, 1.6), 38), (ATLAS + 2.6, (2.6, -11.2, 4.2), (0, 0, 1.9), 36), (OBRA - 0.4, (1.2, -11.6, 4.4), (-0.4, 0, 2.0), 36),
        (OBRA + 1.6, (4, -22, 7.6), (-3.6, 1.5, 3.2), 36), (FIN, (6, -27, 9.6), (-2.6, 3, 4.0), 36),
    ]
    for t, donde, adonde, focal in planos:
        clave(o, 'location', t, donde)
        clave(mira, 'location', t, adonde)
        datos.lens = focal
        datos.keyframe_insert('lens', frame=cuadro(t))
    # El temblor va en un ruido aparte, para no estropear el recorrido.
    for curva in curvas_de(mira.animation_data.action):
        for desde, hasta, fuerza in ((SISMO, DERRUMBE, 0.32), (DERRUMBE - 0.2, SILENCIO - 0.6, 0.6)):
            ruido = curva.modifiers.new('NOISE')
            ruido.scale, ruido.strength, ruido.phase = 3.4, fuerza, curva.array_index * 17 + 3
            ruido.use_restricted_range = True
            ruido.frame_start, ruido.frame_end, ruido.blend_in, ruido.blend_out = cuadro(desde), cuadro(hasta), 14, 40


def montar():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    escena = bpy.context.scene
    escena.name = 'intro'
    escena.render.fps = FPS
    escena.frame_start, escena.frame_end = 1, round(FIN * FPS)
    suelo()
    torres = lejania()
    polvo = material_polvo()
    propias = apagon()
    for (columna, fila), etapa in MANZANAS.items():
        base, partes = edificio(etapa, columna, fila)
        x, y = base.location.x, base.location.y
        sitios = {n: tuple(o.location) for n, o in partes.items()}
        cae = DERRUMBE + 0.35 * (2 - fila) + 0.22 * abs(columna) + azar.uniform(0, 0.25)
        temblar(base, SISMO, cae, 0.07)
        derrumbar(partes, cae)
        polvareda(polvo, x, y, cae)
        cascotes(x, y, cae + 0.25)
        if (columna, fila) == HEROE:
            luz_propia(partes, propias)
            restaurar(partes, sitios, base)
    for torre in torres[::2]:
        t = DERRUMBE + azar.uniform(0, 1.6)
        clave(torre, 'location', t, tuple(torre.location))
        clave(torre, 'rotation_euler', t, (0, 0, 0))
        clave(torre, 'location', t + 1.5, (torre.location.x, torre.location.y, -azar.uniform(3, 8)))
        clave(torre, 'rotation_euler', t + 1.5, (azar.uniform(-0.2, 0.2), azar.uniform(-0.3, 0.3), 0))
    grieta()
    trafico()
    atlas()
    constructor()
    cielo(escena)
    lampara_sol('luna', (0.75, 0.25, 0.5), (0.62, 0.74, 1), ((0, 2.0), (SISMO, 2.0), (DERRUMBE + 2.5, 1.15), (OBRA, 1.15), (FIN - 0.8, 0.6)))
    lampara_sol('alba', (1.12, 0, -0.85), (1, 0.68, 0.42), ((0, 0), (OBRA - 0.4, 0), (FIN - 0.8, 3.4)))
    camara(escena)
    return escena


def ajustar_pintor(escena, ancho, muestras):
    escena.render.engine = 'BLENDER_EEVEE'
    escena.eevee.taa_render_samples = muestras
    escena.render.resolution_x, escena.render.resolution_y = ancho, ancho * 9 // 16
    escena.render.use_persistent_data = True
    escena.render.resolution_percentage = 100
    escena.view_settings.view_transform = 'AgX'
    escena.view_settings.look = 'AgX - Medium High Contrast'
    escena.view_settings.exposure = 0.55
    escena.render.image_settings.file_format = 'JPEG'
    escena.render.image_settings.quality = 94


def pintar(escena, cuadros, carpeta):
    carpeta.mkdir(parents=True, exist_ok=True)
    for n in cuadros:
        destino = carpeta / f'{n:04d}.jpg'
        if destino.exists():
            continue
        escena.frame_set(n)
        escena.render.filepath = str(destino)
        bpy.ops.render.render(write_still=True)


def unir_video():
    """Los fotogramas ya dibujados, a un MP4 que abre cualquier navegador."""
    bpy.ops.wm.read_factory_settings(use_empty=True)
    escena = bpy.context.scene
    archivos = sorted(FOTOGRAMAS.glob('[0-9]*.jpg'))
    total = round(FIN * FPS)
    if len(archivos) != total:
        raise SystemExit(f'Faltan fotogramas: hay {len(archivos)} de {total}')
    escena.render.fps = FPS
    escena.frame_start, escena.frame_end = 1, total
    escena.render.resolution_x, escena.render.resolution_y = 1280, 720
    escena.view_settings.view_transform = 'Standard'
    tira = escena.sequence_editor_create().strips.new_image('intro', str(archivos[0]), 1, 1)
    for a in archivos[1:]:
        tira.elements.append(a.name)
    tira.frame_final_duration = total
    ajustes = escena.render.image_settings
    ajustes.media_type = 'VIDEO'
    ajustes.file_format = 'FFMPEG'
    video = escena.render.ffmpeg
    video.format, video.codec, video.constant_rate_factor, video.ffmpeg_preset, video.audio_codec = 'MPEG4', 'H264', 'MEDIUM', 'BEST', 'NONE'
    video.gopsize = FPS
    escena.render.use_file_extension = False
    escena.render.filepath = str(CONTENIDO / 'ciudad' / 'intro.mp4')
    bpy.ops.render.render(animation=True)
    shutil.copyfile(archivos[-1], CONTENIDO / 'ciudad' / 'intro.jpg')  # la que se ve sin animación


def main():
    orden, *numeros = sys.argv[sys.argv.index('--') + 1:]
    if orden == 'video':
        unir_video()
        return
    if orden == 'montar':
        montar()
        bpy.ops.wm.save_as_mainfile(filepath=str(ESCENA))
        return
    bpy.ops.wm.open_mainfile(filepath=str(ESCENA))
    escena = bpy.context.scene
    cuadros = [int(n) for n in numeros]
    if orden == 'prueba':
        ajustar_pintor(escena, 640, 12)
        pintar(escena, cuadros, FOTOGRAMAS / 'prueba')
    elif orden == 'dibujar':
        ajustar_pintor(escena, 1280, 14)
        pintar(escena, range(cuadros[0], cuadros[1] + 1), FOTOGRAMAS)
    else:
        raise SystemExit(f'No conozco «{orden}»: usa montar, prueba, dibujar o video')


main()
