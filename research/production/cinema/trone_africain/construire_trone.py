"""Plan cinéma « Le trône » : salle du trône d'un royaume africain imaginaire, faisceau de lumière mobile, travelling avant.
Blender 5.3 (module bpy, sans écran), Cycles CPU. Tout est modélisé ici (objets, pas de personnage) ; aucune image IA.
Usage : python construire_trone.py            → enregistre trone.blend
        python construire_trone.py still F    → rend l'image F dans stills/
"""
import bpy, math, random, sys, os
from mathutils import Vector

ICI = os.path.dirname(os.path.abspath(__file__))
FPS, F0, F1 = 24, 1, 144                      # 6 s
random.seed(7)

bpy.ops.wm.read_factory_settings(use_empty=True)
s = bpy.context.scene
s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'
s.render.resolution_x, s.render.resolution_y, s.render.resolution_percentage = 1920, 1080, 100
s.render.fps = FPS; s.frame_start, s.frame_end = F0, F1
s.cycles.samples = 28; s.cycles.use_adaptive_sampling = True; s.cycles.adaptive_threshold = 0.05
s.render.use_persistent_data = True
s.cycles.use_denoising = True
s.cycles.max_bounces = 4; s.cycles.diffuse_bounces = 2; s.cycles.glossy_bounces = 2
s.cycles.transmission_bounces = 2; s.cycles.volume_bounces = 0; s.cycles.transparent_max_bounces = 4
s.cycles.sample_clamp_indirect = 3.0
s.cycles.volume_step_rate = 4.0
s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Punchy'
s.render.image_settings.file_format = 'PNG'

# ------------------------------------------------------------------ matériaux
def mat(nom, base, rough=0.7, metal=0.0, bruit=None, bump=0.0, motif=None, emission=None):
    m = bpy.data.materials.new(nom); m.use_nodes = True
    nt = m.node_tree; N = nt.nodes; L = nt.links
    p = N["Principled BSDF"]
    p.inputs["Roughness"].default_value = rough; p.inputs["Metallic"].default_value = metal
    coord = N.new("ShaderNodeTexCoord")
    col = p.inputs["Base Color"]
    if motif:                                  # motif = (texture node builder) → facteur de mélange entre 2 couleurs
        fac = motif(N, L, coord)
        mix = N.new("ShaderNodeMix"); mix.data_type = 'RGBA'
        mix.inputs[6].default_value = base; mix.inputs[7].default_value = motif.c2
        L.new(fac, mix.inputs[0]); L.new(mix.outputs[2], col)
        if getattr(motif, "metal2", None) is not None:
            mm = N.new("ShaderNodeMath"); mm.operation = 'MULTIPLY'; mm.inputs[1].default_value = motif.metal2
            L.new(fac, mm.inputs[0]); L.new(mm.outputs[0], p.inputs["Metallic"])
            rr = N.new("ShaderNodeMapRange"); rr.inputs[3].default_value = rough; rr.inputs[4].default_value = 0.3
            L.new(fac, rr.inputs[0]); L.new(rr.outputs[0], p.inputs["Roughness"])
    else:
        col.default_value = base
    if bruit:
        n = N.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = bruit; n.inputs["Detail"].default_value = 10
        L.new(coord.outputs["Object"], n.inputs["Vector"])
        if not motif:
            ramp = N.new("ShaderNodeMix"); ramp.data_type = 'RGBA'; ramp.blend_type = 'MULTIPLY'
            ramp.inputs[0].default_value = 0.45; ramp.inputs[6].default_value = base
            L.new(n.outputs["Color"], ramp.inputs[7]); L.new(ramp.outputs[2], col)
        if bump:
            b = N.new("ShaderNodeBump"); b.inputs["Strength"].default_value = bump
            L.new(n.outputs["Fac"], b.inputs["Height"]); L.new(b.outputs["Normal"], p.inputs["Normal"])
    if emission:
        p.inputs["Emission Color"].default_value = emission[0]; p.inputs["Emission Strength"].default_value = emission[1]
    return m

