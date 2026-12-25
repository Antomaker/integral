"""Ayudas para dibujar la ciudad: materiales, formas y pasos animados. 1 unidad = 1 metro, frente a -Y, origen en el suelo."""
from math import cos, pi, sin

import bpy

FPS = 24
NADA = 0.001  # Escala de lo que no se ve: con 0 exacto las normales no se pueden calcular.

# Ciudad de noche: cristal y casco blanco, con el oro como luz. Sin cian ni magenta.
COLORES = {
    'Casco': ('E4E9EC', 0), 'Plaza': ('3B4658', 0), 'Oscuro': ('1F2733', 0), 'Metal': ('8796A6', 0), 'Fachada': ('2C3B52', 0),
    'Oro': ('E0AC48', 0.45), 'Modulo': ('AEBBC6', 0), 'Papel': ('FBFCFA', 0), 'Solar': ('4E5868', 0), 'Planta': ('5E9A55', 0),
    'Java': ('D2703F', 0.12), 'Datos': ('2F9C86', 0.12), 'Spring': ('7FA63F', 0.12), 'Arquitectura': ('5688BE', 0.12),
    'Luz': ('FFC25E', 0.95), 'Verde': ('3CC493', 1.2), 'Rojo': ('E23D48', 1.2), 'Cristal': ('CFE4EE', 0),
}
PULIDOS = {'Oro': 0.35, 'Fachada': 0.25, 'Casco': 0.45, 'Modulo': 0.4}


def lineal(canal):
    c = int(canal, 16) / 255
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def material(nombre):
    if nombre in bpy.data.materials:
        return bpy.data.materials[nombre]
    color, brillo = COLORES[nombre]
    rgba = (*(lineal(color[i:i + 2]) for i in (0, 2, 4)), 1)
    m = bpy.data.materials.new(nombre)
    m.use_nodes = True
    m.diffuse_color = rgba
    bsdf = m.node_tree.nodes['Principled BSDF']
    bsdf.inputs['Base Color'].default_value = rgba
    bsdf.inputs['Roughness'].default_value = PULIDOS.get(nombre, 0.7)
    if brillo:
        bsdf.inputs['Emission Color'].default_value = rgba
        bsdf.inputs['Emission Strength'].default_value = brillo
    if nombre == 'Cristal':
        bsdf.inputs['Alpha'].default_value = 0.35
        m.surface_render_method = 'BLENDED'
    return m


def acabar(nombre, mat, bisel):
    o = bpy.context.object
    o.name = nombre
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    o.data.materials.append(material(mat))
    if bisel:
        mod = o.modifiers.new('Bisel', 'BEVEL')
        mod.width, mod.segments, mod.limit_method = bisel, 1, 'ANGLE'
        bpy.ops.object.modifier_apply(modifier='Bisel')
    return o


def caja(x, y, z, ancho, fondo, alto, mat, bisel=0.04):
    """x e y son el centro; z, la base."""
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z + alto / 2))
    bpy.context.object.scale = (ancho, fondo, alto)
    return acabar('caja', mat, bisel)


def cilindro(x, y, z, radio, alto, mat, lados=20, eje='z', bisel=0.03, punta=None):
    """Con eje x o y, (x, y, z) es el centro; con eje z, z es la base. `punta` cambia el radio de arriba."""
    centro = (x, y, z + alto / 2) if eje == 'z' else (x, y, z)
    giro = {'x': (0, pi / 2, 0), 'y': (pi / 2, 0, 0), 'z': (0, 0, 0)}[eje]
    bpy.ops.mesh.primitive_cone_add(vertices=lados, radius1=radio, radius2=radio if punta is None else punta, depth=alto, location=centro, rotation=giro)
    return acabar('cilindro', mat, bisel)


def esfera(x, y, z, radio, mat):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=radio, location=(x, y, z))
    return acabar('esfera', mat, 0)


def engranaje(x, y, z, radio, mat, dientes=10):
    partes = [cilindro(x, y, z, radio, 0.16, mat, 24, 'y'), cilindro(x, y - 0.06, z, radio * 0.4, 0.16, 'Oscuro', 16, 'y')]
    for i in range(dientes):
        a = 2 * pi * i / dientes
        d = caja(0, 0, -0.06, 0.16, 0.14, 0.12, mat, 0.02)
        d.rotation_euler.y = -a
        d.location = (x + cos(a) * radio, y, z + sin(a) * radio)
        partes.append(d)
    return partes


def activar(objetos):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objetos:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objetos[0]


def unir(nombre, objetos, origen):
    """Una sola malla por conjunto: menos objetos que dibujar en el navegador."""
    activar(objetos)
    if len(objetos) > 1:
        bpy.ops.object.join()
    o = bpy.context.object
    o.name = o.data.name = nombre
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    bpy.context.scene.cursor.location = origen
    bpy.ops.object.origin_set(type='ORIGIN_CURSOR')
    return o


def ancla(nombre, x, y, z, padre=None):
    """Punto vacío donde la web pone un rótulo. El texto vive en el contenido, no aquí."""
    o = bpy.data.objects.new(nombre, None)
    o.empty_display_size = 0.15
    bpy.context.collection.objects.link(o)
    if padre is not None:
        o.parent = padre
        x, y, z = (a - b for a, b in zip((x, y, z), padre.location))
    o.location = (x, y, z)
    return o