def motif_zigzag(c2, echelle=6.0, metal2=None, axe='Z'):
    def f(N, L, coord):
        w = N.new("ShaderNodeTexWave"); w.wave_type = 'BANDS'; w.bands_direction = axe; w.wave_profile = 'TRI'
        w.inputs["Scale"].default_value = echelle; w.inputs["Distortion"].default_value = 0
        sep = N.new("ShaderNodeSeparateXYZ"); L.new(coord.outputs["Object"], sep.inputs[0])
        # zigzag : décale les bandes selon |x| (triangle) → chevrons
        tri = N.new("ShaderNodeMath"); tri.operation = 'PINGPONG'; tri.inputs[1].default_value = 0.12
        L.new(sep.outputs[0], tri.inputs[0])
        comb = N.new("ShaderNodeCombineXYZ"); L.new(sep.outputs[0], comb.inputs[0])
        add = N.new("ShaderNodeMath"); add.operation = 'ADD'; L.new(sep.outputs[2], add.inputs[0]); L.new(tri.outputs[0], add.inputs[1])
        L.new(add.outputs[0], comb.inputs[2]); L.new(sep.outputs[1], comb.inputs[1])
        L.new(comb.outputs[0], w.inputs["Vector"])
        cr = N.new("ShaderNodeMath"); cr.operation = 'GREATER_THAN'; cr.inputs[1].default_value = 0.72
        L.new(w.outputs["Fac"], cr.inputs[0]); return cr.outputs[0]
    f.c2 = c2; f.metal2 = metal2; return f

def motif_damier(c2, echelle=8.0):
    def f(N, L, coord):
        c = N.new("ShaderNodeTexChecker"); c.inputs["Scale"].default_value = echelle
        L.new(coord.outputs["Object"], c.inputs["Vector"]); return c.outputs["Fac"]
    f.c2 = c2; f.metal2 = None; return f

BOIS = mat("bois_sombre", (0.055, 0.028, 0.014, 1), 0.55, bruit=18, bump=0.25,
           motif=motif_zigzag((0.72, 0.36, 0.14, 1), 7.0, metal2=1.0))       # bois noirci + incrustations de cuivre
BOIS_UNI = mat("bois_uni", (0.06, 0.032, 0.016, 1), 0.6, bruit=25, bump=0.3)
TERRE = mat("terre_crue", (0.36, 0.17, 0.07, 1), 0.95, bruit=3, bump=0.6)
SOL = mat("sol_terre", (0.12, 0.06, 0.03, 1), 0.85, bruit=4, bump=0.4)
TISSU = mat("tenture", (0.32, 0.04, 0.02, 1), 0.9, bruit=40, bump=0.15, motif=motif_zigzag((0.75, 0.45, 0.08, 1), 5.0))
COUSSIN = mat("coussin", (0.45, 0.06, 0.02, 1), 0.85, bruit=60, bump=0.2, motif=motif_damier((0.8, 0.5, 0.1, 1), 10))
NATTE = mat("natte", (0.25, 0.15, 0.06, 1), 0.9, bruit=30, bump=0.3, motif=motif_damier((0.12, 0.07, 0.03, 1), 30))
CAURI = mat("cauri", (0.85, 0.8, 0.7, 1), 0.25)
CUIVRE = mat("cuivre", (0.75, 0.38, 0.15, 1), 0.3, metal=1.0, bruit=30, bump=0.1)

def boite(nom, loc, dim, m, biseau=0.02):
    bpy.ops.mesh.primitive_cube_add(location=loc); o = bpy.context.object; o.name = nom
    o.scale = (dim[0] / 2, dim[1] / 2, dim[2] / 2); bpy.ops.object.transform_apply(scale=True)
    if biseau:
        b = o.modifiers.new("biseau", 'BEVEL'); b.width = biseau; b.segments = 3
    o.data.materials.append(m); return o

def cyl(nom, loc, r, h, m, v=32):
    bpy.ops.mesh.primitive_cylinder_add(vertices=v, radius=r, depth=h, location=loc); o = bpy.context.object; o.name = nom
    o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o

# ------------------------------------------------------------------ la salle
boite("sol", (0, 0, -0.05), (30, 40, 0.1), SOL, 0)
boite("mur_fond", (0, 7.5, 4), (30, 0.6, 8), TERRE, 0)
boite("mur_g", (-8, 0, 4), (0.6, 30, 8), TERRE, 0)
boite("mur_d", (8, 0, 4), (0.6, 30, 8), TERRE, 0)
boite("plafond", (0, 0, 8.2), (30, 40, 0.4), BOIS_UNI, 0)
# tentures tissées au fond et sur les côtés
for x in (-4.2, 4.2):
    boite(f"tenture_{x}", (x, 7.15, 3.6), (2.2, 0.05, 5.0), TISSU, 0.005)
for y in (-2, 3):
    for sx in (-1, 1):
        boite(f"tenture_cote_{y}_{sx}", (sx * 7.65, y, 3.4), (0.05, 1.8, 4.4), TISSU, 0.005)
# piliers sculptés (anneaux)
for x in (-4.8, 4.8):
    for y in (-6, -1, 4):
        p = cyl(f"pilier_{x}_{y}", (x, y, 4), 0.32, 8, BOIS)
        for k in range(6):
            cyl(f"anneau_{x}_{y}_{k}", (x, y, 0.6 + k * 1.3), 0.37, 0.12, CUIVRE)

# ------------------------------------------------------------------ l'estrade et la natte
boite("estrade_1", (0, 3.0, 0.15), (4.6, 3.6, 0.3), BOIS_UNI)
boite("estrade_2", (0, 3.3, 0.45), (3.4, 2.6, 0.3), BOIS_UNI)
boite("natte", (0, 1.2, 0.015), (2.2, 4.0, 0.03), NATTE, 0.005)

# ------------------------------------------------------------------ le trône (origine au centre de l'assise)
TX, TY, TZ = 0, 3.4, 0.6
boite("assise", (TX, TY, TZ + 0.55), (1.3, 1.0, 0.16), BOIS)
for sx in (-1, 1):
    for sy in (-1, 1):
        cyl(f"pied_{sx}_{sy}", (TX + sx * 0.55, TY + sy * 0.4, TZ + 0.24), 0.07, 0.48, BOIS_UNI)
boite("coussin", (TX, TY - 0.02, TZ + 0.68), (1.15, 0.86, 0.12), COUSSIN, 0.05)
# dossier haut, légèrement incliné, avec cimier en arc
dos = boite("dossier", (TX, TY + 0.47, TZ + 1.55), (1.3, 0.12, 1.85), BOIS, 0.03)
dos.rotation_euler.x = math.radians(-6)
bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=0.65, depth=0.12, location=(TX, TY + 0.57, TZ + 2.45), rotation=(math.radians(90 - 6), 0, 0))
arc = bpy.context.object; arc.name = "cimier"; arc.data.materials.append(BOIS); bpy.ops.object.shade_smooth()
# montants latéraux et fleurons de cuivre
for sx in (-1, 1):
    m = boite(f"montant_{sx}", (TX + sx * 0.7, TY + 0.47, TZ + 1.45), (0.14, 0.18, 2.0), BOIS_UNI)
    m.rotation_euler.x = math.radians(-6)
    bpy.ops.mesh.primitive_cone_add(vertices=24, radius1=0.12, depth=0.35, location=(TX + sx * 0.7, TY + 0.58, TZ + 2.6))
    c = bpy.context.object; c.name = f"fleuron_{sx}"; c.data.materials.append(CUIVRE); bpy.ops.object.shade_smooth()
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.11, location=(TX + sx * 0.7, TY + 0.58, TZ + 2.43))
    b = bpy.context.object; b.data.materials.append(CUIVRE); bpy.ops.object.shade_smooth()
    # accoudoirs
    boite(f"accoudoir_{sx}", (TX + sx * 0.66, TY - 0.05, TZ + 0.98), (0.16, 1.0, 0.12), BOIS)
    boite(f"appui_{sx}", (TX + sx * 0.66, TY - 0.5, TZ + 0.78), (0.12, 0.12, 0.4), BOIS_UNI)