class Pieza:
    """Reúne lo que se mueve y lo graba por pasos. Cada paso deja escrito el estado completo: se puede saltar a cualquiera."""

    def __init__(self):
        self.moviles = {}
        self.inicio = 1
        self.pisos, self.corona, self.dron = [], None, None

    def movil(self, o, visible=False):
        self.moviles[o] = {'pos': tuple(o.location), 'giro': (0, 0, 0), 'escala': 1 if visible else NADA}
        return o

    def paso(self, nombre, pistas, duracion):
        """pistas: {objeto: [(segundo, {'pos': …, 'giro': …, 'escala': …}), …]}; lo que no se dice se conserva."""
        if nombre.startswith('paso-'):
            pistas, duracion = self._con_obra(int(nombre[5:]), pistas, duracion)
        for o, reposo in self.moviles.items():
            self._grabar(o, nombre, reposo, pistas.get(o, []), duracion)

    def _con_obra(self, numero, pistas, duracion):
        """La torre crece con lo aprendido: al acabar el paso N, el dron deja la planta N. Con la última llega la corona."""
        fin = min(duracion + 0.5, 4.9)
        t = fin - 1.1
        nueva = self.pisos[numero - 1]
        obra = {o: [(0, {'escala': NADA})] for o in (*self.pisos[numero:], self.corona)}
        obra |= {nueva: baja(nueva.location, t, 0.6), self.dron: lleva(nueva.location, t, 0.6)}
        if numero == len(self.pisos):
            obra[self.corona] = [(0, {'escala': NADA}), (fin - 0.35, {}), (fin - 0.1, {'escala': 1.1}), (fin, {'escala': 1})]
        return {**pistas, **obra}, fin

    def reposo(self):
        """Fuera de sus pasos, Blender pone cada objeto en sus valores por defecto: hace falta grabar también el estado quieto."""
        self.inicio = -1
        self.paso('reposo', {}, 1 / FPS)

    def _grabar(self, o, nombre, reposo, claves, duracion):
        o.animation_data_create()
        accion = bpy.data.actions.new(f'{o.name}-{nombre}')
        o.animation_data.action = accion
        estado = dict(reposo)
        tiempos = claves if claves and claves[0][0] == 0 else [(0, {}), *claves]
        if tiempos[-1][0] < duracion:
            tiempos = [*tiempos, (duracion, {})]
        for segundo, cambios in tiempos:
            estado.update(cambios)
            self._poner(o, estado)
            for canal in ('location', 'rotation_euler', 'scale'):
                o.keyframe_insert(canal, frame=self.inicio + segundo * FPS)
        self._poner(o, reposo)
        pista = o.animation_data.nla_tracks.new()
        pista.name = nombre
        tira = pista.strips.new(accion.name, self.inicio, accion)
        tira.extrapolation = 'NOTHING'
        o.animation_data.action = None

    @staticmethod
    def _poner(o, estado):
        o.location, o.rotation_euler, o.scale = estado['pos'], estado['giro'], (estado['escala'],) * 3


def aparece(segundo):
    return [(segundo, {'escala': NADA}), (segundo + 0.2, {'escala': 1})]


def baja(lugar, segundo, dura):
    x, y, z = lugar
    return [(0, {'escala': NADA, 'pos': (x, y, z + 1.3)}), (segundo, {}), (segundo + 0.12, {'escala': 1}), (segundo + dura, {'pos': (x, y, z)})]


def lleva(lugar, segundo, dura):
    """El dron baja encima de la planta, la suelta y se va."""
    x, y, z = lugar
    return [(segundo, {'escala': NADA, 'pos': (x, y, z + 1.9)}), (segundo + 0.12, {'escala': 1}), (segundo + dura, {'pos': (x, y, z + 0.6)}), (segundo + dura + 0.3, {'pos': (x + 1, y, z + 1.6), 'escala': NADA})]


def salto(segundo, desde, hasta, alto, dura=0.6):
    """Parábola en cinco claves."""
    claves = []
    for i in range(5):
        k = i / 4
        x, y, z = (a + (b - a) * k for a, b in zip(desde, hasta))
        claves.append((segundo + dura * k, {'pos': (x, y, z + 4 * alto * k * (1 - k))}))
    return claves


def quieto(lugar):
    """Está desde el principio del paso."""
    return [(0, {'escala': 1, 'pos': lugar})]


def viaja(segundo, desde, hasta, dura=0.8):
    """Aparece en un sitio y llega a otro."""
    return [(0, {'pos': desde}), (segundo, {}), (segundo + 0.1, {'escala': 1}), *salto(segundo + 0.1, desde, hasta, 0.7, dura)]


def alerta(segundo):
    """Parpadea al encenderse."""
    return [(0, {}), (segundo, {}), (segundo + 0.15, {'escala': 1}), (segundo + 0.35, {'escala': 0.5}), (segundo + 0.55, {'escala': 1.15}), (segundo + 0.8, {'escala': 1})]


def exportar(ruta):
    bpy.context.scene.frame_set(0)
    bpy.ops.export_scene.gltf(
        filepath=ruta, export_format='GLB', use_active_scene=True, export_apply=True, export_yup=True,
        export_animations=True, export_animation_mode='NLA_TRACKS', export_merge_animation='NLA_TRACK',
        export_optimize_animation_size=True, export_optimize_animation_keep_anim_object=True, export_texcoords=False)