# cauris le long du cimier et des montants
def cauri(loc, rot=0):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=8, radius=0.045, location=loc)
    o = bpy.context.object; o.scale = (0.7, 0.45, 1.0); o.rotation_euler = (math.radians(-6), 0, rot)
    o.data.materials.append(CAURI); bpy.ops.object.shade_smooth()
for k in range(15):
    a = math.pi * (0.08 + 0.84 * k / 14)
    cauri((TX + 0.58 * math.cos(a), TY + 0.5, TZ + 2.45 + 0.58 * math.sin(a) * 0.98), a)
for sx in (-1, 1):
    for k in range(9):
        cauri((TX + sx * 0.7, TY + 0.36 - k * 0.012, TZ + 0.75 + k * 0.19))
bpy.ops.object.select_all(action='DESELECT')

# ------------------------------------------------------------------ air : brume légère (le faisceau devient un cône)
bpy.ops.mesh.primitive_cube_add(location=(0, 0, 4)); h = bpy.context.object; h.name = "brume"
h.scale = (7.6, 9, 4); h.display_type = 'BOUNDS'
mh = bpy.data.materials.new("brume"); mh.use_nodes = True; nt = mh.node_tree
nt.nodes.remove(nt.nodes["Principled BSDF"])
v = nt.nodes.new("ShaderNodeVolumePrincipled"); v.inputs["Density"].default_value = 0.028
v.inputs["Color"].default_value = (1, 0.92, 0.82, 1); v.inputs["Anisotropy"].default_value = 0.45
nt.links.new(v.outputs[0], nt.nodes["Material Output"].inputs["Volume"]); h.data.materials.append(mh)

# poussière : petits grains lumineux qui flottent dans l'air autour du trône
mp = mat("poussiere", (1, 0.85, 0.6, 1), 0.5, emission=((1, 0.8, 0.5, 1), 0.8))
grains = []
for i in range(140):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=0.0045, location=(random.uniform(-1.6, 1.6), random.uniform(2.2, 4.4), random.uniform(0.8, 4.2)))
    g = bpy.context.object; g.data.materials.append(mp); g.visible_shadow = False; grains.append(g)

# ------------------------------------------------------------------ lumières
# monde : presque noir, un soupçon de bleu (les ombres ne sont pas un trou)
w = bpy.data.worlds.new("monde"); s.world = w; w.use_nodes = True
w.node_tree.nodes["Background"].inputs["Color"].default_value = (0.004, 0.005, 0.008, 1)
w.node_tree.nodes["Background"].inputs["Strength"].default_value = 1.0
# faisceau (clé) : spot chaud tombant d'une ouverture du toit, qui balaie lentement de gauche à droite
bpy.ops.object.light_add(type='SPOT', location=(0.6, -0.6, 7.6)); cle = bpy.context.object; cle.name = "faisceau"
cle.data.spot_size = math.radians(20); cle.data.spot_blend = 0.3; cle.data.color = (1.0, 0.72, 0.4)
cle.data.shadow_soft_size = 0.15
cible = bpy.data.objects.new("cible_faisceau", None); s.collection.objects.link(cible)
tc = cle.constraints.new('TRACK_TO'); tc.target = cible; tc.track_axis = 'TRACK_NEGATIVE_Z'; tc.up_axis = 'UP_Y'
for f in range(F0, F1 + 1):
    u = (f - F0) / (F1 - F0)
    e = 0.5 - 0.5 * math.cos(math.pi * u)                            # balayage doux
    cible.location = (-0.75 + 1.5 * e, TY + 0.1, TZ + 1.2 + 0.3 * math.sin(math.pi * u)); cible.keyframe_insert("location", frame=f)
    vac = 1.0 + 0.06 * math.sin(f * 0.9) + 0.04 * math.sin(f * 2.3 + 1) + 0.03 * random.uniform(-1, 1)   # frémissement de flamme
    cle.data.energy = 7000 * vac; cle.data.keyframe_insert("energy", frame=f)
# contre-jour bleuté derrière le trône (détache la silhouette)
bpy.ops.object.light_add(type='AREA', location=(0, 5.2, 2.6)); rim = bpy.context.object; rim.name = "contre_jour"
rim.data.energy = 70; rim.data.color = (0.5, 0.62, 1.0); rim.data.size = 1.6
rim.rotation_euler = (math.radians(-110), 0, 0)
# fill très faible côté caméra
bpy.ops.object.light_add(type='AREA', location=(-3, -6, 3)); fill = bpy.context.object; fill.name = "fill"
fill.data.energy = 60; fill.data.color = (1.0, 0.75, 0.5); fill.data.size = 4
fill.rotation_euler = (math.radians(70), 0, math.radians(-25))
# deux braseros au loin (lueur pratique, chaude et vivante)
for x in (-5.8, 5.8):
    bpy.ops.object.light_add(type='POINT', location=(x, 5.5, 1.4)); b = bpy.context.object; b.name = f"brasero_{x}"
    b.data.color = (1.0, 0.45, 0.15); b.data.shadow_soft_size = 0.2
    for f in range(F0, F1 + 1, 2):
        b.data.energy = 90 * (1 + 0.25 * math.sin(f * 1.7 + x) + 0.15 * random.uniform(-1, 1)); b.data.keyframe_insert("energy", frame=f)
    cyl(f"vasque_{x}", (x, 5.5, 0.6), 0.35, 1.2, CUIVRE)

# ------------------------------------------------------------------ caméra : travelling avant + orbite de 15°
pivot = bpy.data.objects.new("pivot", None); pivot.location = (TX, TY, TZ + 1.2); s.collection.objects.link(pivot)
bpy.ops.object.camera_add(); cam = bpy.context.object; cam.name = "camera"; s.camera = cam
cam.parent = pivot; cam.data.lens = 35; cam.data.sensor_width = 36
cam.data.dof.use_dof = True; cam.data.dof.aperture_fstop = 2.8
foc = bpy.data.objects.new("mise_au_point", None); foc.location = (TX, TY + 0.4, TZ + 1.7); s.collection.objects.link(foc)
cam.data.dof.focus_object = foc
vise = cam.constraints.new('TRACK_TO'); vise.target = foc; vise.track_axis = 'TRACK_NEGATIVE_Z'; vise.up_axis = 'UP_Y'
def ease(u): return u * u * (3 - 2 * u)
for f in range(F0, F1 + 1, 4):
    u = ease((f - F0) / (F1 - F0))
    pivot.rotation_euler = (0, 0, math.radians(-8 + 16 * u)); pivot.keyframe_insert("rotation_euler", frame=f)
    d = 12.5 - 7.6 * u
    cam.location = (0, -d, 0.35 + 0.5 * (1 - u)); cam.keyframe_insert("location", frame=f)
    cam.data.lens = 35 + 8 * u; cam.data.keyframe_insert("lens", frame=f)
    foc.location = (TX, TY + 0.2, TZ + 1.3 + 0.4 * u); foc.keyframe_insert("location", frame=f)
# la poussière dérive lentement vers le haut
for g in grains:
    p0 = g.location.copy(); ph = random.uniform(0, 6.28)
    for f in (F0, F1):
        u = (f - F0) / (F1 - F0)
        g.location = p0 + Vector((0.15 * math.sin(ph + 2 * u), 0.05, 0.35 * u)); g.keyframe_insert("location", frame=f)

bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ICI, "trone.blend"))
if len(sys.argv) > 2 and sys.argv[1] == "still":
    for fr in sys.argv[2:]:
        s.frame_set(int(fr)); s.render.filepath = os.path.join(ICI, "stills", f"still_{int(fr):03d}.png")
        bpy.ops.render.render(write_still=True)
