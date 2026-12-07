"""Phase 2 Blender `bpy` Landscape, Seasonal Foliage, Snow Overlay & Collider Builder.

Builds the outdoor diorama landscaping, strictly separated multi-clustered
architectural trees and manicured velvety shrubs with blended spherical+organic
custom vertex normals and vertex-color tonal depth, crisp mineral obsidian-slate
gravel & multi-tone dark basalt flagstones, sculpted winter snow caps, and
watertight low-poly GTA first-person collision geometry for the Modern Nordic
Dark-Timber & Glass Split-Level Cabin.

Coordinate system contract (from `cabin_layout.json`):
- Canonical Three.js (+Y up, +X right, +Z front) -> Blender (+Z up, +X right, -Y front):
  `(x, y, z)_three -> (x, -z, y)_blender`
- glTF export uses `export_yup=True`, mapping back identically to Three.js.

Public interface:
    def build_landscape(layout: dict, groups: dict, assets_dir: str) -> dict
"""

from __future__ import annotations

import math
import os
from typing import Any, Dict, List, Optional, Sequence, Tuple

import bmesh
import bpy
from mathutils import Euler, Matrix, Vector


# ---------------------------------------------------------------------------
# Coordinate & Math Utilities
# ---------------------------------------------------------------------------

def t2b(x: float, y: float, z: float) -> Tuple[float, float, float]:
    """Convert canonical Three.js (x, y, z) to Blender (x, -z, y)."""
    return (float(x), -float(z), float(y))


def t2b_vec(pt: Sequence[float]) -> Vector:
    """Convert canonical Three.js 3-tuple to Blender Vector."""
    return Vector((float(pt[0]), -float(pt[2]), float(pt[1])))


def box_t2b(
    bmin: Sequence[float],
    bmax: Sequence[float],
) -> Tuple[Tuple[float, float, float], Tuple[float, float, float]]:
    """Convert Three.js AABB (min, max) to Blender AABB (min, max)."""
    return (
        (float(bmin[0]), -float(bmax[2]), float(bmin[1])),
        (float(bmax[0]), -float(bmin[2]), float(bmax[1])),
    )


def _srgb_channel_to_linear(c: float) -> float:
    if c <= 0.04045:
        return c / 12.92
    return ((c + 0.055) / 1.055) ** 2.4


def hex_to_linear_rgba(hex_str: str, alpha: float = 1.0) -> Tuple[float, float, float, float]:
    """Convert '#rrggbb' sRGB hex string into linear RGBA for Principled BSDF."""
    s = hex_str.strip().lstrip("#")
    r = int(s[0:2], 16) / 255.0
    g = int(s[2:4], 16) / 255.0
    b = int(s[4:6], 16) / 255.0
    return (
        _srgb_channel_to_linear(r),
        _srgb_channel_to_linear(g),
        _srgb_channel_to_linear(b),
        float(alpha),
    )


def _smoothstep(edge0: float, edge1: float, x: float) -> float:
    if edge1 <= edge0:
        return 1.0 if x >= edge1 else 0.0
    t = max(0.0, min(1.0, (x - edge0) / (edge1 - edge0)))
    return t * t * (3.0 - 2.0 * t)


def _hash_float(seed: int) -> float:
    """Deterministic pseudo-random float in [0, 1) without global RNG side effects."""
    n = (seed * 1103515245 + 12345) & 0x7FFFFFFF
    n = ((n >> 16) ^ (n * 2654435761)) & 0x7FFFFFFF
    return (n % 1000003) / 1000003.0


def _organic_noise_3d(x: float, y: float, z: float, seed: float = 0.0) -> float:
    """Smooth deterministic multi-harmonic 3D displacement in [-1, 1]."""
    v1 = math.sin(x * 2.9 + seed * 1.3) * math.cos(y * 3.1 - seed * 0.9) * math.sin(z * 2.7 + 0.6)
    v2 = math.sin((x + y) * 4.7 - z * 3.5 + seed * 2.1) * 0.58
    v3 = math.cos((y - z) * 6.3 + x * 4.1 - seed * 1.7) * 0.36
    return (v1 + v2 + v3) / 1.94


def _box_distance_xz(x: float, z: float, min_x: float, max_x: float, min_z: float, max_z: float) -> float:
    """Signed outside distance in XZ plane (0.0 inside box)."""
    dx = max(min_x - x, 0.0, x - max_x)
    dz = max(min_z - z, 0.0, z - max_z)
    return math.hypot(dx, dz)


# ---------------------------------------------------------------------------
# Blender 5.3 Material & Object Helpers
# ---------------------------------------------------------------------------

def _ensure_pbr_material(
    name: str,
    color_hex: str,
    roughness: float = 0.75,
    metallic: float = 0.0,
    specular: float = 0.35,
    coat_weight: float = 0.0,
    coat_roughness: float = 0.35,
    subsurface_weight: float = 0.0,
    use_vertex_color: bool = False,
    noise_scale: float = 0.0,
    voronoi_scale: float = 0.0,
    bump_strength: float = 0.0,
    bump_distance: float = 0.012,
    roughness_var_range: Optional[Tuple[float, float]] = None,
) -> bpy.types.Material:
    """Create or configure a Blender 5.3-safe Principled BSDF material.

    Base Color is always either directly on Principled BSDF or multiplied cleanly
    with VertexColor('Col') via Mix(MULTIPLY), preserving exact glTF `baseColorFactor`
    and `images=0` (zero unwanted procedural baked images) while giving Cycles rich
    mineral pebble, honed basalt grain, and botanical leaf micro-bump relief.
    """
    mat = bpy.data.materials.get(name)
    if mat is None:
        mat = bpy.data.materials.new(name=name)
    if mat.node_tree is None:
        mat.use_nodes = True

    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    out.location = (380, 0)

    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.location = (60, 0)
    rgba = hex_to_linear_rgba(color_hex)
    bsdf.inputs["Base Color"].default_value = rgba
    bsdf.inputs["Roughness"].default_value = float(roughness)
    bsdf.inputs["Metallic"].default_value = float(metallic)

    if "Specular IOR Level" in bsdf.inputs:
        bsdf.inputs["Specular IOR Level"].default_value = float(specular)
    if coat_weight > 0.0 and "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = float(coat_weight)
        if "Coat Roughness" in bsdf.inputs:
            bsdf.inputs["Coat Roughness"].default_value = float(coat_roughness)
    if subsurface_weight > 0.0 and "Subsurface Weight" in bsdf.inputs:
        bsdf.inputs["Subsurface Weight"].default_value = float(subsurface_weight)
        if "Subsurface Scale" in bsdf.inputs:
            bsdf.inputs["Subsurface Scale"].default_value = 0.04

    if use_vertex_color:
        vcol = nt.nodes.new("ShaderNodeVertexColor")
        vcol.location = (-420, 180)
        vcol.layer_name = "Col"
        mix_col = nt.nodes.new("ShaderNodeMix")
        mix_col.location = (-180, 160)
        mix_col.data_type = "RGBA"
        mix_col.blend_type = "MULTIPLY"
        mix_col.inputs["Factor"].default_value = 1.0
        mix_col.inputs["A"].default_value = rgba
        nt.links.new(vcol.outputs["Color"], mix_col.inputs["B"])
        nt.links.new(mix_col.outputs["Result"], bsdf.inputs["Base Color"])

    need_tex = (bump_strength > 0.0 and (noise_scale > 0.0 or voronoi_scale > 0.0)) or (roughness_var_range is not None)
    if need_tex:
        tex_coord = nt.nodes.new("ShaderNodeTexCoord")
        tex_coord.location = (-860, -180)
        height_out = None
        rough_src = None

        if noise_scale > 0.0 and voronoi_scale > 0.0:
            vor = nt.nodes.new("ShaderNodeTexVoronoi")
            vor.location = (-620, -100)
            vor.feature = "F1"
            vor.inputs["Scale"].default_value = float(voronoi_scale)
            nt.links.new(tex_coord.outputs["Object"], vor.inputs["Vector"])

            noi = nt.nodes.new("ShaderNodeTexNoise")
            noi.location = (-620, -320)
            noi.inputs["Scale"].default_value = float(noise_scale)
            noi.inputs["Detail"].default_value = 7.0
            noi.inputs["Roughness"].default_value = 0.68
            nt.links.new(tex_coord.outputs["Object"], noi.inputs["Vector"])

            mix_h = nt.nodes.new("ShaderNodeMix")
            mix_h.location = (-380, -200)
            mix_h.data_type = "FLOAT"
            mix_h.inputs["Factor"].default_value = 0.42
            nt.links.new(vor.outputs["Distance"], mix_h.inputs["A"])
            nt.links.new(noi.outputs["Fac"], mix_h.inputs["B"])
            height_out = mix_h.outputs["Result"]
            rough_src = mix_h.outputs["Result"]
        elif voronoi_scale > 0.0:
            vor = nt.nodes.new("ShaderNodeTexVoronoi")
            vor.location = (-560, -180)
            vor.feature = "F1"
            vor.inputs["Scale"].default_value = float(voronoi_scale)
            nt.links.new(tex_coord.outputs["Object"], vor.inputs["Vector"])
            height_out = vor.outputs["Distance"]
            rough_src = vor.outputs["Distance"]
        elif noise_scale > 0.0:
            noi = nt.nodes.new("ShaderNodeTexNoise")
            noi.location = (-560, -180)
            noi.inputs["Scale"].default_value = float(noise_scale)
            noi.inputs["Detail"].default_value = 6.0
            noi.inputs["Roughness"].default_value = 0.65
            nt.links.new(tex_coord.outputs["Object"], noi.inputs["Vector"])
            height_out = noi.outputs["Fac"]
            rough_src = noi.outputs["Fac"]

        if bump_strength > 0.0 and height_out is not None:
            bump = nt.nodes.new("ShaderNodeBump")
            bump.location = (-160, -240)
            bump.inputs["Strength"].default_value = float(bump_strength)
            bump.inputs["Distance"].default_value = float(bump_distance)
            nt.links.new(height_out, bump.inputs["Height"])
            nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])

        if roughness_var_range is not None and rough_src is not None:
            mr = nt.nodes.new("ShaderNodeMapRange")
            mr.location = (-160, -40)
            mr.clamp = True
            mr.inputs["From Min"].default_value = 0.15
            mr.inputs["From Max"].default_value = 0.85
            mr.inputs["To Min"].default_value = float(roughness_var_range[0])
            mr.inputs["To Max"].default_value = float(roughness_var_range[1])
            nt.links.new(rough_src, mr.inputs["Value"])
            nt.links.new(mr.outputs["Result"], bsdf.inputs["Roughness"])

    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    mat.diffuse_color = rgba
    mat.roughness = float(roughness)
    mat.metallic = float(metallic)
    return mat


def _build_material_library() -> Dict[str, bpy.types.Material]:
    """Create the cohesive dark-Nordic luxury landscape material palette."""
    return {
        # Crisp dark obsidian-slate mineral gravel with Voronoi+Noise pebble relief & sparkle
        "gravel": _ensure_pbr_material(
            "Mat_Yard_Gravel", "#181b20", roughness=0.82, specular=0.40,
            voronoi_scale=145.0, noise_scale=210.0,
            bump_strength=0.58, bump_distance=0.014,
            roughness_var_range=(0.62, 0.92),
        ),
        # Velvety dark charcoal-moss pockets blended softly around boulders, roots & shrubs
        "moss": _ensure_pbr_material(
            "Mat_Yard_Moss", "#18241c", roughness=0.90, specular=0.22,
            voronoi_scale=95.0, noise_scale=62.0,
            bump_strength=0.45, bump_distance=0.011,
        ),
        # Multi-tone honed dark basalt flagstones (subtle natural stone variation per slab)
        "flagstone_a": _ensure_pbr_material(
            "Mat_Basalt_Flagstone", "#222730", roughness=0.54, specular=0.44,
            voronoi_scale=58.0, noise_scale=32.0,
            bump_strength=0.14, bump_distance=0.006,
        ),
        "flagstone_b": _ensure_pbr_material(
            "Mat_Basalt_Flagstone_Warm", "#282d36", roughness=0.58, specular=0.40,
            voronoi_scale=64.0, noise_scale=38.0,
            bump_strength=0.15, bump_distance=0.006,
        ),
        "flagstone_c": _ensure_pbr_material(
            "Mat_Basalt_Flagstone_Deep", "#1c2028", roughness=0.50, specular=0.46,
            voronoi_scale=52.0, noise_scale=28.0,
            bump_strength=0.13, bump_distance=0.006,
        ),
        "rock": _ensure_pbr_material(
            "Mat_Yard_Rock", "#21252d", roughness=0.72, specular=0.36,
            voronoi_scale=24.0, noise_scale=18.0,
            bump_strength=0.26, bump_distance=0.012,
        ),
        "rock_moss": _ensure_pbr_material(
            "Mat_Yard_Rock_Moss", "#223b23", roughness=0.88, specular=0.24,
            voronoi_scale=72.0, noise_scale=44.0,
            bump_strength=0.34, bump_distance=0.010,
        ),
        "firewood_rack": _ensure_pbr_material(
            "Mat_Firewood_Rack", "#16181d", roughness=0.36, metallic=0.82, specular=0.50,
        ),
        "firewood_inner": _ensure_pbr_material(
            "Mat_Firewood_Inner", "#a4784a", roughness=0.76, specular=0.30,
            noise_scale=40.0, bump_strength=0.14, bump_distance=0.006,
        ),
        "planter_soil": _ensure_pbr_material(
            "Mat_Planter_Soil", "#181412", roughness=0.94, specular=0.18,
            voronoi_scale=95.0, noise_scale=60.0,
            bump_strength=0.36, bump_distance=0.010,
        ),
        # Tree Trunks (Tree_Trunks)
        "bark_pine": _ensure_pbr_material(
            "Mat_Bark_Pine", "#2b2019", roughness=0.86, specular=0.22,
            voronoi_scale=28.0, noise_scale=24.0,
            bump_strength=0.30, bump_distance=0.012,
        ),
        "bark_birch": _ensure_pbr_material(
            "Mat_Bark_Birch", "#d4cec2", roughness=0.72, specular=0.30,
            noise_scale=22.0, bump_strength=0.16, bump_distance=0.008,
        ),
        "bark_birch_dark": _ensure_pbr_material(
            "Mat_Bark_Birch_Dark", "#282421", roughness=0.84, specular=0.22,
            noise_scale=28.0, bump_strength=0.22, bump_distance=0.008,
        ),
        "bark_maple": _ensure_pbr_material(
            "Mat_Bark_Maple", "#393029", roughness=0.80, specular=0.25,
            noise_scale=24.0, bump_strength=0.18, bump_distance=0.008,
        ),
        # Seasonal Foliage Crowns (exact semantic names for Three.js seasonMaterials.ts!)
        # Combines vertex-color crown tonal depth + fine miniature botanical micro-bump!
        "foliage_pine": _ensure_pbr_material(
            "Mat_Foliage_Pine", "#1d3b2b", roughness=0.78, specular=0.28,
            subsurface_weight=0.06, use_vertex_color=True,
            voronoi_scale=110.0, noise_scale=75.0,
            bump_strength=0.52, bump_distance=0.014,
        ),
        "foliage_maple": _ensure_pbr_material(
            "Mat_Foliage_Maple", "#843825", roughness=0.72, specular=0.30,
            subsurface_weight=0.12, use_vertex_color=True,
            voronoi_scale=95.0, noise_scale=64.0,
            bump_strength=0.46, bump_distance=0.012,
        ),
        "foliage_birch": _ensure_pbr_material(
            "Mat_Foliage_Birch", "#587842", roughness=0.74, specular=0.28,
            subsurface_weight=0.10, use_vertex_color=True,
            voronoi_scale=100.0, noise_scale=68.0,
            bump_strength=0.46, bump_distance=0.012,
        ),
        "foliage_shrub": _ensure_pbr_material(
            "Mat_Foliage_Shrub", "#233f2b", roughness=0.80, specular=0.28,
            subsurface_weight=0.08, use_vertex_color=True,
            voronoi_scale=115.0, noise_scale=80.0,
            bump_strength=0.52, bump_distance=0.012,
        ),
        # Winter Snow Overlay (Snow_Overlay)
        "snow": _ensure_pbr_material(
            "Mat_Snow_Cap", "#eef4fa", roughness=0.78, metallic=0.0, specular=0.40,
            coat_weight=0.12, coat_roughness=0.32,
            noise_scale=42.0, bump_strength=0.08, bump_distance=0.008,
        ),
        # Collision Mesh (Col_Walkable — hidden at runtime)
        "collider": _ensure_pbr_material(
            "Mat_Collider", "#3a7bd5", roughness=1.0, metallic=0.0, specular=0.0,
        ),
    }


def _link_and_parent(obj: bpy.types.Object, parent_empty: bpy.types.Object) -> bpy.types.Object:
    """Link object into scene collection and parent cleanly to a structural Empty."""
    col = bpy.context.scene.collection
    if obj.name not in col.objects:
        col.objects.link(obj)
    obj.parent = parent_empty
    obj.matrix_parent_inverse = Matrix.Identity(4)
    return obj


def _ensure_box_uv(mesh: bpy.types.Mesh, scale: float = 0.5) -> None:
    """Generate clean deterministic tri-planar UVMap directly on mesh loops."""
    uv_layer = mesh.uv_layers.get("UVMap")
    if uv_layer is None:
        uv_layer = mesh.uv_layers.new(name="UVMap")
    verts = mesh.vertices
    for poly in mesh.polygons:
        nx, ny, nz = abs(poly.normal.x), abs(poly.normal.y), abs(poly.normal.z)
        for li in poly.loop_indices:
            co = verts[mesh.loops[li].vertex_index].co
            if nz >= nx and nz >= ny:
                u, v = co.x * scale, co.y * scale
            elif nx >= ny:
                u, v = co.y * scale, co.z * scale
            else:
                u, v = co.x * scale, co.z * scale
            uv_layer.data[li].uv = (u, v)


def _create_mesh_object(
    name: str,
    bm: bmesh.types.BMesh,
    parent_empty: bpy.types.Object,
    materials: Sequence[bpy.types.Material],
    location: Tuple[float, float, float] = (0.0, 0.0, 0.0),
    rotation_z: float = 0.0,
    smooth: bool = True,
    add_uv: bool = True,
    uv_scale: float = 0.5,
) -> bpy.types.Object:
    """Finalize a BMesh into a scene-linked, parented Blender Mesh object."""
    bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    for mat in materials:
        mesh.materials.append(mat)

    if smooth and len(mesh.polygons) > 0:
        mesh.polygons.foreach_set("use_smooth", [True] * len(mesh.polygons))

    if add_uv and len(mesh.polygons) > 0:
        _ensure_box_uv(mesh, scale=uv_scale)

    mesh.update()

    obj = bpy.data.objects.new(name, mesh)
    obj.location = location
    obj.rotation_euler = Euler((0.0, 0.0, rotation_z), "XYZ")
    return _link_and_parent(obj, parent_empty)


def _apply_botanical_normals_and_vcol(
    mesh: bpy.types.Mesh,
    vertex_tuft_centers: Sequence[Vector],
    vertex_tints: Sequence[Tuple[float, float, float]],
    global_center: Vector,
    spherical_blend: float = 0.55,
    up_bias: float = 0.16,
) -> None:
    """Assign blended spherical + organic-surface custom normals and per-tuft vertex colors.

    Blends `~55%` spherical canopy volume normal with `~45%` deformed organic
    tuft geometric normal so light wraps naturally across canopies while catching
    crisp tactile micro-cluster facets under grazing bollard & twilight light.
    """
    if len(mesh.polygons) > 0:
        mesh.polygons.foreach_set("use_smooth", [True] * len(mesh.polygons))
    mesh.update()

    # Paint per-corner vertex color attribute 'Col' for subtle tonal crown depth
    col_attr = mesh.color_attributes.get("Col")
    if col_attr is None:
        col_attr = mesh.color_attributes.new(name="Col", type="BYTE_COLOR", domain="CORNER")
    n_tints = len(vertex_tints)
    for loop in mesh.loops:
        vi = loop.vertex_index
        tr, tg, tb = vertex_tints[vi] if vi < n_tints else (1.0, 1.0, 1.0)
        col_attr.data[loop.index].color = (
            max(0.0, min(1.0, tr)),
            max(0.0, min(1.0, tg)),
            max(0.0, min(1.0, tb)),
            1.0,
        )

    # Blend 55% spherical-transferred canopy normal + 45% actual organic surface normal
    normals: List[Tuple[float, float, float]] = []
    up_vec = Vector((0.0, 0.0, up_bias))
    n_centers = len(vertex_tuft_centers)
    for idx, v in enumerate(mesh.vertices):
        vg = v.co - global_center
        vg_n = vg.normalized() if vg.length > 1e-6 else Vector((0.0, 0.0, 1.0))

        c_local = vertex_tuft_centers[idx] if idx < n_centers else global_center
        vl = v.co - c_local
        vl_n = vl.normalized() if vl.length > 1e-6 else vg_n

        # Spherical volume normal (72% whole crown + 28% local tuft + subtle zenith lift)
        sph_n = vg_n * 0.72 + vl_n * 0.28 + up_vec
        if sph_n.length > 1e-6:
            sph_n.normalize()
        else:
            sph_n = Vector((0.0, 0.0, 1.0))

        geo_n = v.normal.normalized() if v.normal.length > 1e-6 else sph_n

        blended = sph_n * spherical_blend + geo_n * (1.0 - spherical_blend)
        if blended.length > 1e-6:
            blended.normalize()
        else:
            blended = sph_n
        normals.append((blended.x, blended.y, blended.z))

    mesh.normals_split_custom_set_from_vertices(normals)
    mesh.update()


def _add_box_to_bm(
    bm: bmesh.types.BMesh,
    min_bl: Tuple[float, float, float],
    max_bl: Tuple[float, float, float],
    mat_index: int = 0,
    bevel_width: float = 0.0,
    bevel_segments: int = 1,
) -> List[bmesh.types.BMFace]:
    """Append an axis-aligned box in Blender coords to a BMesh (optionally beveled)."""
    sx = max_bl[0] - min_bl[0]
    sy = max_bl[1] - min_bl[1]
    sz = max_bl[2] - min_bl[2]
    if sx <= 1e-5 or sy <= 1e-5 or sz <= 1e-5:
        return []
    existing_faces = set(bm.faces)
    cx = 0.5 * (min_bl[0] + max_bl[0])
    cy = 0.5 * (min_bl[1] + max_bl[1])
    cz = 0.5 * (min_bl[2] + max_bl[2])
    mat = Matrix.Translation((cx, cy, cz)) @ Matrix.Diagonal((sx, sy, sz, 1.0))
    bmesh.ops.create_cube(bm, size=1.0, matrix=mat)
    box_faces = [f for f in bm.faces if f not in existing_faces]
    if bevel_width > 0.0:
        edges = list({e for f in box_faces for e in f.edges})
        bmesh.ops.bevel(
            bm,
            geom=edges,
            offset=min(bevel_width, 0.35 * min(sx, sy, sz)),
            segments=bevel_segments,
            affect="EDGES",
            clamp_overlap=True,
        )
    new_faces = [f for f in bm.faces if f not in existing_faces]
    for f in new_faces:
        f.material_index = mat_index
    return new_faces


# ---------------------------------------------------------------------------
# CC0 GLB Template Importer & Cache
# ---------------------------------------------------------------------------

class _CC0AssetCache:
    """Imports each CC0 GLB once, normalizes its base mesh, and spawns clean instances."""

    def __init__(self, assets_dir: str) -> None:
        self.assets_dir = assets_dir
        self._cache: Dict[str, Tuple[bpy.types.Mesh, List[str], Tuple[float, float, float]]] = {}

    def _load_template(self, rel_path: str) -> Optional[Tuple[bpy.types.Mesh, List[str], Tuple[float, float, float]]]:
        if rel_path in self._cache:
            return self._cache[rel_path]

        full_path = os.path.join(self.assets_dir, rel_path)
        if not os.path.isfile(full_path):
            return None

        before_objs = set(bpy.data.objects)
        before_meshes = set(bpy.data.meshes)
        before_mats = set(bpy.data.materials)

        bpy.ops.import_scene.gltf(filepath=full_path)

        new_objs = [o for o in bpy.data.objects if o not in before_objs]
        mesh_objs = [o for o in new_objs if o.type == "MESH"]

        bm = bmesh.new()
        mat_names: List[str] = []
        mat_name_to_idx: Dict[str, int] = {}

        depsgraph = bpy.context.evaluated_depsgraph_get()
        for mobj in mesh_objs:
            eval_obj = mobj.evaluated_get(depsgraph)
            eval_mesh = eval_obj.to_mesh()
            if eval_mesh is None or len(eval_mesh.polygons) == 0:
                eval_obj.to_mesh_clear()
                continue

            slot_map: Dict[int, int] = {}
            for s_idx, slot in enumerate(mobj.material_slots):
                mname = slot.material.name if slot.material else "default"
                base_name = mname.split(".")[0]
                if base_name not in mat_name_to_idx:
                    mat_name_to_idx[base_name] = len(mat_names)
                    mat_names.append(base_name)
                slot_map[s_idx] = mat_name_to_idx[base_name]

            tmp_bm = bmesh.new()
            tmp_bm.from_mesh(eval_mesh)
            tmp_bm.transform(mobj.matrix_world)

            v_map: Dict[int, bmesh.types.BMVert] = {}
            for v in tmp_bm.verts:
                v_map[v.index] = bm.verts.new(v.co)
            bm.verts.ensure_lookup_table()
            for f in tmp_bm.faces:
                try:
                    nf = bm.faces.new([v_map[v.index] for v in f.verts])
                    nf.material_index = slot_map.get(f.material_index, 0)
                except ValueError:
                    pass
            tmp_bm.free()
            eval_obj.to_mesh_clear()

        for obj in new_objs:
            bpy.data.objects.remove(obj, do_unlink=True)
        for m in list(bpy.data.meshes):
            if m not in before_meshes and m.users == 0:
                bpy.data.meshes.remove(m)
        for mat in list(bpy.data.materials):
            if mat not in before_mats and mat.users == 0:
                bpy.data.materials.remove(mat)

        if len(bm.verts) == 0:
            bm.free()
            return None

        xs = [v.co.x for v in bm.verts]
        ys = [v.co.y for v in bm.verts]
        zs = [v.co.z for v in bm.verts]
        cx = 0.5 * (min(xs) + max(xs))
        cy = 0.5 * (min(ys) + max(ys))
        min_z = min(zs)
        dims = (max(xs) - min(xs), max(ys) - min(ys), max(zs) - min(zs))

        bmesh.ops.translate(bm, verts=list(bm.verts), vec=(-cx, -cy, -min_z))
        bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))

        template_mesh = bpy.data.meshes.new(f"_tpl_{os.path.basename(rel_path)}")
        bm.to_mesh(template_mesh)
        bm.free()
        _ensure_box_uv(template_mesh, scale=1.0)
        template_mesh.update()

        self._cache[rel_path] = (template_mesh, mat_names, dims)
        return self._cache[rel_path]

    def spawn_instance(
        self,
        rel_path: str,
        name: str,
        parent_empty: bpy.types.Object,
        target_pos_three: Tuple[float, float, float],
        target_dims_bl: Tuple[float, float, float],
        yaw_rad: float,
        mat_resolver,
        smooth: bool = True,
    ) -> Optional[bpy.types.Object]:
        tpl = self._load_template(rel_path)
        if tpl is None:
            return None
        tpl_mesh, mat_names, raw_dims = tpl

        mesh = tpl_mesh.copy()
        mesh.name = name

        sx = target_dims_bl[0] / max(raw_dims[0], 1e-4)
        sy = target_dims_bl[1] / max(raw_dims[1], 1e-4)
        sz = target_dims_bl[2] / max(raw_dims[2], 1e-4)

        bm = bmesh.new()
        bm.from_mesh(mesh)
        bmesh.ops.scale(bm, vec=(sx, sy, sz), verts=list(bm.verts))
        bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
        bm.to_mesh(mesh)
        bm.free()

        poly_mat_indices = [p.material_index for p in mesh.polygons]
        mesh.materials.clear()
        for mname in mat_names:
            mesh.materials.append(mat_resolver(mname))
        if poly_mat_indices:
            max_slot = max(0, len(mesh.materials) - 1)
            clamped = [min(idx, max_slot) for idx in poly_mat_indices]
            mesh.polygons.foreach_set("material_index", clamped)

        if smooth and len(mesh.polygons) > 0:
            mesh.polygons.foreach_set("use_smooth", [True] * len(mesh.polygons))
        _ensure_box_uv(mesh, scale=1.0)
        mesh.update()

        obj = bpy.data.objects.new(name, mesh)
        obj.location = t2b(*target_pos_three)
        obj.rotation_euler = Euler((0.0, 0.0, yaw_rad), "XYZ")
        return _link_and_parent(obj, parent_empty)

    def cleanup_templates(self) -> None:
        for tpl_mesh, _, _ in self._cache.values():
            if tpl_mesh.users == 0:
                bpy.data.meshes.remove(tpl_mesh)
        self._cache.clear()


# ---------------------------------------------------------------------------
# Section 1: Yard Ground Bed, Multi-Tone Basalt Flagstones, Boulders & Firewood
# ---------------------------------------------------------------------------

def _make_yard_height_fn(layout: dict):
    """Build a smooth deterministic yard elevation & moss-pocket function (y, moss).

    Returns (y_three, moss_factor):
    - Recessed slightly (-0.012m) strictly beneath foundation/deck/steps.
    - Clean flat dark obsidian mineral gravel (0.004m, moss=0.0) along plinth border,
      step apron, flagstones, walkways, and crisp 0.50m gravel pockets around ALL 8 bollards.
    - Gently sculpted organic mounding (0.04m - 0.14m) with tight velvety moss pockets
      strictly nested beneath trees, shrubs, and boulder clusters.
    """
    arch = layout["architecture"]
    trees = arch["trees"]
    shrubs = arch["shrubs"]
    bollards = arch["gardenBollards"]
    plinth_box = arch["plinth"]["yardGravelBox"]
    x_lim = min(abs(plinth_box["min"][0]), abs(plinth_box["max"][0])) - 0.02
    z_lim = min(abs(plinth_box["min"][2]), abs(plinth_box["max"][2])) - 0.02

    extra_berms = [
        (-6.2, 5.6, 1.15, 0.11),
        (5.8, 6.1, 1.15, 0.095),
        (6.8, 5.6, 1.00, 0.085),
        (-6.6, 1.8, 1.10, 0.10),
        (-6.4, -3.2, 1.25, 0.12),
        (0.0, -5.9, 1.65, 0.12),
        (4.4, -5.8, 1.35, 0.11),
        (6.8, -3.6, 1.20, 0.11),
        (6.8, 0.0, 1.00, 0.075),
    ]

    hard_footprints = [
        (-4.42, 4.42, -3.22, 2.22),   # foundation
        (-4.82, 5.62, 2.18, 4.82),    # deckFront
        (4.38, 5.62, -2.42, 2.22),    # deckEast
        (-3.22, 3.82, 4.78, 6.22),    # frontStoneSteps
    ]
    flat_walk_zones = [
        (-3.55, 4.25, 6.15, 7.28),    # front flagstone courtyard & step apron
        (-5.15, -4.40, -0.30, 4.90),  # west firewood / service stepping path
        (5.55, 6.20, -1.20, 5.10),    # east gravel edge beside deck
    ]

    def height_and_moss(x: float, z: float) -> Tuple[float, float]:
        min_hard_d = min(_box_distance_xz(x, z, *b) for b in hard_footprints)
        if min_hard_d <= 0.0:
            return (-0.012, 0.0)

        damp = _smoothstep(0.0, 0.45, min_hard_d)

        edge_margin = min(x_lim - abs(x), z_lim - abs(z))
        damp *= _smoothstep(0.0, 0.38, edge_margin)

        min_walk_d = min(_box_distance_xz(x, z, *b) for b in flat_walk_zones)
        damp *= 0.10 + 0.90 * _smoothstep(0.0, 0.55, min_walk_d)

        # Carve clean dark-gravel halos around EVERY garden bollard base
        bollard_moss_mask = 1.0
        for bol in bollards:
            bx, _, bz = bol["position"]
            bd = math.hypot(x - bx, z - bz)
            if bd < 0.78:
                damp *= 0.14 + 0.86 * _smoothstep(0.28, 0.78, bd)
                bollard_moss_mask *= _smoothstep(0.46, 0.72, bd)

        mound = 0.0
        moss_pocket = 0.0
        for tr in trees:
            tx, _, tz = tr["position"]
            r2 = (x - tx) ** 2 + (z - tz) ** 2
            mound = max(mound, 0.135 * math.exp(-r2 / (2.0 * 1.15 * 1.15)))
            moss_pocket = max(moss_pocket, math.exp(-r2 / (2.0 * 0.95 * 0.95)))

        for sh in shrubs:
            sx, _, sz = sh["position"]
            sig = max(0.62, sh["radius"] * 1.05)
            r2 = (x - sx) ** 2 + (z - sz) ** 2
            mound = max(mound, 0.105 * math.exp(-r2 / (2.0 * sig * sig)))
            moss_pocket = max(moss_pocket, math.exp(-r2 / (2.0 * (sig * 0.88) ** 2)))

        for bx, bz, sig, amp in extra_berms:
            r2 = (x - bx) ** 2 + (z - bz) ** 2
            mound = max(mound, amp * math.exp(-r2 / (2.0 * sig * sig)))

        ripple = 0.012 * (
            math.sin(x * 1.05 + z * 0.60) * math.cos(z * 1.10 - x * 0.45) + 0.5
        )
        raw_h = min(0.14, (mound + max(0.0, ripple) * 0.48) * damp)
        y = 0.004 + raw_h

        # Tight velvety moss pockets ONLY near tree roots / shrub cores (keep open ground crisp slate gravel!)
        moss_factor = moss_pocket * bollard_moss_mask * _smoothstep(0.032, 0.078, raw_h)
        return (y, moss_factor)

    return height_and_moss


def _build_yard_ground_mesh(
    layout: dict,
    groups: dict,
    mats: Dict[str, bpy.types.Material],
    yard_fn,
) -> bpy.types.Object:
    """Build sculpted dark obsidian-slate mineral gravel & tight velvety forest-moss bed."""
    plinth_box = layout["architecture"]["plinth"]["yardGravelBox"]
    min_x = plinth_box["min"][0] + 0.015
    max_x = plinth_box["max"][0] - 0.015
    min_z = plinth_box["min"][2] + 0.015
    max_z = plinth_box["max"][2] - 0.015

    nx, nz = 56, 52
    bm = bmesh.new()
    grid: List[List[bmesh.types.BMVert]] = []
    moss_grid: List[List[float]] = []

    for iz in range(nz + 1):
        fz = iz / nz
        z = min_z + fz * (max_z - min_z)
        row: List[bmesh.types.BMVert] = []
        mrow: List[float] = []
        for ix in range(nx + 1):
            fx = ix / nx
            x = min_x + fx * (max_x - min_x)
            y, moss = yard_fn(x, z)
            row.append(bm.verts.new(t2b(x, y, z)))
            mrow.append(moss)
        grid.append(row)
        moss_grid.append(mrow)

    for iz in range(nz):
        for ix in range(nx):
            v00 = grid[iz][ix]
            v10 = grid[iz][ix + 1]
            v11 = grid[iz + 1][ix + 1]
            v01 = grid[iz + 1][ix]
            face = bm.faces.new((v00, v01, v11, v10))
            avg_moss = 0.25 * (
                moss_grid[iz][ix]
                + moss_grid[iz][ix + 1]
                + moss_grid[iz + 1][ix + 1]
                + moss_grid[iz + 1][ix]
            )
            # Tight threshold keeps open yard & bollard halos crisp dark obsidian mineral gravel
            face.material_index = 1 if avg_moss >= 0.56 else 0

    return _create_mesh_object(
        name="Yard_Ground_Terrain",
        bm=bm,
        parent_empty=groups["Cabin_Static"],
        materials=[mats["gravel"], mats["moss"]],
        smooth=True,
        add_uv=True,
        uv_scale=0.35,
    )


def _build_basalt_flagstones(
    layout: dict,
    groups: dict,
    mats: Dict[str, bpy.types.Material],
    yard_fn,
) -> Tuple[bpy.types.Object, int]:
    """Build crisp beveled multi-tone dark-basalt flagstones leading out from the front stone stairs."""
    bm = bmesh.new()
    bollards = layout["architecture"]["gardenBollards"]

    slabs_xz: List[Tuple[float, float, float, float]] = [
        # Row 1 (Z: 6.26..6.72) — clear gravel sockets around Bollard_02 (-1.2, 6.45) & Bollard_03 (2.2, 6.45)
        (-2.95, -1.62, 6.26, 6.72),
        (-0.82, 0.34, 6.26, 6.72),
        (0.46, 1.82, 6.26, 6.72),
        (2.58, 3.82, 6.26, 6.72),
        # Row 2 (Z: 6.80..7.22) — staggered architectural ashlar layout
        (-3.20, -2.05, 6.80, 7.22),
        (-1.93, -0.58, 6.80, 7.22),
        (-0.46, 0.96, 6.80, 7.22),
        (1.08, 2.48, 6.80, 7.22),
        (2.60, 3.92, 6.80, 7.22),
        # East garden stepping path
        (4.06, 4.86, 6.28, 6.76),
        (5.04, 5.76, 5.65, 6.12),
        (5.62, 6.16, 4.78, 5.36),
        (5.68, 6.18, 3.65, 4.30),
        (5.68, 6.18, 2.25, 2.90),
        (5.68, 6.18, 0.95, 1.60),
        (5.68, 6.18, -0.35, 0.30),
        # West stepping path toward firewood stack
        (-3.82, -3.14, 5.65, 6.14),
        (-5.16, -4.52, 4.55, 5.02),
        (-5.16, -4.52, 3.62, 4.18),
        (-5.16, -4.52, 2.68, 3.24),
        (-5.14, -4.52, 1.48, 2.04),
        (-5.14, -4.52, 0.45, 1.02),
    ]

    placed = 0
    for s_idx, (min_x, max_x, min_z, max_z) in enumerate(slabs_xz):
        cx = 0.5 * (min_x + max_x)
        cz = 0.5 * (min_z + max_z)

        blocked = False
        for bol in bollards:
            bx, _, bz = bol["position"]
            if _box_distance_xz(bx, bz, min_x, max_x, min_z, max_z) < (bol["radius"] + 0.14):
                blocked = True
                break
        if blocked:
            continue

        gy, _ = yard_fn(cx, cz)
        in_apron = -2.7 <= cx <= 3.7 and 6.18 <= cz <= 7.18
        base_y = max(gy - 0.008, 0.011 if in_apron else gy - 0.010)
        # Subtle ±1.5mm natural stone thickness variation + 3 subtle dark basalt tones
        micro_h = (_hash_float(s_idx * 37 + 11) - 0.5) * 0.003
        top_y = max(base_y + 0.024, (0.032 if in_apron else gy + 0.020) + micro_h)
        mat_slot = (s_idx * 2 + (1 if s_idx >= 4 else 0)) % 3
        bmin_bl, bmax_bl = box_t2b((min_x, base_y, min_z), (max_x, top_y, max_z))
        _add_box_to_bm(bm, bmin_bl, bmax_bl, mat_index=mat_slot, bevel_width=0.009, bevel_segments=2)
        placed += 1

    obj = _create_mesh_object(
        name="Yard_Basalt_Flagstones",
        bm=bm,
        parent_empty=groups["Cabin_Static"],
        materials=[mats["flagstone_a"], mats["flagstone_b"], mats["flagstone_c"]],
        smooth=False,
        add_uv=True,
        uv_scale=0.8,
    )
    return obj, placed


def _build_boulders_and_firewood(
    layout: dict,
    groups: dict,
    mats: Dict[str, bpy.types.Material],
    cache: _CC0AssetCache,
    yard_fn,
) -> Tuple[List[bpy.types.Object], List[dict], List[bpy.types.Object]]:
    """Place re-shaded CC0 mossy boulders across the garden and stacked firewood at -X hearth wall."""
    boulder_objs: List[bpy.types.Object] = []
    snow_rock_specs: List[dict] = []

    def rock_mat_resolver(orig_name: str) -> bpy.types.Material:
        low = orig_name.lower()
        if "green" in low or "grass" in low or "moss" in low:
            return mats["rock_moss"]
        return mats["rock"]

    # Curated boulder compositions — all kept cleanly clear of bollards & hero sightline
    boulder_placements = [
        # Front-left rockery near SW steps & Bollard_01 (clear of Bollard_01 at -4.4, 5.35)
        ("quaternius/Rock_Moss_1.glb", -5.95, 5.55, (0.62, 0.56, 0.50), 28, True),
        ("kenney/rock_largeA.glb", -6.55, 5.10, (0.86, 0.72, 0.34), -40, True),
        ("kenney/rock_smallA.glb", -5.35, 6.15, (0.42, 0.38, 0.22), 15, False),
        # Front-right low slate rockery near SE deck & Bollard_04 (kept <= 0.36m tall!)
        ("quaternius/Rock_Moss_3.glb", 5.85, 5.45, (0.72, 0.64, 0.36), 55, True),
        ("kenney/rock_largeA.glb", 6.65, 5.05, (0.78, 0.66, 0.30), -22, True),
        ("kenney/rock_smallA.glb", 4.95, 6.45, (0.38, 0.34, 0.18), 110, False),
        # East garden border beside shrubs & Bollard_05/06
        ("quaternius/Rock_Moss_3.glb", 6.95, 2.35, (0.74, 0.68, 0.38), 140, True),
        ("quaternius/Rock_1.glb", 6.85, -0.55, (0.58, 0.52, 0.48), -65, True),
        ("kenney/rock_smallA.glb", 6.45, 0.35, (0.40, 0.36, 0.20), 20, False),
        # Rear Nordic forest rockery (-Z)
        ("quaternius/Rock_Moss_1.glb", -4.15, -5.65, (0.78, 0.72, 0.66), 18, True),
        ("quaternius/Rock_1.glb", -1.45, -5.25, (0.68, 0.60, 0.60), 74, True),
        ("quaternius/Rock_Moss_3.glb", 1.35, -5.35, (0.86, 0.78, 0.48), -35, True),
        ("kenney/rock_largeA.glb", 3.55, -5.60, (0.98, 0.84, 0.42), 48, True),
        ("quaternius/Rock_Moss_1.glb", 5.25, -4.15, (0.64, 0.58, 0.54), -120, True),
        # West woodland flank (-X)
        ("quaternius/Rock_Moss_3.glb", -6.15, -2.65, (0.82, 0.72, 0.46), 92, True),
        ("quaternius/Rock_1.glb", -6.75, 1.35, (0.56, 0.52, 0.46), -15, True),
        ("kenney/rock_smallA.glb", -5.85, 2.85, (0.44, 0.40, 0.22), 62, False),
    ]

    for idx, (rel_path, x, z, dims_bl, yaw_deg, want_snow) in enumerate(boulder_placements):
        gy, _ = yard_fn(x, z)
        sink_y = gy - 0.045
        obj = cache.spawn_instance(
            rel_path=rel_path,
            name=f"Yard_Boulder_{idx + 1:02d}",
            parent_empty=groups["Cabin_Static"],
            target_pos_three=(x, sink_y, z),
            target_dims_bl=dims_bl,
            yaw_rad=math.radians(yaw_deg),
            mat_resolver=rock_mat_resolver,
            smooth=True,
        )
        if obj is not None:
            boulder_objs.append(obj)
            if want_snow:
                snow_rock_specs.append({
                    "x": x,
                    "y_top": sink_y + dims_bl[2],
                    "z": z,
                    "rx": 0.46 * dims_bl[0],
                    "rz": 0.46 * dims_bl[1],
                    "h": max(0.06, 0.16 * dims_bl[2]),
                })

    # Firewood rack + neatly stacked split logs along -X exterior hearth wall
    firewood_objs: List[bpy.types.Object] = []
    rack_x0, rack_x1 = -4.78, -4.43
    rack_z0, rack_z1 = -0.22, 0.92
    rack_gy, _ = yard_fn(0.5 * (rack_x0 + rack_x1), 0.5 * (rack_z0 + rack_z1))
    rack_y0 = max(0.005, rack_gy - 0.005)
    rack_y1 = rack_y0 + 0.92
    bar = 0.028

    rack_bm = bmesh.new()
    for px in (rack_x0, rack_x1 - bar):
        for pz in (rack_z0, rack_z1 - bar):
            bmin, bmax = box_t2b((px, rack_y0, pz), (px + bar, rack_y1, pz + bar))
            _add_box_to_bm(rack_bm, bmin, bmax, mat_index=0, bevel_width=0.003)
    shelf_y = rack_y0 + 0.07
    for px in (rack_x0, rack_x1 - bar):
        bmin, bmax = box_t2b((px, shelf_y, rack_z0), (px + bar, shelf_y + bar, rack_z1))
        _add_box_to_bm(rack_bm, bmin, bmax, mat_index=0, bevel_width=0.003)
        bmin, bmax = box_t2b((px, rack_y1 - bar, rack_z0), (px + bar, rack_y1, rack_z1))
        _add_box_to_bm(rack_bm, bmin, bmax, mat_index=0, bevel_width=0.003)
    for pz in (rack_z0, 0.5 * (rack_z0 + rack_z1) - 0.5 * bar, rack_z1 - bar):
        bmin, bmax = box_t2b((rack_x0, shelf_y, pz), (rack_x1, shelf_y + bar, pz + bar))
        _add_box_to_bm(rack_bm, bmin, bmax, mat_index=0, bevel_width=0.002)
    bmin, bmax = box_t2b((rack_x0 - 0.02, rack_y1, rack_z0 - 0.02), (rack_x1 + 0.01, rack_y1 + 0.022, rack_z1 + 0.02))
    _add_box_to_bm(rack_bm, bmin, bmax, mat_index=0, bevel_width=0.004)

    rack_obj = _create_mesh_object(
        name="Yard_Firewood_Rack",
        bm=rack_bm,
        parent_empty=groups["Cabin_Static"],
        materials=[mats["firewood_rack"]],
        smooth=False,
        add_uv=True,
        uv_scale=1.5,
    )
    firewood_objs.append(rack_obj)

    def log_mat_resolver(orig_name: str) -> bpy.types.Material:
        low = orig_name.lower()
        if "inner" in low:
            return mats["firewood_inner"]
        return mats["bark_pine"]

    log_cx = 0.5 * (rack_x0 + rack_x1)
    tier_base_y = shelf_y + bar - 0.005
    tier_h = 0.34
    stack_specs = [
        (0.08, tier_base_y, 0.0),
        (0.62, tier_base_y, 3.0),
        (0.09, tier_base_y + tier_h - 0.02, 180.0),
        (0.61, tier_base_y + tier_h - 0.02, 177.0),
    ]
    for s_idx, (z_pos, y_pos, yaw_deg) in enumerate(stack_specs):
        lobj = cache.spawn_instance(
            rel_path="kenney/log_stack.glb",
            name=f"Yard_Firewood_Logs_{s_idx + 1:02d}",
            parent_empty=groups["Cabin_Static"],
            target_pos_three=(log_cx, y_pos, z_pos),
            target_dims_bl=(0.31, 0.50, tier_h),
            yaw_rad=math.radians(yaw_deg),
            mat_resolver=log_mat_resolver,
            smooth=True,
        )
        if lobj is not None:
            firewood_objs.append(lobj)

    return boulder_objs, snow_rock_specs, firewood_objs


# ---------------------------------------------------------------------------
# Section 2: Fine-Clustered Architectural Trees, Velvety Shrubs & Grass Tufts
# ---------------------------------------------------------------------------

def _add_tapered_branch_to_bm(
    bm: bmesh.types.BMesh,
    points: Sequence[Vector],
    radii: Sequence[float],
    segments: int = 7,
    mat_index: int = 0,
    cap_top: bool = True,
    band_mat_index: Optional[int] = None,
    band_rings: Sequence[int] = (),
) -> None:
    """Swept organic tapered tubular trunk/limb/twig along a 3D spine in Blender coords."""
    if len(points) < 2:
        return
    rings: List[List[bmesh.types.BMVert]] = []

    for i, (pt, rad) in enumerate(zip(points, radii)):
        if i == 0:
            tangent = (points[1] - points[0]).normalized()
        elif i == len(points) - 1:
            tangent = (points[-1] - points[-2]).normalized()
        else:
            tangent = (points[i + 1] - points[i - 1]).normalized()
        if tangent.length < 1e-6:
            tangent = Vector((0.0, 0.0, 1.0))

        ref = Vector((1.0, 0.0, 0.0)) if abs(tangent.x) < 0.85 else Vector((0.0, 1.0, 0.0))
        u_axis = tangent.cross(ref).normalized()
        v_axis = tangent.cross(u_axis).normalized()

        ring: List[bmesh.types.BMVert] = []
        for s in range(segments):
            ang = 2.0 * math.pi * s / segments
            r_mod = rad * (1.0 + 0.06 * math.sin(ang * 3.0 + i * 1.1))
            offset = (u_axis * math.cos(ang) + v_axis * math.sin(ang)) * r_mod
            ring.append(bm.verts.new(pt + offset))
        rings.append(ring)

    for i in range(len(rings) - 1):
        r0 = rings[i]
        r1 = rings[i + 1]
        use_mat = band_mat_index if (band_mat_index is not None and i in band_rings) else mat_index
        for s in range(segments):
            s_next = (s + 1) % segments
            f = bm.faces.new((r0[s], r0[s_next], r1[s_next], r1[s]))
            f.material_index = use_mat

    if cap_top and len(rings[-1]) >= 3:
        tip_v = bm.verts.new(points[-1] + (points[-1] - points[-2]).normalized() * (radii[-1] * 0.7))
        last_ring = rings[-1]
        for s in range(segments):
            s_next = (s + 1) % segments
            f = bm.faces.new((last_ring[s], last_ring[s_next], tip_v))
            f.material_index = mat_index


def _add_leaf_tuft_to_bm(
    bm: bmesh.types.BMesh,
    tuft_centers_out: List[Vector],
    tints_out: List[Tuple[float, float, float]],
    center: Vector,
    radii: Tuple[float, float, float],
    seed: float,
    tint_rgb: Tuple[float, float, float] = (1.0, 1.0, 1.0),
    subdivisions: int = 1,
    noise_amp: float = 0.28,
    droop: float = 0.0,
    flatten_bottom: float = 0.25,
    yaw_rad: float = 0.0,
    pitch_rad: float = 0.0,
) -> None:
    """Append an organically ruffled fine leaf/needle tuft (`subdiv=1` = 20 crisp tris) with tint."""
    ret = bmesh.ops.create_icosphere(bm, subdivisions=subdivisions, radius=1.0)
    verts = ret["verts"]
    cos_y, sin_y = math.cos(yaw_rad), math.sin(yaw_rad)
    cos_p, sin_p = math.cos(pitch_rad), math.sin(pitch_rad)
    rx, ry, rz = radii

    for v in verts:
        p = v.co.copy()
        n = _organic_noise_3d(p.x * 1.45, p.y * 1.45, p.z * 1.45, seed=seed)
        r_scale = 1.0 + noise_amp * n
        px = p.x * rx * r_scale
        py = p.y * ry * r_scale
        pz = p.z * rz * r_scale

        if flatten_bottom > 0.0 and pz < 0.0:
            pz *= (1.0 - flatten_bottom)

        if droop != 0.0:
            radial = math.hypot(p.x, p.y)
            pz -= droop * (radial ** 1.5)

        # Pitch around local Y (tips droop/lift along radial axis)
        if pitch_rad != 0.0:
            px_t = px * cos_p + pz * sin_p
            pz_t = -px * sin_p + pz * cos_p
            px, pz = px_t, pz_t

        # Yaw around Blender +Z
        rx_p = px * cos_y - py * sin_y
        ry_p = px * sin_y + py * cos_y
        v.co = Vector((center.x + rx_p, center.y + ry_p, center.z + pz))
        tuft_centers_out.append(center)

        # Subtle top-to-bottom vertex shade inside every tuft (rich ambient occlusion core!)
        v_shade = 0.86 + 0.16 * max(-1.0, min(1.0, p.z)) + 0.06 * n
        tints_out.append((
            tint_rgb[0] * v_shade,
            tint_rgb[1] * v_shade,
            tint_rgb[2] * v_shade,
        ))


def _add_grass_blade_to_bm(
    bm: bmesh.types.BMesh,
    tuft_centers_out: List[Vector],
    tints_out: List[Tuple[float, float, float]],
    base_pt: Vector,
    ang: float,
    height: float,
    arch_out: float,
    width: float = 0.015,
    tint_rgb: Tuple[float, float, float] = (0.92, 0.98, 0.88),
) -> None:
    """Append a slender 3-segment gracefully arching ornamental grass blade."""
    perp_x = -math.sin(ang) * width
    perp_y = math.cos(ang) * width
    ca, sa = math.cos(ang), math.sin(ang)

    p0 = base_pt
    p1 = base_pt + Vector((ca * arch_out * 0.32, sa * arch_out * 0.32, height * 0.54))
    p2 = base_pt + Vector((ca * arch_out * 0.82, sa * arch_out * 0.82, height * 0.94))
    p3 = base_pt + Vector((ca * arch_out * 1.18, sa * arch_out * 1.18, height * 0.80))

    v0l = bm.verts.new(p0 + Vector((perp_x, perp_y, 0.0)))
    v0r = bm.verts.new(p0 - Vector((perp_x, perp_y, 0.0)))
    v1l = bm.verts.new(p1 + Vector((perp_x * 0.72, perp_y * 0.72, 0.0)))
    v1r = bm.verts.new(p1 - Vector((perp_x * 0.72, perp_y * 0.72, 0.0)))
    v2l = bm.verts.new(p2 + Vector((perp_x * 0.36, perp_y * 0.36, 0.0)))
    v2r = bm.verts.new(p2 - Vector((perp_x * 0.36, perp_y * 0.36, 0.0)))
    v3 = bm.verts.new(p3)

    c_blade = base_pt + Vector((0.0, 0.0, height * 0.45))
    shades = (0.62, 0.62, 0.85, 0.85, 1.04, 1.04, 1.12)
    for sh in shades:
        tuft_centers_out.append(c_blade)
        tints_out.append((tint_rgb[0] * sh, tint_rgb[1] * sh, tint_rgb[2] * sh))

    bm.faces.new((v0l, v0r, v1r, v1l))
    bm.faces.new((v1l, v1r, v2r, v2l))
    bm.faces.new((v2l, v2r, v3))


def _build_pine_tree(
    spec: dict,
    idx: int,
    groups: dict,
    mats: Dict[str, bpy.types.Material],
    yard_fn,
) -> Tuple[bpy.types.Object, bpy.types.Object, List[dict]]:
    """Build a feathered multi-layered alpine Nordic spruce (strict Trunk / Crown separation).

    Replaces solid stacked cones with 8-9 staggered whorls of compound feathered
    needle bough sprays (~110 fine sub-tufts per pine) showing organic gaps and
    radiating wooden limbs inside.
    """
    tid = spec["id"]
    tx, _, tz = spec["position"]
    h = float(spec["height"])
    tr = float(spec["trunkRadius"])
    cr = float(spec["crownRadius"])
    gy, _ = yard_fn(tx, tz)
    base_y = gy - 0.07
    seed_base = (idx + 1) * 37.3

    # --- 1. Tapered Trunk + Radiating Bough Limbs (`Tree_Trunks`) ---
    tbm = bmesh.new()
    n_rings = 9
    spine: List[Vector] = []
    radii: List[float] = []
    lean_x = (_hash_float(idx * 19 + 3) - 0.5) * 0.14
    lean_y = (_hash_float(idx * 19 + 7) - 0.5) * 0.14
    for i in range(n_rings):
        t = i / (n_rings - 1)
        z_loc = t * (h * 0.92)
        sway = math.sin(t * math.pi * 1.15) * 0.07
        spine.append(Vector((lean_x * t + sway * 0.35, lean_y * t - sway * 0.3, z_loc)))
        flare = 1.38 if i == 0 else (1.12 if i == 1 else 1.0)
        radii.append(max(0.022, tr * flare * ((1.0 - 0.88 * t) ** 0.85)))
    _add_tapered_branch_to_bm(tbm, spine, radii, segments=8, mat_index=0)

    # Structural radiating wooden limbs across 6 lower/mid whorls
    for w_i, wf in enumerate((0.23, 0.34, 0.45, 0.56, 0.67, 0.78)):
        n_limbs = 5 if w_i < 4 else 4
        z_start = wf * h
        reach = cr * (1.0 - 0.74 * ((wf - 0.22) / 0.76)) * 0.78
        for k in range(n_limbs):
            ang = (math.tau * k / n_limbs) + w_i * 0.72 + idx * 0.5
            p0 = Vector((lean_x * wf, lean_y * wf, z_start))
            p1 = p0 + Vector((math.cos(ang) * reach * 0.55, math.sin(ang) * reach * 0.55, -0.06 * reach))
            p2 = p0 + Vector((math.cos(ang) * reach, math.sin(ang) * reach, -0.16 * reach))
            _add_tapered_branch_to_bm(
                tbm, [p0, p1, p2], [tr * 0.24, tr * 0.14, 0.014], segments=5, mat_index=0,
            )

    trunk_obj = _create_mesh_object(
        name=f"{tid}_Trunk",
        bm=tbm,
        parent_empty=groups["Tree_Trunks"],
        materials=[mats["bark_pine"]],
        location=t2b(tx, base_y, tz),
        smooth=True,
        add_uv=True,
        uv_scale=0.8,
    )

    # --- 2. Feathered Compound Needle-Bough Sprays (`Foliage_Crowns`) ---
    cbm = bmesh.new()
    tuft_centers: List[Vector] = []
    tints: List[Tuple[float, float, float]] = []
    snow_pads: List[dict] = []

    # 8 staggered whorls of lush, overlapping feathered compound bough sprays
    whorl_defs = [
        # (z_frac, bough_reach_frac, bough_count, shoot_scale)
        (0.22, 0.90, 6, 1.00),
        (0.32, 0.82, 6, 0.94),
        (0.42, 0.74, 6, 0.88),
        (0.52, 0.64, 5, 0.82),
        (0.62, 0.54, 5, 0.75),
        (0.72, 0.42, 5, 0.67),
        (0.81, 0.30, 4, 0.58),
        (0.89, 0.18, 3, 0.48),
    ]
    for w_i, (zf, reach_f, count, sc) in enumerate(whorl_defs):
        zc = zf * h
        bough_len = cr * reach_f
        for k in range(count):
            ang = (math.tau * k / count) + w_i * 0.64 + idx * 0.83
            j_ang = (_hash_float(idx * 97 + w_i * 19 + k) - 0.5) * 0.20
            ang += j_ang
            j_len = 0.88 + 0.22 * _hash_float(idx * 101 + w_i * 17 + k)
            j_z = (_hash_float(idx * 53 + w_i * 23 + k) - 0.5) * 0.14
            blen = bough_len * j_len
            ca, sa = math.cos(ang), math.sin(ang)
            tx_0, ty_0 = lean_x * zf, lean_y * zf

            z_lit = 0.84 + 0.24 * zf
            h_var = 0.92 + 0.16 * _hash_float(idx * 61 + w_i * 29 + k)

            # Sub-tuft A: Full inner bough heart hugging the trunk
            c_in = Vector((tx_0 + ca * blen * 0.30, ty_0 + sa * blen * 0.30, zc + j_z + 0.05))
            _add_leaf_tuft_to_bm(
                cbm, tuft_centers, tints,
                center=c_in,
                radii=(0.35 * sc * cr, 0.28 * sc * cr, 0.24 * sc),
                seed=seed_base + w_i * 13.1 + k * 3.1,
                tint_rgb=(0.74 * z_lit * h_var, 0.80 * z_lit * h_var, 0.76 * z_lit * h_var),
                subdivisions=1, noise_amp=0.26, droop=0.08, flatten_bottom=0.42, yaw_rad=ang, pitch_rad=0.14,
            )

            # Sub-tuft B: Mid-bough bridge cluster (connects inner & outer seamlessly!)
            c_mid = Vector((tx_0 + ca * blen * 0.60, ty_0 + sa * blen * 0.60, zc + j_z - 0.05 * blen))
            _add_leaf_tuft_to_bm(
                cbm, tuft_centers, tints,
                center=c_mid,
                radii=(0.30 * sc * cr, 0.24 * sc * cr, 0.20 * sc),
                seed=seed_base + w_i * 15.9 + k * 4.7,
                tint_rgb=(0.86 * z_lit * h_var, 0.92 * z_lit * h_var, 0.86 * z_lit * h_var),
                subdivisions=1, noise_amp=0.28, droop=0.09, flatten_bottom=0.44, yaw_rad=ang, pitch_rad=0.18,
            )

            # Sub-tufts C & D: Feathered lateral side-shoots creating lush jagged conifer fans
            if w_i <= 5:
                for side in (-1.0, 1.0):
                    s_ang = ang + side * 0.38
                    s_dist = blen * 0.66
                    c_lat = Vector((
                        tx_0 + math.cos(s_ang) * s_dist,
                        ty_0 + math.sin(s_ang) * s_dist,
                        zc + j_z - 0.08 * blen,
                    ))
                    _add_leaf_tuft_to_bm(
                        cbm, tuft_centers, tints,
                        center=c_lat,
                        radii=(0.24 * sc * cr, 0.18 * sc * cr, 0.16 * sc),
                        seed=seed_base + w_i * 17.7 + k * 5.3 + side * 2.1,
                        tint_rgb=(0.92 * z_lit * h_var, 0.98 * z_lit * h_var, 0.92 * z_lit * h_var),
                        subdivisions=1, noise_amp=0.29, droop=0.08, flatten_bottom=0.45, yaw_rad=s_ang, pitch_rad=0.20,
                    )

            # Sub-tuft E: Tapered drooping outer needle spray tip
            c_tip = Vector((tx_0 + ca * blen * 0.88, ty_0 + sa * blen * 0.88, zc + j_z - 0.14 * blen))
            _add_leaf_tuft_to_bm(
                cbm, tuft_centers, tints,
                center=c_tip,
                radii=(0.23 * sc * cr, 0.16 * sc * cr, 0.14 * sc),
                seed=seed_base + w_i * 23.3 + k * 7.9,
                tint_rgb=(1.02 * z_lit * h_var, 1.10 * z_lit * h_var, 1.00 * z_lit * h_var),
                subdivisions=1, noise_amp=0.29, droop=0.07, flatten_bottom=0.44, yaw_rad=ang, pitch_rad=0.22,
            )

            if w_i in (1, 3, 5) and k % 2 == 0:
                snow_pads.append({
                    "x": tx + c_in.x,
                    "y_top": base_y + c_in.z + 0.18 * sc,
                    "z": tz - c_in.y,
                    "rx": 0.30 * sc * cr,
                    "rz": 0.25 * sc * cr,
                    "h": 0.068,
                })

    # Lush tapered alpine spire leader (3 overlapping needle clusters)
    for a_i, (az, ar, ah) in enumerate(((0.92, 0.26, 0.22), (0.96, 0.18, 0.20), (1.00, 0.11, 0.16))):
        _add_leaf_tuft_to_bm(
            cbm, tuft_centers, tints,
            center=Vector((lean_x * az, lean_y * az, h * az)),
            radii=(cr * ar, cr * ar * 0.92, h * ah * 0.28),
            seed=seed_base + 140.0 + a_i * 5.7,
            tint_rgb=(1.02, 1.10, 1.00),
            subdivisions=1, noise_amp=0.25, flatten_bottom=0.25, yaw_rad=a_i * 1.3,
        )

    crown_obj = _create_mesh_object(
        name=f"{tid}_Crown",
        bm=cbm,
        parent_empty=groups["Foliage_Crowns"],
        materials=[mats["foliage_pine"]],
        location=t2b(tx, base_y, tz),
        smooth=True,
        add_uv=True,
        uv_scale=0.5,
    )
    _apply_botanical_normals_and_vcol(
        crown_obj.data,
        tuft_centers,
        tints,
        global_center=Vector((lean_x * 0.5, lean_y * 0.5, h * 0.44)),
        spherical_blend=0.54,
        up_bias=0.18,
    )
    return trunk_obj, crown_obj, snow_pads


def _build_birch_tree(
    spec: dict,
    idx: int,
    groups: dict,
    mats: Dict[str, bpy.types.Material],
    yard_fn,
) -> Tuple[bpy.types.Object, bpy.types.Object]:
    """Build a slender Nordic silver birch with twin trunks, 14 forked twigs & 44 airy leaf tufts."""
    tid = spec["id"]
    tx, _, tz = spec["position"]
    h = float(spec["height"])
    tr = float(spec["trunkRadius"])
    cr = float(spec["crownRadius"])
    gy, _ = yard_fn(tx, tz)
    base_y = gy - 0.06
    seed_base = (idx + 11) * 41.7

    # --- 1. Graceful Twin Silver-Birch Trunks + Secondary Twigs (`Tree_Trunks`) ---
    tbm = bmesh.new()
    main_pts: List[Vector] = []
    main_rads: List[float] = []
    dir_ang = _hash_float(idx * 31 + 5) * math.tau
    dx, dy = math.cos(dir_ang), math.sin(dir_ang)
    for i in range(9):
        t = i / 8.0
        sway = math.sin(t * math.pi * 1.4) * 0.15
        main_pts.append(Vector((dx * sway, dy * sway, t * h * 0.85)))
        flare = 1.32 if i == 0 else 1.0
        main_rads.append(max(0.020, tr * flare * ((1.0 - 0.84 * t) ** 0.8)))
    _add_tapered_branch_to_bm(
        tbm, main_pts, main_rads, segments=8,
        mat_index=0, band_mat_index=1, band_rings=(0, 3, 5),
    )

    twin_ang = dir_ang + 2.35
    tx_d, ty_d = math.cos(twin_ang), math.sin(twin_ang)
    twin_pts: List[Vector] = []
    twin_rads: List[float] = []
    for i in range(7):
        t = i / 6.0
        spread = (t ** 0.72) * cr * 0.34
        twin_pts.append(Vector((tx_d * spread, ty_d * spread, 0.10 + t * h * 0.68)))
        twin_rads.append(max(0.016, tr * 0.68 * (1.0 - 0.80 * t)))
    _add_tapered_branch_to_bm(
        tbm, twin_pts, twin_rads, segments=7,
        mat_index=0, band_mat_index=1, band_rings=(0, 3),
    )

    # Ascending delicate limbs + forked secondary birch twigs carrying leaf clusters
    twig_anchors: List[Vector] = [
        main_pts[-1] + Vector((0.0, 0.0, h * 0.09)),
        twin_pts[-1] + Vector((tx_d * 0.16, ty_d * 0.16, h * 0.07)),
    ]
    for b_i in range(7):
        ang = (b_i / 7.0) * math.tau + 0.35 + idx * 0.9
        start_t = 0.38 + (b_i % 4) * 0.12
        z0 = start_t * h
        base_pt = Vector((dx * math.sin(start_t * math.pi * 1.4) * 0.15, dy * math.sin(start_t * math.pi * 1.4) * 0.15, z0))
        reach = cr * (0.48 + 0.32 * _hash_float(idx * 67 + b_i))
        rise = h * (0.16 + 0.11 * _hash_float(idx * 71 + b_i))
        mid = base_pt + Vector((math.cos(ang) * reach * 0.54, math.sin(ang) * reach * 0.54, rise * 0.66))
        tip = base_pt + Vector((math.cos(ang) * reach, math.sin(ang) * reach, rise))
        _add_tapered_branch_to_bm(tbm, [base_pt, mid, tip], [tr * 0.28, tr * 0.15, 0.012], segments=5, mat_index=0)
        twig_anchors.append(tip)

        # Forked secondary wispy birch twig
        sub_ang = ang + (0.58 if b_i % 2 == 0 else -0.58)
        sub_tip = mid + Vector((math.cos(sub_ang) * reach * 0.54, math.sin(sub_ang) * reach * 0.54, rise * 0.44))
        _add_tapered_branch_to_bm(tbm, [mid, sub_tip], [tr * 0.14, 0.009], segments=4, mat_index=1)
        twig_anchors.append(sub_tip)

    trunk_obj = _create_mesh_object(
        name=f"{tid}_Trunk",
        bm=tbm,
        parent_empty=groups["Tree_Trunks"],
        materials=[mats["bark_birch"], mats["bark_birch_dark"]],
        location=t2b(tx, base_y, tz),
        smooth=True,
        add_uv=True,
        uv_scale=0.8,
    )

    # --- 2. Dense Airy Multi-Tuft Birch Canopy (~48 lush small organic leaf tufts) ---
    cbm = bmesh.new()
    tuft_centers: List[Vector] = []
    tints: List[Tuple[float, float, float]] = []

    for a_i, anchor in enumerate(twig_anchors):
        n_sub = 3
        for s_i in range(n_sub):
            hkey = idx * 131 + a_i * 19 + s_i * 7
            off_ang = _hash_float(hkey + 1) * math.tau
            off_r = cr * (0.04 + 0.18 * _hash_float(hkey + 2))
            off_z = (_hash_float(hkey + 3) - 0.35) * 0.38
            c = anchor + Vector((math.cos(off_ang) * off_r, math.sin(off_ang) * off_r, off_z))
            r_xy = cr * (0.20 + 0.11 * _hash_float(hkey + 4))
            r_z = r_xy * (0.70 + 0.22 * _hash_float(hkey + 5))

            radial_f = min(1.0, math.hypot(c.x, c.y) / max(cr, 0.1))
            height_f = _smoothstep(h * 0.42, h * 0.98, c.z)
            lit = 0.78 + 0.22 * height_f + 0.14 * radial_f
            warm = 0.94 + 0.14 * _hash_float(hkey + 6)
            _add_leaf_tuft_to_bm(
                cbm, tuft_centers, tints,
                center=c,
                radii=(r_xy, r_xy * (0.78 + 0.28 * _hash_float(hkey + 7)), r_z),
                seed=seed_base + a_i * 6.3 + s_i * 2.9,
                tint_rgb=(lit * warm, lit * 1.04, lit * (2.0 - warm) * 0.92),
                subdivisions=1, noise_amp=0.30, droop=0.05, flatten_bottom=0.22,
                yaw_rad=off_ang,
            )

    crown_obj = _create_mesh_object(
        name=f"{tid}_Crown",
        bm=cbm,
        parent_empty=groups["Foliage_Crowns"],
        materials=[mats["foliage_birch"]],
        location=t2b(tx, base_y, tz),
        smooth=True,
        add_uv=True,
        uv_scale=0.5,
    )
    _apply_botanical_normals_and_vcol(
        crown_obj.data,
        tuft_centers,
        tints,
        global_center=Vector((0.0, 0.0, h * 0.64)),
        spherical_blend=0.55,
        up_bias=0.18,
    )
    return trunk_obj, crown_obj


def _build_maple_tree(
    spec: dict,
    idx: int,
    groups: dict,
    mats: Dict[str, bpy.types.Material],
    yard_fn,
) -> Tuple[bpy.types.Object, bpy.types.Object]:
    """Build a delicate Japanese/Nordic accent maple with fine branching twigs & ~42 airy leaf tufts.

    Eliminates smooth clay pancakes by breaking every horizontal niwaki spray into
    multiple varied, jagged-ruffled small leaf clusters draped over visible dark twigs.
    """
    tid = spec["id"]
    tx, _, tz = spec["position"]
    h = float(spec["height"])
    tr = float(spec["trunkRadius"])
    cr = float(spec["crownRadius"])
    gy, _ = yard_fn(tx, tz)
    base_y = gy - 0.06
    seed_base = (idx + 23) * 53.1

    # --- 1. Sculptural Curving Niwaki Trunk + Primary, Secondary & Tertiary Twigs (`Tree_Trunks`) ---
    tbm = bmesh.new()
    trunk_pts = [
        Vector((0.0, 0.0, 0.0)),
        Vector((0.04, -0.03, h * 0.14)),
        Vector((0.09, 0.04, h * 0.28)),
        Vector((0.05, 0.06, h * 0.42)),
    ]
    trunk_rads = [tr * 1.35, tr * 1.04, tr * 0.84, tr * 0.64]
    _add_tapered_branch_to_bm(tbm, trunk_pts, trunk_rads, segments=8, mat_index=0)

    fork_origin = trunk_pts[-1]
    spray_anchors: List[Tuple[Vector, float, float]] = []  # (pos, spray_radius, branch_angle)

    limb_specs = [
        (0.22, 0.78, 0.34, 0.92),
        (1.78, 0.82, 0.42, 0.98),
        (3.40, 0.74, 0.30, 0.88),
        (4.92, 0.80, 0.46, 0.95),
    ]
    for l_i, (ang_off, reach_f, rise_f, scale_f) in enumerate(limb_specs):
        ang = ang_off + idx * 0.8
        reach = cr * reach_f
        rise = h * rise_f
        ca, sa = math.cos(ang), math.sin(ang)
        p1 = fork_origin + Vector((ca * reach * 0.40, sa * reach * 0.40, rise * 0.52))
        p2 = fork_origin + Vector((ca * reach * 0.76, sa * reach * 0.76, rise * 0.85))
        p3 = fork_origin + Vector((ca * reach, sa * reach, rise))
        _add_tapered_branch_to_bm(
            tbm, [fork_origin, p1, p2, p3], [tr * 0.46, tr * 0.30, tr * 0.17, 0.014], segments=6, mat_index=0,
        )
        spray_anchors.append((p3, scale_f, ang))

        # Two spreading secondary/tertiary twigs fanning outward per primary limb
        for side in (-1.0, 1.0):
            s_ang = ang + side * 0.62
            s_len = reach * (0.52 if side > 0 else 0.44)
            s_origin = p1 if side > 0 else p2
            s_mid = s_origin + Vector((math.cos(s_ang) * s_len * 0.55, math.sin(s_ang) * s_len * 0.55, rise * 0.24))
            s_tip = s_origin + Vector((math.cos(s_ang) * s_len, math.sin(s_ang) * s_len, rise * 0.36))
            _add_tapered_branch_to_bm(tbm, [s_origin, s_mid, s_tip], [tr * 0.20, tr * 0.11, 0.010], segments=4, mat_index=0)
            spray_anchors.append((s_tip, scale_f * 0.78, s_ang))

    # Graceful upper leader crown limb + twin top twigs
    leader_mid = fork_origin + Vector((0.05, -0.04, h * 0.28))
    leader_tip = fork_origin + Vector((-0.03, 0.03, h * 0.50))
    _add_tapered_branch_to_bm(
        tbm, [fork_origin, leader_mid, leader_tip], [tr * 0.40, tr * 0.22, 0.014], segments=6, mat_index=0,
    )
    spray_anchors.append((leader_tip, 1.04, 0.5))
    for k_top in range(2):
        tang = k_top * math.pi + 1.1 + idx * 0.7
        ttip = leader_mid + Vector((math.cos(tang) * cr * 0.40, math.sin(tang) * cr * 0.40, h * 0.22))
        _add_tapered_branch_to_bm(tbm, [leader_mid, ttip], [tr * 0.18, 0.010], segments=4, mat_index=0)
        spray_anchors.append((ttip, 0.80, tang))

    trunk_obj = _create_mesh_object(
        name=f"{tid}_Trunk",
        bm=tbm,
        parent_empty=groups["Tree_Trunks"],
        materials=[mats["bark_maple"]],
        location=t2b(tx, base_y, tz),
        smooth=True,
        add_uv=True,
        uv_scale=0.8,
    )

    # --- 2. Fine Multi-Clustered Lush Japanese Maple Leaf Sprays (~45 varied ruffled tufts) ---
    cbm = bmesh.new()
    tuft_centers: List[Vector] = []
    tints: List[Tuple[float, float, float]] = []

    for a_i, (anchor, sc, bang) in enumerate(spray_anchors):
        # 3-4 overlapping irregular leaf tufts tightly clustered around each twig anchor
        n_sub = 3
        for s_i in range(n_sub):
            hkey = idx * 149 + a_i * 23 + s_i * 11
            off_ang = bang + (s_i - 1) * 1.12 + (_hash_float(hkey + 1) - 0.5) * 0.55
            off_r = cr * (0.03 + 0.16 * _hash_float(hkey + 2)) * sc
            off_z = (0.03 + 0.14 * _hash_float(hkey + 3)) * sc + (0.07 if s_i == 1 else -0.02)
            c = anchor + Vector((math.cos(off_ang) * off_r, math.sin(off_ang) * off_r, off_z))

            r_x = cr * (0.20 + 0.10 * _hash_float(hkey + 4)) * sc
            r_y = r_x * (0.74 + 0.28 * _hash_float(hkey + 5))
            r_z = r_x * (0.44 + 0.16 * _hash_float(hkey + 6))

            height_f = _smoothstep(h * 0.45, h * 0.98, c.z)
            lit = 0.76 + 0.26 * height_f + 0.12 * _hash_float(hkey + 7)
            amber = 0.88 + 0.24 * _hash_float(hkey + 8)
            _add_leaf_tuft_to_bm(
                cbm, tuft_centers, tints,
                center=c,
                radii=(r_x, r_y, r_z),
                seed=seed_base + a_i * 7.1 + s_i * 3.3,
                tint_rgb=(min(1.18, lit * 1.06), lit * amber * 0.94, lit * 0.86),
                subdivisions=1, noise_amp=0.31, droop=0.04, flatten_bottom=0.38,
                yaw_rad=off_ang, pitch_rad=0.08,
            )

    crown_obj = _create_mesh_object(
        name=f"{tid}_Crown",
        bm=cbm,
        parent_empty=groups["Foliage_Crowns"],
        materials=[mats["foliage_maple"]],
        location=t2b(tx, base_y, tz),
        smooth=True,
        add_uv=True,
        uv_scale=0.5,
    )
    _apply_botanical_normals_and_vcol(
        crown_obj.data,
        tuft_centers,
        tints,
        global_center=Vector((0.0, 0.0, h * 0.58)),
        spherical_blend=0.55,
        up_bias=0.20,
    )
    return trunk_obj, crown_obj


def _push_clear_of_bollards(
    world_x: float,
    world_z: float,
    bollards: Sequence[dict],
    min_clearance: float = 0.38,
) -> Tuple[float, float, bool]:
    """Ensure a foliage tuft center in Three.js XZ stays >= min_clearance from every garden bollard."""
    x, z = world_x, world_z
    for bol in bollards:
        bx, _, bz = bol["position"]
        dx = x - bx
        dz = z - bz
        d = math.hypot(dx, dz)
        if d < min_clearance:
            if d < 1e-4:
                return (x, z, False)
            push = (min_clearance - d) + 0.03
            x += (dx / d) * push
            z += (dz / d) * push
    # Re-verify no second bollard got encroached
    for bol in bollards:
        bx, _, bz = bol["position"]
        if math.hypot(x - bx, z - bz) < (min_clearance - 0.02):
            return (x, z, False)
    return (x, z, True)


def _build_manicured_shrub(
    name: str,
    pos_three: Tuple[float, float, float],
    radius: float,
    height: float,
    seed: float,
    groups: dict,
    mats: Dict[str, bpy.types.Material],
    bollards: Sequence[dict],
    tuft_count: int = 20,
    grass_blades: int = 10,
) -> bpy.types.Object:
    """Build a velvety, multi-tuft architectural cushion shrub fringed with delicate grass blades.

    Automatically sculpts around every garden bollard leaving a crisp >=0.38m dark gravel pocket.
    """
    bm = bmesh.new()
    tuft_centers: List[Vector] = []
    tints: List[Tuple[float, float, float]] = []
    ox, oy, oz = pos_three

    # Build dense irregular dome of finely ruffled micro-tufts (`subdiv=1` = 20 tris each)
    for k in range(tuft_count):
        hkey = int(seed * 37) + k * 17
        # Golden-angle phyllotaxis spiral distribution for natural botanical density
        frac = (k + 0.35) / max(1, tuft_count)
        r_dist = radius * 0.78 * (frac ** 0.56) * (0.85 + 0.28 * _hash_float(hkey + 1))
        ang = k * 2.3999632 + seed * 0.7
        lx_t = math.cos(ang) * r_dist
        lz_t = math.sin(ang) * r_dist

        # Trim/shift away from any bollard so zero foliage ever touches a bollard!
        wx, wz, ok = _push_clear_of_bollards(ox + lx_t, oz + lz_t, bollards, min_clearance=0.40)
        if not ok:
            continue
        lx_t = wx - ox
        lz_t = wz - oz
        # Re-evaluate radial envelope height (lush mounded cushion profile)
        r_norm = min(1.0, math.hypot(lx_t, lz_t) / max(radius, 0.1))
        dome_z = height * (0.28 + 0.58 * max(0.0, 1.0 - r_norm * r_norm) ** 0.65)
        dome_z += (_hash_float(hkey + 2) - 0.45) * height * 0.24

        tuft_r = radius * (0.20 + 0.14 * _hash_float(hkey + 3)) * (1.05 - 0.30 * r_norm)
        tuft_h = height * (0.26 + 0.18 * _hash_float(hkey + 4)) * (1.0 - 0.25 * r_norm)

        # Blender local coords: (lx_t, -lz_t, dome_z)
        c_bl = Vector((lx_t, -lz_t, max(tuft_h * 0.45, dome_z)))
        lit = 0.78 + 0.26 * (1.0 - r_norm * 0.5) + 0.12 * _hash_float(hkey + 5)
        olive_shift = 0.92 + 0.18 * _hash_float(hkey + 6)
        _add_leaf_tuft_to_bm(
            bm, tuft_centers, tints,
            center=c_bl,
            radii=(tuft_r, tuft_r * (0.80 + 0.30 * _hash_float(hkey + 7)), tuft_h),
            seed=seed + k * 3.7,
            tint_rgb=(lit * olive_shift * 0.96, lit * 1.04, lit * 0.90),
            subdivisions=1, noise_amp=0.30, droop=0.03, flatten_bottom=0.38,
            yaw_rad=ang,
        )

    # Delicate arching ornamental grass / sedge blades emerging around the shrub perimeter
    for g_i in range(grass_blades):
        gkey = int(seed * 53) + g_i * 29
        ang = (g_i / max(1, grass_blades)) * math.tau + _hash_float(gkey + 1) * 0.5
        r_base = radius * (0.48 + 0.36 * _hash_float(gkey + 2))
        lx_t = math.cos(ang) * r_base
        lz_t = math.sin(ang) * r_base
        wx, wz, ok = _push_clear_of_bollards(ox + lx_t, oz + lz_t, bollards, min_clearance=0.42)
        if not ok:
            continue
        lx_t = wx - ox
        lz_t = wz - oz
        blade_h = min(height * 1.05, 0.22 + 0.20 * _hash_float(gkey + 3))
        arch_out = 0.08 + 0.10 * _hash_float(gkey + 4)
        _add_grass_blade_to_bm(
            bm, tuft_centers, tints,
            base_pt=Vector((lx_t, -lz_t, 0.02)),
            ang=-ang,
            height=blade_h,
            arch_out=arch_out,
            width=0.014,
            tint_rgb=(0.94, 1.04, 0.88),
        )

    obj = _create_mesh_object(
        name=name,
        bm=bm,
        parent_empty=groups["Foliage_Crowns"],
        materials=[mats["foliage_shrub"]],
        location=t2b(*pos_three),
        smooth=True,
        add_uv=True,
        uv_scale=0.8,
    )
    _apply_botanical_normals_and_vcol(
        obj.data,
        tuft_centers,
        tints,
        global_center=Vector((0.0, 0.0, height * 0.20)),
        spherical_blend=0.52,
        up_bias=0.20,
    )
    return obj


def _build_ornamental_grass_cluster(
    name: str,
    pos_three: Tuple[float, float, float],
    radius: float,
    height: float,
    seed: float,
    groups: dict,
    mats: Dict[str, bpy.types.Material],
    blade_count: int = 20,
) -> bpy.types.Object:
    """Build a crisp standalone architectural fountain-grass tuft (catching warm bollard glints)."""
    bm = bmesh.new()
    tuft_centers: List[Vector] = []
    tints: List[Tuple[float, float, float]] = []

    for i in range(blade_count):
        key = int(seed * 41) + i * 19
        ang = (i / blade_count) * math.tau + (_hash_float(key + 1) - 0.5) * 0.35
        r_b = radius * 0.35 * _hash_float(key + 2)
        bh = height * (0.68 + 0.42 * _hash_float(key + 3))
        arch = radius * (0.45 + 0.55 * _hash_float(key + 4))
        tint_v = 0.88 + 0.22 * _hash_float(key + 5)
        _add_grass_blade_to_bm(
            bm, tuft_centers, tints,
            base_pt=Vector((math.cos(ang) * r_b, math.sin(ang) * r_b, 0.0)),
            ang=ang,
            height=bh,
            arch_out=arch,
            width=0.015,
            tint_rgb=(tint_v * 0.96, tint_v * 1.04, tint_v * 0.86),
        )

    obj = _create_mesh_object(
        name=name,
        bm=bm,
        parent_empty=groups["Foliage_Crowns"],
        materials=[mats["foliage_shrub"]],
        location=t2b(*pos_three),
        smooth=True,
        add_uv=True,
        uv_scale=1.0,
    )
    _apply_botanical_normals_and_vcol(
        obj.data,
        tuft_centers,
        tints,
        global_center=Vector((0.0, 0.0, height * 0.25)),
        spherical_blend=0.50,
        up_bias=0.30,
    )
    return obj


def _build_roof_terrace_planter_foliage(
    layout: dict,
    groups: dict,
    mats: Dict[str, bpy.types.Material],
) -> Tuple[bpy.types.Object, bpy.types.Object]:
    """Populate the upper roof terrace planterBox with dark soil, fine tufted shrubs & grasses."""
    pbox = layout["architecture"]["floors"]["upperRoofTerrace"]["planterBox"]
    x0, y0, z0 = pbox["min"]
    x1, y1, z1 = pbox["max"]
    soil_top_y = y1 - 0.07

    sbm = bmesh.new()
    bmin_bl, bmax_bl = box_t2b((x0 + 0.05, y0 + 0.05, z0 + 0.05), (x1 - 0.05, soil_top_y, z1 - 0.05))
    _add_box_to_bm(sbm, bmin_bl, bmax_bl, mat_index=0)
    soil_obj = _create_mesh_object(
        name="Terrace_Planter_Soil",
        bm=sbm,
        parent_empty=groups["Cabin_Static"],
        materials=[mats["planter_soil"]],
        smooth=False,
        add_uv=True,
        uv_scale=1.2,
    )

    cx = 0.5 * (x0 + x1)
    cz = 0.5 * (z0 + z1)
    fbm = bmesh.new()
    tuft_centers: List[Vector] = []
    tints: List[Tuple[float, float, float]] = []

    # 12 compact finely ruffled boxwood tufts nested cleanly inside the planter box
    for k in range(12):
        ang = k * 2.3999632 + 0.6
        r_d = 0.18 * ((k + 0.5) / 12.0) ** 0.55
        px = math.cos(ang) * r_d * 0.92
        py = math.sin(ang) * r_d * 0.98
        pz = 0.08 + 0.10 * _hash_float(k * 23 + 5)
        tr = 0.08 + 0.05 * _hash_float(k * 29 + 7)
        lit = 0.85 + 0.24 * _hash_float(k * 31 + 11)
        _add_leaf_tuft_to_bm(
            fbm, tuft_centers, tints,
            center=Vector((px, py, pz)),
            radii=(tr, tr * 0.92, tr * 0.95),
            seed=11.0 + k * 4.1,
            tint_rgb=(lit * 0.96, lit * 1.05, lit * 0.90),
            subdivisions=1, noise_amp=0.28, flatten_bottom=0.30, yaw_rad=ang,
        )

    # 28 graceful curved ornamental grass blades rising softly above planter rim
    for i in range(28):
        ang = (i / 28.0) * math.tau + _hash_float(i * 29 + 1) * 0.4
        r_base = 0.03 + 0.18 * _hash_float(i * 37 + 3)
        blade_h = 0.28 + 0.26 * _hash_float(i * 41 + 5)
        arch_out = 0.10 + 0.13 * _hash_float(i * 43 + 7)
        _add_grass_blade_to_bm(
            fbm, tuft_centers, tints,
            base_pt=Vector((math.cos(ang) * r_base * 0.9, math.sin(ang) * r_base * 0.95, 0.0)),
            ang=ang,
            height=blade_h,
            arch_out=arch_out,
            width=0.015,
            tint_rgb=(0.94, 1.06, 0.90),
        )

    foliage_obj = _create_mesh_object(
        name="Terrace_Planter_Foliage",
        bm=fbm,
        parent_empty=groups["Foliage_Crowns"],
        materials=[mats["foliage_shrub"]],
        location=t2b(cx, soil_top_y - 0.02, cz),
        smooth=True,
        add_uv=True,
        uv_scale=1.0,
    )
    _apply_botanical_normals_and_vcol(
        foliage_obj.data,
        tuft_centers,
        tints,
        global_center=Vector((0.0, 0.0, 0.14)),
        spherical_blend=0.52,
        up_bias=0.28,
    )
    return soil_obj, foliage_obj


def _build_all_trees_and_shrubs(
    layout: dict,
    groups: dict,
    mats: Dict[str, bpy.types.Material],
    yard_fn,
) -> Dict[str, Any]:
    """Place all layout trees, layout shrubs, companion velvety cushions, grass tufts & planter."""
    arch = layout["architecture"]
    bollards = arch["gardenBollards"]
    trunks: List[bpy.types.Object] = []
    crowns: List[bpy.types.Object] = []
    pine_snow_pads: List[dict] = []

    for idx, tspec in enumerate(arch["trees"]):
        sp = tspec["species"]
        if sp == "pine":
            tr_obj, cr_obj, spads = _build_pine_tree(tspec, idx, groups, mats, yard_fn)
            pine_snow_pads.extend(spads)
        elif sp == "birch":
            tr_obj, cr_obj = _build_birch_tree(tspec, idx, groups, mats, yard_fn)
        elif sp == "maple":
            tr_obj, cr_obj = _build_maple_tree(tspec, idx, groups, mats, yard_fn)
        else:
            tr_obj, cr_obj = _build_birch_tree(tspec, idx, groups, mats, yard_fn)
        trunks.append(tr_obj)
        crowns.append(cr_obj)

    # All 8 canonical layout shrubs at exact coordinates, radii & heights (with strict bollard clearance!)
    for idx, sspec in enumerate(arch["shrubs"]):
        sx, _, sz = sspec["position"]
        gy, _ = yard_fn(sx, sz)
        sh_obj = _build_manicured_shrub(
            name=sspec["id"],
            pos_three=(sx, gy - 0.04, sz),
            radius=float(sspec["radius"]),
            height=float(sspec["height"]),
            seed=10.5 + idx * 7.3,
            groups=groups,
            mats=mats,
            bollards=bollards,
            tuft_count=22,
            grass_blades=10,
        )
        crowns.append(sh_obj)

    # Low sculpted architectural border cushions (strictly <= 0.34m in front-right +X,+Z, clear of bollards!)
    companion_cushions = [
        # Front-left architectural cushion tapestry flanking SW steps (clear of Bollard_01 at -4.4, 5.35)
        ("Shrub_Accent_SW_01", -6.65, 6.25, 0.62, 0.36),
        ("Shrub_Accent_SW_02", -5.45, 6.55, 0.52, 0.28),
        ("Shrub_Accent_SW_03", -4.05, 6.55, 0.42, 0.24),
        ("Shrub_Accent_SW_04", -6.85, 4.45, 0.56, 0.34),
        # Front-right low velvet cushions framing flagstones (clear of Bollard_04 at 4.65, 5.35)
        ("Shrub_Accent_SE_01", 4.55, 6.65, 0.46, 0.24),
        ("Shrub_Accent_SE_02", 5.85, 6.45, 0.58, 0.32),
        ("Shrub_Accent_SE_03", 6.85, 6.10, 0.52, 0.30),
        ("Shrub_Accent_SE_04", 7.05, 3.30, 0.48, 0.28),
        ("Shrub_Accent_SE_05", 6.72, 2.30, 0.44, 0.25),
        # West & North woodland under-story cushions
        ("Shrub_Accent_W_01", -6.65, -2.15, 0.64, 0.44),
        ("Shrub_Accent_W_02", -6.55, 0.15, 0.54, 0.36),
        ("Shrub_Accent_NW_01", -3.45, -4.65, 0.66, 0.46),
        ("Shrub_Accent_NE_01", 2.35, -4.55, 0.64, 0.42),
        ("Shrub_Accent_E_01", 6.95, -3.55, 0.60, 0.40),
    ]
    for c_idx, (cname, cx, cz, rad, h) in enumerate(companion_cushions):
        gy, _ = yard_fn(cx, cz)
        c_obj = _build_manicured_shrub(
            name=cname,
            pos_three=(cx, gy - 0.035, cz),
            radius=rad,
            height=h,
            seed=90.3 + c_idx * 6.1,
            groups=groups,
            mats=mats,
            bollards=bollards,
            tuft_count=16,
            grass_blades=8,
        )
        crowns.append(c_obj)

    # Dedicated low ornamental fountain-grass tufts nestled beside boulders & garden beds
    grass_clusters = [
        ("Yard_Grass_Tuft_01", -6.05, 6.12, 0.28, 0.30),
        ("Yard_Grass_Tuft_02", -3.62, 6.08, 0.24, 0.24),
        ("Yard_Grass_Tuft_03", 4.18, 6.02, 0.24, 0.24),
        ("Yard_Grass_Tuft_04", 5.38, 6.12, 0.26, 0.26),
        ("Yard_Grass_Tuft_05", 6.45, 5.45, 0.26, 0.28),
        ("Yard_Grass_Tuft_06", 6.42, 3.65, 0.24, 0.26),
        ("Yard_Grass_Tuft_07", 6.68, 0.25, 0.26, 0.28),
        ("Yard_Grass_Tuft_08", -5.82, 3.15, 0.28, 0.30),
    ]
    for g_idx, (gname, gx, gz, grad, gh) in enumerate(grass_clusters):
        wx, wz, ok = _push_clear_of_bollards(gx, gz, bollards, min_clearance=0.45)
        if not ok:
            continue
        gy, _ = yard_fn(wx, wz)
        g_obj = _build_ornamental_grass_cluster(
            name=gname,
            pos_three=(wx, gy - 0.01, wz),
            radius=grad,
            height=gh,
            seed=210.0 + g_idx * 8.3,
            groups=groups,
            mats=mats,
            blade_count=18,
        )
        crowns.append(g_obj)

    # Upper roof terrace planter soil + sculptural foliage
    soil_obj, planter_foliage_obj = _build_roof_terrace_planter_foliage(layout, groups, mats)
    crowns.append(planter_foliage_obj)

    return {
        "trunks": trunks,
        "crowns": crowns,
        "planter_soil": soil_obj,
        "pine_snow_pads": pine_snow_pads,
    }


# ---------------------------------------------------------------------------
# Section 3: Sculpted Winter Snow Caps (`Snow_Overlay`)
# ---------------------------------------------------------------------------

def _eval_roof_top_y(layout: dict, z: float) -> float:
    sp = layout["architecture"]["roof"]["slopePlane"]
    soffit_y = sp["soffitBaseY"] + sp["slopePerMeterZ"] * (z - sp["referenceZ"])
    return soffit_y + sp["thickness"]


def _build_volumetric_snow_sheet(
    name: str,
    x_min: float,
    x_max: float,
    z_min: float,
    z_max: float,
    nx: int,
    nz: int,
    inside_mask_fn,
    base_y_fn,
    thickness_fn,
    parent_empty: bpy.types.Object,
    snow_mat: bpy.types.Material,
) -> bpy.types.Object:
    """Create a smooth, rounded, watertight volumetric snow blanket over a 2D mask."""
    bm = bmesh.new()
    top_grid: List[List[Optional[bmesh.types.BMVert]]] = [[None] * (nx + 1) for _ in range(nz + 1)]
    bot_grid: List[List[Optional[bmesh.types.BMVert]]] = [[None] * (nx + 1) for _ in range(nz + 1)]
    cell_active = [[False] * nx for _ in range(nz)]

    # Require ALL 4 corners + center strictly inside mask (guarantees 0 vertices invade cutouts)
    for iz in range(nz):
        z0 = z_min + (iz / nz) * (z_max - z_min)
        z1 = z_min + ((iz + 1) / nz) * (z_max - z_min)
        zc = 0.5 * (z0 + z1)
        for ix in range(nx):
            x0 = x_min + (ix / nx) * (x_max - x_min)
            x1 = x_min + ((ix + 1) / nx) * (x_max - x_min)
            xc = 0.5 * (x0 + x1)
            if (
                inside_mask_fn(xc, zc)
                and inside_mask_fn(x0, z0)
                and inside_mask_fn(x1, z0)
                and inside_mask_fn(x1, z1)
                and inside_mask_fn(x0, z1)
            ):
                cell_active[iz][ix] = True

    def vertex_is_boundary(ix: int, iz: int) -> bool:
        adj = 0
        for dz in (-1, 0):
            for dx in (-1, 0):
                cx, cz = ix + dx, iz + dz
                if 0 <= cx < nx and 0 <= cz < nz and cell_active[cz][cx]:
                    adj += 1
        return adj < 4

    for iz in range(nz + 1):
        z = z_min + (iz / nz) * (z_max - z_min)
        for ix in range(nx + 1):
            x = x_min + (ix / nx) * (x_max - x_min)
            touches = False
            for dz in (-1, 0):
                for dx in (-1, 0):
                    cx, cz = ix + dx, iz + dz
                    if 0 <= cx < nx and 0 <= cz < nz and cell_active[cz][cx]:
                        touches = True
                        break
                if touches:
                    break
            if not touches:
                continue

            by = base_y_fn(x, z)
            if vertex_is_boundary(ix, iz):
                thick = 0.014
            else:
                thick = max(0.025, thickness_fn(x, z))
            top_grid[iz][ix] = bm.verts.new(t2b(x, by + thick, z))
            bot_grid[iz][ix] = bm.verts.new(t2b(x, by, z))

    for iz in range(nz):
        for ix in range(nx):
            if not cell_active[iz][ix]:
                continue
            t00 = top_grid[iz][ix]
            t10 = top_grid[iz][ix + 1]
            t11 = top_grid[iz + 1][ix + 1]
            t01 = top_grid[iz + 1][ix]
            b00 = bot_grid[iz][ix]
            b10 = bot_grid[iz][ix + 1]
            b11 = bot_grid[iz + 1][ix + 1]
            b01 = bot_grid[iz + 1][ix]
            assert t00 and t10 and t11 and t01 and b00 and b10 and b11 and b01

            bm.faces.new((t00, t01, t11, t10))
            bm.faces.new((b00, b10, b11, b01))

            if iz == 0 or not cell_active[iz - 1][ix]:
                bm.faces.new((b00, t00, t10, b10))
            if iz == nz - 1 or not cell_active[iz + 1][ix]:
                bm.faces.new((b11, t11, t01, b01))
            if ix == 0 or not cell_active[iz][ix - 1]:
                bm.faces.new((b01, t01, t00, b00))
            if ix == nx - 1 or not cell_active[iz][ix + 1]:
                bm.faces.new((b10, t10, t11, b11))

    return _create_mesh_object(
        name=name,
        bm=bm,
        parent_empty=parent_empty,
        materials=[snow_mat],
        smooth=True,
        add_uv=True,
        uv_scale=0.4,
    )


def _add_snow_cushion_to_bm(
    bm: bmesh.types.BMesh,
    center_three: Tuple[float, float, float],
    rx: float,
    rz: float,
    height: float,
    seed: float = 0.0,
) -> None:
    """Append a soft pillowy rounded snow cushion dome to a BMesh."""
    ret = bmesh.ops.create_icosphere(bm, subdivisions=2, radius=1.0)
    cx, cy, cz = t2b(*center_three)
    for v in ret["verts"]:
        p = v.co.copy()
        n = _organic_noise_3d(p.x * 1.4, p.y * 1.4, p.z * 1.2, seed=seed)
        r_mod = 1.0 + 0.10 * n
        px = p.x * rx * r_mod
        py = p.y * rz * r_mod
        pz = p.z * height * (0.35 if p.z < 0.0 else (1.0 + 0.14 * n))
        v.co = Vector((cx + px, cy + py, cz + pz))


def _build_snow_overlay(
    layout: dict,
    groups: dict,
    mats: Dict[str, bpy.types.Material],
    yard_fn,
    snow_rock_specs: List[dict],
    pine_snow_pads: List[dict],
) -> List[bpy.types.Object]:
    """Craft sculpted winter snow caps across roofs, chimney rim, terrace ledges, boulders & yard mounds."""
    snow_objs: List[bpy.types.Object] = []
    snow_mat = mats["snow"]
    snow_parent = groups["Snow_Overlay"]
    arch = layout["architecture"]
    plates = {p["id"]: p for p in arch["roof"]["plates"]}

    # 1. Unified sloped main roof snow blanket (LoftWing U LivingWing minus Chimney Collar Cutout!)
    loft_fp = plates["Roof_Main_LoftWing"]["footprintXZ"]
    living_fp = plates["Roof_Main_LivingWing"]["footprintXZ"]
    cutout = plates["Roof_Main_LivingWing"]["chimneyCollarCutoutXZ"]
    inset = 0.08

    def in_loft(x: float, z: float) -> bool:
        return (
            loft_fp["minX"] + inset <= x <= loft_fp["maxX"] - inset
            and loft_fp["minZ"] + inset <= z <= loft_fp["maxZ"] - inset
        )

    def in_living(x: float, z: float) -> bool:
        return (
            living_fp["minX"] + inset <= x <= living_fp["maxX"] - inset
            and living_fp["minZ"] + inset <= z <= living_fp["maxZ"] - inset
        )

    def in_chimney_cutout(x: float, z: float) -> bool:
        pad = 0.05
        return (
            cutout["minX"] - pad <= x <= cutout["maxX"] + pad
            and cutout["minZ"] - pad <= z <= cutout["maxZ"] + pad
        )

    def main_roof_mask(x: float, z: float) -> bool:
        return (in_loft(x, z) or in_living(x, z)) and not in_chimney_cutout(x, z)

    def main_roof_base_y(x: float, z: float) -> float:
        return _eval_roof_top_y(layout, z) + 0.005

    def main_roof_dist_edge(x: float, z: float) -> float:
        d_loft = -1.0
        if in_loft(x, z):
            d_loft = min(
                x - (loft_fp["minX"] + inset),
                (loft_fp["maxX"] - inset) - x,
                z - (loft_fp["minZ"] + inset),
                (loft_fp["maxZ"] - inset) - z,
            )
        d_liv = -1.0
        if in_living(x, z):
            d_liv = min(
                x - (living_fp["minX"] + inset),
                (living_fp["maxX"] - inset) - x,
                z - (living_fp["minZ"] + inset),
                (living_fp["maxZ"] - inset) - z,
            )
        d_outer = max(d_loft, d_liv)
        d_chim = _box_distance_xz(
            x, z,
            cutout["minX"] - 0.05, cutout["maxX"] + 0.05,
            cutout["minZ"] - 0.05, cutout["maxZ"] + 0.05,
        )
        return min(max(0.0, d_outer), d_chim)

    def main_roof_thickness(x: float, z: float) -> float:
        edge_t = _smoothstep(0.0, 0.55, main_roof_dist_edge(x, z))
        slope_drift = 0.115 + 0.045 * _smoothstep(2.5, -3.5, z)
        wave = 0.025 * math.sin(x * 0.85 + z * 0.55) * math.cos(z * 0.90 - 0.4)
        return max(0.02, (slope_drift + wave) * (0.28 + 0.72 * edge_t))

    snow_objs.append(_build_volumetric_snow_sheet(
        name="Snow_Cap_Roof_Main",
        x_min=living_fp["minX"],
        x_max=loft_fp["maxX"],
        z_min=loft_fp["minZ"],
        z_max=living_fp["maxZ"],
        nx=40,
        nz=28,
        inside_mask_fn=main_roof_mask,
        base_y_fn=main_roof_base_y,
        thickness_fn=main_roof_thickness,
        parent_empty=snow_parent,
        snow_mat=snow_mat,
    ))

    # 2. Lower Wellness Pavilion Canopy Snow Cap (flat roof at flatYMax = 3.36)
    well_fp = plates["Roof_Wellness_Canopy"]["footprintXZ"]
    well_y = float(plates["Roof_Wellness_Canopy"]["flatYMax"]) + 0.005

    def well_mask(x: float, z: float) -> bool:
        return (
            well_fp["minX"] + 0.07 <= x <= well_fp["maxX"] - 0.07
            and well_fp["minZ"] + 0.06 <= z <= well_fp["maxZ"] - 0.07
        )

    def well_thick(x: float, z: float) -> float:
        de = min(
            x - (well_fp["minX"] + 0.07),
            (well_fp["maxX"] - 0.07) - x,
            z - (well_fp["minZ"] + 0.06),
            (well_fp["maxZ"] - 0.07) - z,
        )
        et = _smoothstep(0.0, 0.45, max(0.0, de))
        wave = 0.020 * math.sin(x * 1.15 - z * 0.8)
        return max(0.02, (0.115 + wave) * (0.28 + 0.72 * et))

    snow_objs.append(_build_volumetric_snow_sheet(
        name="Snow_Cap_Roof_Wellness",
        x_min=well_fp["minX"],
        x_max=well_fp["maxX"],
        z_min=well_fp["minZ"],
        z_max=well_fp["maxZ"],
        nx=20,
        nz=12,
        inside_mask_fn=well_mask,
        base_y_fn=lambda x, z: well_y,
        thickness_fn=well_thick,
        parent_empty=snow_parent,
        snow_mat=snow_mat,
    ))

    # 3. Upper Roof Terrace Parapet Ledges, Planter Cap & Chimney Rim Snow
    terrace = arch["floors"]["upperRoofTerrace"]
    pbox = terrace["planterBox"]
    ledge_bm = bmesh.new()

    terrace_drifts = [
        ((-3.80, 3.30, -3.04), 0.44, 0.16, 0.085, 1.1),
        ((-3.05, 3.30, -3.05), 0.48, 0.15, 0.078, 2.3),
        ((-2.25, 3.30, -3.04), 0.46, 0.15, 0.072, 3.5),
        ((-1.68, 3.30, -3.05), 0.28, 0.14, 0.065, 4.7),
        ((-4.22, 3.30, -2.55), 0.16, 0.48, 0.082, 5.9),
        ((-4.22, 3.30, -1.70), 0.15, 0.46, 0.075, 7.1),
        ((-4.22, 3.30, -0.75), 0.14, 0.36, 0.068, 8.3),
        ((-2.88, 4.34, -3.14), 1.38, 0.055, 0.036, 9.2),
        ((-4.32, 4.34, -1.68), 0.055, 1.38, 0.036, 10.4),
        (
            (0.5 * (pbox["min"][0] + pbox["max"][0]), pbox["max"][1] + 0.02, 0.5 * (pbox["min"][2] + pbox["max"][2])),
            0.32, 0.34, 0.095, 11.6,
        ),
    ]
    for center, rx, rz, h, sd in terrace_drifts:
        _add_snow_cushion_to_bm(ledge_bm, center, rx, rz, h, seed=sd)

    flue = arch["chimney"]["flueBox"]
    fy_top = flue["max"][1] + 0.01
    fcx = 0.5 * (flue["min"][0] + flue["max"][0])
    fcz = 0.5 * (flue["min"][2] + flue["max"][2])
    _add_snow_cushion_to_bm(ledge_bm, (fcx, fy_top, flue["min"][2] + 0.08), 0.30, 0.09, 0.055, seed=14.1)
    _add_snow_cushion_to_bm(ledge_bm, (fcx, fy_top, flue["max"][2] - 0.08), 0.30, 0.09, 0.055, seed=15.2)
    _add_snow_cushion_to_bm(ledge_bm, (flue["min"][0] + 0.07, fy_top, fcz), 0.08, 0.40, 0.050, seed=16.3)
    _add_snow_cushion_to_bm(ledge_bm, (flue["max"][0] - 0.07, fy_top, fcz), 0.08, 0.40, 0.050, seed=17.4)

    snow_objs.append(_create_mesh_object(
        name="Snow_Cap_Terrace_Ledges",
        bm=ledge_bm,
        parent_empty=snow_parent,
        materials=[snow_mat],
        smooth=True,
        add_uv=True,
        uv_scale=0.6,
    ))

    # 4. Yard Boulders & Pine Bough Snow Cushions
    rock_snow_bm = bmesh.new()
    for r_idx, rspec in enumerate(snow_rock_specs):
        _add_snow_cushion_to_bm(
            rock_snow_bm,
            (rspec["x"], rspec["y_top"] - 0.055, rspec["z"]),
            rspec["rx"] * 0.90,
            rspec["rz"] * 0.90,
            min(0.065, rspec["h"] * 0.76),
            seed=21.0 + r_idx * 3.1,
        )
    for p_idx, pad in enumerate(pine_snow_pads):
        _add_snow_cushion_to_bm(
            rock_snow_bm,
            (pad["x"], pad["y_top"] - 0.045, pad["z"]),
            pad["rx"] * 0.88,
            pad["rz"] * 0.88,
            min(0.060, pad["h"] * 0.82),
            seed=71.0 + p_idx * 2.7,
        )
    snow_objs.append(_create_mesh_object(
        name="Snow_Cap_Boulders_And_Foliage",
        bm=rock_snow_bm,
        parent_empty=snow_parent,
        materials=[snow_mat],
        smooth=True,
        add_uv=True,
        uv_scale=0.6,
    ))

    # 5. Continuous Contoured Garden Snow-Drift Blanket conforming to Yard Planting Beds
    plinth_b = arch["plinth"]["yardGravelBox"]
    sx_min = plinth_b["min"][0] + 0.14
    sx_max = plinth_b["max"][0] - 0.14
    sz_min = plinth_b["min"][2] + 0.14
    sz_max = plinth_b["max"][2] - 0.14

    yard_snow_exclusions = [
        (-4.65, 4.65, -3.45, 2.35),   # foundation & hearth/firewood clearance
        (-4.95, 5.75, 2.10, 4.95),    # deckFront
        (4.35, 5.75, -2.55, 2.30),    # deckEast
        (-3.55, 4.15, 4.70, 7.45),    # front stone steps + dark basalt flagstone courtyard
    ]

    def yard_snow_mask(x: float, z: float) -> bool:
        if x < sx_min or x > sx_max or z < sz_min or z > sz_max:
            return False
        for ex in yard_snow_exclusions:
            if _box_distance_xz(x, z, *ex) <= 0.0:
                return False
        return True

    def yard_snow_base_y(x: float, z: float) -> float:
        gy, _ = yard_fn(x, z)
        return max(0.006, gy - 0.008)

    def yard_snow_thickness(x: float, z: float) -> float:
        gy, moss = yard_fn(x, z)
        d_excl = min(_box_distance_xz(x, z, *ex) for ex in yard_snow_exclusions)
        d_edge = min(x - sx_min, sx_max - x, z - sz_min, sz_max - z)
        feather = _smoothstep(0.0, 0.70, min(d_excl, d_edge))
        wave = 0.022 * (math.sin(x * 0.72 + z * 0.48) * math.cos(z * 0.65 - x * 0.35) + 0.5)
        return max(0.016, (0.048 + 0.055 * moss + wave) * (0.30 + 0.70 * feather))

    snow_objs.append(_build_volumetric_snow_sheet(
        name="Snow_Cap_Yard_Mounds",
        x_min=sx_min,
        x_max=sx_max,
        z_min=sz_min,
        z_max=sz_max,
        nx=38,
        nz=34,
        inside_mask_fn=yard_snow_mask,
        base_y_fn=yard_snow_base_y,
        thickness_fn=yard_snow_thickness,
        parent_empty=snow_parent,
        snow_mat=snow_mat,
    ))

    return snow_objs


# ---------------------------------------------------------------------------
# Section 4: Watertight Low-Poly GTA Collision Mesh (`Col_Walkable`)
# ---------------------------------------------------------------------------

def _add_sloped_ramp_prism(
    bm: bmesh.types.BMesh,
    p_bot_center_three: Tuple[float, float, float],
    p_top_center_three: Tuple[float, float, float],
    width: float,
    lateral_axis: str,
    slab_thickness: float = 0.14,
) -> None:
    """Create a watertight closed 6-face sloped ramp prism in Blender coords."""
    hw = 0.5 * width
    x0, y0, z0 = p_bot_center_three
    x1, y1, z1 = p_top_center_three

    if lateral_axis == "z":
        top_three = [
            (x0, y0, z0 - hw),
            (x0, y0, z0 + hw),
            (x1, y1, z1 + hw),
            (x1, y1, z1 - hw),
        ]
    else:
        top_three = [
            (x0 - hw, y0, z0),
            (x0 + hw, y0, z0),
            (x1 + hw, y1, z1),
            (x1 - hw, y1, z1),
        ]

    bot_three = [(px, py - slab_thickness, pz) for (px, py, pz) in top_three]
    tv = [bm.verts.new(t2b(*p)) for p in top_three]
    bv = [bm.verts.new(t2b(*p)) for p in bot_three]

    bm.faces.new((tv[0], tv[1], tv[2], tv[3]))
    bm.faces.new((bv[3], bv[2], bv[1], bv[0]))
    for i in range(4):
        j = (i + 1) % 4
        bm.faces.new((bv[i], bv[j], tv[j], tv[i]))


def _subtract_intervals_1d(
    base_intervals: List[Tuple[float, float]],
    cut: Tuple[float, float],
) -> List[Tuple[float, float]]:
    """Subtract a 1D interval [cut0, cut1] from a list of disjoint [a, b] intervals."""
    c0, c1 = cut
    out: List[Tuple[float, float]] = []
    for a, b in base_intervals:
        if c1 <= a + 1e-5 or c0 >= b - 1e-5:
            out.append((a, b))
        else:
            if c0 > a + 1e-5:
                out.append((a, c0))
            if c1 < b - 1e-5:
                out.append((c1, b))
    return out


def _get_passable_opening_span(opening: dict, layout: dict) -> Optional[Tuple[float, float, float, float]]:
    """Return passable (u_min, u_max, y_min, y_max) along wall axis for doors/portals, else None."""
    otype = opening.get("type", "")
    if otype not in ("door", "sliding_door", "portal"):
        return None

    omin = opening["min"]
    omax = opening["max"]
    dx = omax[0] - omin[0]
    dz = omax[2] - omin[2]
    axis_is_z = dx > dz

    u0, u1 = (omin[0], omax[0]) if axis_is_z else (omin[2], omax[2])

    if otype == "sliding_door":
        dsegs = layout.get("minimap", {}).get("doorwaySegments", [])
        for seg in dsegs:
            if seg["id"] == opening["id"]:
                if axis_is_z:
                    u0 = min(seg["start"][0], seg["end"][0])
                    u1 = max(seg["start"][0], seg["end"][0])
                else:
                    u0 = min(seg["start"][1], seg["end"][1])
                    u1 = max(seg["start"][1], seg["end"][1])
                break
        else:
            u1 = u0 + float(opening["clearWidth"])

    return (float(u0), float(u1), float(omin[1]), float(omax[1]))


def _build_colliders(
    layout: dict,
    groups: dict,
    mats: Dict[str, bpy.types.Material],
) -> Tuple[List[bpy.types.Object], List[dict]]:
    """Build watertight low-poly collision proxies under `Col_Walkable`."""
    col_parent = groups["Col_Walkable"]
    col_mat = mats["collider"]
    arch = layout["architecture"]
    floors = arch["floors"]
    stairs = arch["stairs"]
    col_objs: List[bpy.types.Object] = []
    blocker_boxes_three: List[dict] = []

    def add_col_box(
        bm: bmesh.types.BMesh,
        bmin_three: Tuple[float, float, float],
        bmax_three: Tuple[float, float, float],
        record_blocker_id: Optional[str] = None,
    ) -> None:
        bmin_bl, bmax_bl = box_t2b(bmin_three, bmax_three)
        _add_box_to_bm(bm, bmin_bl, bmax_bl, mat_index=0)
        if record_blocker_id is not None:
            blocker_boxes_three.append({
                "id": record_blocker_id,
                "min": tuple(float(v) for v in bmin_three),
                "max": tuple(float(v) for v in bmax_three),
            })

    # 1. Walkable Floor Slabs & Smooth Stair Ramps
    fl_bm = bmesh.new()

    plinth_b = arch["plinth"]["yardGravelBox"]
    add_col_box(fl_bm, (plinth_b["min"][0], -0.22, plinth_b["min"][2]), (plinth_b["max"][0], 0.0, plinth_b["max"][2]))

    gc = floors["groundCabin"]["box"]
    add_col_box(fl_bm, (gc["min"][0], 0.0, gc["min"][2]), (gc["max"][0], floors["groundCabin"]["topY"], gc["max"][2]))

    df = floors["deckFront"]["box"]
    add_col_box(fl_bm, (df["min"][0], 0.0, df["min"][2]), (df["max"][0], floors["deckFront"]["topY"], df["max"][2]))
    de = floors["deckEast"]["box"]
    add_col_box(fl_bm, (de["min"][0], 0.0, de["min"][2]), (de["max"][0], floors["deckEast"]["topY"], de["max"][2]))

    # Smooth micro threshold ramps at Front Entry & Patio Sliding Doors (0.24 -> 0.28m)
    _add_sloped_ramp_prism(fl_bm, (-2.77, 0.24, 2.34), (-2.77, 0.28, 2.08), width=1.26, lateral_axis="x", slab_thickness=0.10)
    _add_sloped_ramp_prism(fl_bm, (1.65, 0.24, 2.34), (1.65, 0.28, 2.08), width=1.30, lateral_axis="x", slab_thickness=0.10)

    # Smooth exterior front stone steps ramp (0.0 -> 0.24m)
    _add_sloped_ramp_prism(
        fl_bm,
        p_bot_center_three=(0.30, 0.0, 6.26),
        p_top_center_three=(0.30, floors["deckFront"]["topY"], 4.78),
        width=6.80,
        lateral_axis="x",
        slab_thickness=0.16,
    )

    # Interior L-turn floating stairs smooth ramps + mid-landing + flush Z=-1.66 seam seal
    leg1_rc = stairs["leg1"]["rampCollider"]
    _add_sloped_ramp_prism(
        fl_bm,
        p_bot_center_three=tuple(leg1_rc["startBottom"]),
        p_top_center_three=tuple(leg1_rc["endTop"]),
        width=float(leg1_rc["width"]),
        lateral_axis="z",
        slab_thickness=0.14,
    )

    ml = stairs["midLanding"]["box"]
    add_col_box(
        fl_bm,
        (ml["min"][0] - 0.02, ml["min"][1] - 0.04, ml["min"][2] - 0.02),
        (ml["max"][0], stairs["midLanding"]["topY"], ml["max"][2] + 0.02),
    )

    leg2_rc = stairs["leg2"]["rampCollider"]
    _add_sloped_ramp_prism(
        fl_bm,
        p_bot_center_three=tuple(leg2_rc["startBottom"]),
        p_top_center_three=tuple(leg2_rc["endTop"]),
        width=float(leg2_rc["width"]),
        lateral_axis="x",
        slab_thickness=0.14,
    )
    add_col_box(
        fl_bm,
        (stairs["leg2"]["xMin"], 3.14, stairs["leg2"]["zEnd"] - 0.04),
        (stairs["leg2"]["xMax"], 3.28, stairs["leg2"]["zEnd"] + 0.02),
    )

    for seg in floors["loftMezzanine"]["solidSegments"]:
        add_col_box(fl_bm, tuple(seg["min"]), tuple(seg["max"]))

    ut = floors["upperRoofTerrace"]["box"]
    add_col_box(fl_bm, tuple(ut["min"]), tuple(ut["max"]))

    col_objs.append(_create_mesh_object(
        name="Col_Floors_And_Ramps",
        bm=fl_bm,
        parent_empty=col_parent,
        materials=[col_mat],
        smooth=False,
        add_uv=False,
    ))

    # 2. Solid Wall Colliders with ALL 5 Doorways/Portals 100% OPEN
    wall_bm = bmesh.new()

    for wall in arch["walls"]:
        wid = wall["id"]
        axis = wall["axis"]
        wmin = wall["box"]["min"]
        wmax = wall["box"]["max"]

        zones: List[Tuple[float, float, float, float]] = []
        if "heightZones" in wall and wall["heightZones"]:
            for hz in wall["heightZones"]:
                if axis == "z":
                    zones.append((float(hz["minX"]), float(hz["maxX"]), float(hz["minY"]), float(hz["maxY"])))
                else:
                    zones.append((float(hz["minZ"]), float(hz["maxZ"]), float(hz["minY"]), float(hz["maxY"])))
        else:
            if axis == "z":
                zones.append((float(wmin[0]), float(wmax[0]), float(wmin[1]), float(wmax[1])))
            else:
                zones.append((float(wmin[2]), float(wmax[2]), float(wmin[1]), float(wmax[1])))

        passable = []
        for op in wall.get("openings", []):
            span = _get_passable_opening_span(op, layout)
            if span is not None:
                passable.append((op["id"], span))

        for z_idx, (zu0, zu1, zy0, zy1) in enumerate(zones):
            full_height_spans = [(zu0, zu1)]
            header_boxes: List[Tuple[float, float, float, float]] = []

            for op_id, (ou0, ou1, oy0, oy1) in passable:
                cu0 = max(zu0, ou0)
                cu1 = min(zu1, ou1)
                if cu1 <= cu0 + 1e-5:
                    continue
                full_height_spans = _subtract_intervals_1d(full_height_spans, (cu0, cu1))
                if zy1 > oy1 + 1e-4:
                    header_boxes.append((cu0, cu1, oy1, zy1))
                if oy0 > zy0 + 1e-4:
                    header_boxes.append((cu0, cu1, zy0, oy0))

            for s_idx, (su0, su1) in enumerate(full_height_spans):
                if axis == "z":
                    add_col_box(wall_bm, (su0, zy0, wmin[2]), (su1, zy1, wmax[2]), f"{wid}_z{z_idx}_s{s_idx}")
                else:
                    add_col_box(wall_bm, (wmin[0], zy0, su0), (wmax[0], zy1, su1), f"{wid}_z{z_idx}_s{s_idx}")

            for h_idx, (hu0, hu1, hy0, hy1) in enumerate(header_boxes):
                if axis == "z":
                    add_col_box(wall_bm, (hu0, hy0, wmin[2]), (hu1, hy1, wmax[2]), f"{wid}_hdr{h_idx}")
                else:
                    add_col_box(wall_bm, (wmin[0], hy0, hu0), (wmax[0], hy1, hu1), f"{wid}_hdr{h_idx}")

    hearth = arch["chimney"]["hearthBaseBox"]
    add_col_box(
        wall_bm,
        (hearth["min"][0], hearth["min"][1], hearth["min"][2]),
        (hearth["max"][0], 3.28, hearth["max"][2]),
        "Col_Chimney_Hearth",
    )

    col_objs.append(_create_mesh_object(
        name="Col_Walls",
        bm=wall_bm,
        parent_empty=col_parent,
        materials=[col_mat],
        smooth=False,
        add_uv=False,
    ))

    # 3. Guardrails (Mezzanine Balustrades, Roof Terrace Rails, Stair Guard, Plinth Boundary)
    guard_bm = bmesh.new()
    rail_top_y = 4.48

    add_col_box(guard_bm, (-1.40, 3.28, 0.32), (-0.72, rail_top_y, 0.40), "Col_Balustrade_Overlook_South")
    add_col_box(guard_bm, (-0.80, 3.28, -1.66), (-0.72, rail_top_y, 0.40), "Col_Balustrade_Stairwell_West")
    add_col_box(guard_bm, (0.48, 3.28, -1.66), (0.56, rail_top_y, 0.40), "Col_Balustrade_Stairwell_East")

    _add_sloped_ramp_prism(
        guard_bm,
        p_bot_center_three=(-0.76, 1.2175 + 1.15, 0.74),
        p_top_center_three=(-0.76, 3.28 + 1.15, -1.66),
        width=0.08,
        lateral_axis="x",
        slab_thickness=1.15,
    )

    add_col_box(guard_bm, (-4.40, 3.28, -3.22), (-1.40, rail_top_y, -3.02), "Col_Terrace_Rail_North")
    add_col_box(guard_bm, (-4.40, 3.28, -3.22), (-4.22, rail_top_y, -0.20), "Col_Terrace_Rail_West")

    pbox = floors["upperRoofTerrace"]["planterBox"]
    add_col_box(
        guard_bm,
        (pbox["min"][0], pbox["min"][1], pbox["min"][2]),
        (pbox["max"][0], pbox["max"][1] + 0.40, pbox["max"][2]),
        "Col_Terrace_Planter",
    )

    pb = layout["walkConstraints"]["plinthWalkBoundsXZ"]
    pw_t = 0.25
    pw_h = 3.20
    add_col_box(guard_bm, (pb["minX"] - pw_t, 0.0, pb["minZ"] - pw_t), (pb["maxX"] + pw_t, pw_h, pb["minZ"]), "Col_Plinth_North")
    add_col_box(guard_bm, (pb["minX"] - pw_t, 0.0, pb["maxZ"]), (pb["maxX"] + pw_t, pw_h, pb["maxZ"] + pw_t), "Col_Plinth_South")
    add_col_box(guard_bm, (pb["minX"] - pw_t, 0.0, pb["minZ"]), (pb["minX"], pw_h, pb["maxZ"]), "Col_Plinth_West")
    add_col_box(guard_bm, (pb["maxX"], 0.0, pb["minZ"]), (pb["maxX"] + pw_t, pw_h, pb["maxZ"]), "Col_Plinth_East")

    col_objs.append(_create_mesh_object(
        name="Col_Guardrails_And_Bounds",
        bm=guard_bm,
        parent_empty=col_parent,
        materials=[col_mat],
        smooth=False,
        add_uv=False,
    ))

    # 4. Simple Low-Poly Furniture & Tree-Trunk Blocker Boxes
    furn_bm = bmesh.new()
    for fspec in arch["furnitureFootprints"]:
        if fspec.get("walkable", False):
            continue
        fmin = tuple(float(v) for v in fspec["min"])
        fmax = tuple(float(v) for v in fspec["max"])
        add_col_box(furn_bm, fmin, fmax, f"Col_{fspec['id']}")

    add_col_box(furn_bm, (-4.78, 0.0, -0.22), (-4.42, 0.96, 0.92), "Col_Firewood_Rack")

    for tspec in arch["trees"]:
        tx, _, tz = tspec["position"]
        tr = float(tspec["trunkRadius"]) + 0.06
        add_col_box(
            furn_bm,
            (tx - tr, 0.0, tz - tr),
            (tx + tr, min(2.4, float(tspec["height"])), tz + tr),
            f"Col_{tspec['id']}",
        )

    col_objs.append(_create_mesh_object(
        name="Col_Furniture_And_Trees",
        bm=furn_bm,
        parent_empty=col_parent,
        materials=[col_mat],
        smooth=False,
        add_uv=False,
    ))

    return col_objs, blocker_boxes_three


# ---------------------------------------------------------------------------
# Public Entrypoint
# ---------------------------------------------------------------------------

def build_landscape(layout: dict, groups: dict, assets_dir: str) -> dict:
    """Build the complete cabin diorama landscape, foliage, snow overlay & colliders."""
    required_groups = (
        "Cabin_Static",
        "Roof_Detachable",
        "Lights_Emissive",
        "Window_Glass",
        "Foliage_Crowns",
        "Tree_Trunks",
        "Snow_Overlay",
        "Col_Walkable",
    )
    missing = [g for g in required_groups if g not in groups or groups[g] is None]
    if missing:
        raise ValueError(f"build_landscape: missing required group Empties: {missing}")

    mats = _build_material_library()
    yard_fn = _make_yard_height_fn(layout)
    cache = _CC0AssetCache(assets_dir)

    try:
        terrain_obj = _build_yard_ground_mesh(layout, groups, mats, yard_fn)
        flagstone_obj, flagstone_count = _build_basalt_flagstones(layout, groups, mats, yard_fn)
        boulder_objs, snow_rock_specs, firewood_objs = _build_boulders_and_firewood(
            layout, groups, mats, cache, yard_fn,
        )

        foliage_res = _build_all_trees_and_shrubs(layout, groups, mats, yard_fn)

        snow_objs = _build_snow_overlay(
            layout,
            groups,
            mats,
            yard_fn,
            snow_rock_specs,
            foliage_res["pine_snow_pads"],
        )

        collider_objs, blocker_boxes_three = _build_colliders(layout, groups, mats)
    finally:
        cache.cleanup_templates()

    return {
        "terrainObject": terrain_obj.name,
        "flagstoneObject": flagstone_obj.name,
        "flagstoneCount": flagstone_count,
        "boulderCount": len(boulder_objs),
        "firewoodObjects": [o.name for o in firewood_objs],
        "treeTrunkCount": len(foliage_res["trunks"]),
        "foliageCrownCount": len(foliage_res["crowns"]),
        "snowOverlayCount": len(snow_objs),
        "colliderMeshCount": len(collider_objs),
        "colliderBlockerCount": len(blocker_boxes_three),
        "colliderBlockers": blocker_boxes_three,
        "foliageMaterials": [
            "Mat_Foliage_Pine",
            "Mat_Foliage_Maple",
            "Mat_Foliage_Birch",
            "Mat_Foliage_Shrub",
        ],
        "snowMaterial": "Mat_Snow_Cap",
    }


# ---------------------------------------------------------------------------
# Standalone Smoke-Test & Walk-Waypoint Audit Harness
# ---------------------------------------------------------------------------

def _run_self_test() -> None:
    import json
    from pathlib import Path

    script_dir = Path(__file__).resolve().parent
    layout_path = script_dir / "cabin_layout.json"
    assets_dir = script_dir / "assets_cc0"

    with layout_path.open("r", encoding="utf-8") as fh:
        layout = json.load(fh)

    bpy.ops.wm.read_factory_settings(use_empty=True)

    group_names = (
        "Cabin_Static",
        "Roof_Detachable",
        "Lights_Emissive",
        "Window_Glass",
        "Foliage_Crowns",
        "Tree_Trunks",
        "Snow_Overlay",
        "Col_Walkable",
    )
    groups: Dict[str, bpy.types.Object] = {}
    for gname in group_names:
        emp = bpy.data.objects.new(gname, None)
        emp.empty_display_type = "PLAIN_AXES"
        emp.location = (0.0, 0.0, 0.0)
        bpy.context.scene.collection.objects.link(emp)
        groups[gname] = emp

    result = build_landscape(layout, groups, str(assets_dir))
    bpy.context.view_layer.update()

    # 1. Verify expected groups populated
    expected_populated = ("Cabin_Static", "Tree_Trunks", "Foliage_Crowns", "Snow_Overlay", "Col_Walkable")
    group_counts: Dict[str, int] = {}
    group_tris: Dict[str, int] = {}
    for gname in group_names:
        children = [o for o in bpy.context.scene.objects if o.parent == groups[gname]]
        group_counts[gname] = len(children)
        group_tris[gname] = sum(
            sum(max(0, len(p.vertices) - 2) for p in o.data.polygons)
            for o in children if o.type == "MESH"
        )
    for gname in expected_populated:
        assert group_counts[gname] > 0, f"Group {gname} is empty!"

    # 2. Verify strict Trunk vs Foliage separation, custom normals & vertex colors on ALL Foliage_Crowns
    foliage_children = [o for o in bpy.context.scene.objects if o.parent == groups["Foliage_Crowns"]]
    trunk_children = [o for o in bpy.context.scene.objects if o.parent == groups["Tree_Trunks"]]
    assert len(trunk_children) == len(layout["architecture"]["trees"])
    found_foliage_mats = set()
    for obj in foliage_children:
        assert obj.data.has_custom_normals, f"{obj.name} missing custom blended spherical normals!"
        assert obj.data.color_attributes.get("Col") is not None, f"{obj.name} missing vertex color depth!"
        for slot in obj.material_slots:
            assert slot.material is not None
            found_foliage_mats.add(slot.material.name)
            assert slot.material.name.startswith("Mat_Foliage_")
    for req_mat in ("Mat_Foliage_Pine", "Mat_Foliage_Maple", "Mat_Foliage_Birch", "Mat_Foliage_Shrub"):
        assert req_mat in found_foliage_mats, f"Missing semantic seasonal material: {req_mat}"

    # 3. Verify ZERO foliage vertices encroach on any garden bollard shaft (Bollard_01..08)
    bollards = layout["architecture"]["gardenBollards"]
    for obj in foliage_children:
        if obj.name == "Terrace_Planter_Foliage":
            continue
        for v in obj.data.vertices:
            w = obj.matrix_world @ v.co
            vx, vy, vz = w.x, w.z, -w.y
            if vy > 0.72:
                continue
            for bol in bollards:
                bx, _, bz = bol["position"]
                d = math.hypot(vx - bx, vz - bz)
                assert d >= (bol["radius"] + 0.08), (
                    f"Foliage {obj.name} vertex ({vx:.2f},{vz:.2f}) touches {bol['id']} (d={d:.3f}m)!"
                )

    # 4. Verify Snow_Overlay material & chimney clearance
    snow_children = [o for o in bpy.context.scene.objects if o.parent == groups["Snow_Overlay"]]
    assert len(snow_children) >= 4
    flue = layout["architecture"]["chimney"]["flueBox"]
    snow_roof = bpy.data.objects["Snow_Cap_Roof_Main"]
    for v in snow_roof.data.vertices:
        w = snow_roof.matrix_world @ v.co
        tx, tz = w.x, -w.y
        assert not (flue["min"][0] <= tx <= flue["max"][0] and flue["min"][2] <= tz <= flue["max"][2]), (
            "Snow_Cap_Roof_Main penetrates chimney flue!"
        )

    # 5. Verify all 16 GTA walk waypoints (playerRadius = 0.34m, height = 1.8m)
    player_r = float(layout["walkConstraints"]["playerRadius"])
    player_h = float(layout["walkConstraints"]["playerHeight"])
    walk_waypoints = [
        ("wp01_yard_flagstones", (0.30, 0.0, 6.65)),
        ("wp02_front_steps_ramp", (0.30, 0.12, 5.52)),
        ("wp03_front_deck_center", (0.20, 0.24, 3.60)),
        ("wp04_front_door_approach", (-2.77, 0.24, 3.30)),
        ("wp05_front_door_portal", (-2.77, 0.28, 2.08)),
        ("wp06_living_spawn", (-2.77, 0.28, 1.25)),
        ("wp07_living_north_corridor", (-1.80, 0.28, -1.90)),
        ("wp08_portal_living_study", (0.60, 0.28, -2.25)),
        ("wp09_study_center", (1.65, 0.28, -1.40)),
        ("wp10_portal_study_wellness", (1.65, 0.28, 0.40)),
        ("wp11_wellness_center", (1.65, 0.28, 1.25)),
        ("wp12_patio_sliding_portal", (1.65, 0.28, 2.08)),
        ("wp13_stairs_mid_landing", (-0.12, 1.2175, 1.34)),
        ("wp14_loft_north_bridge", (-0.12, 3.28, -2.25)),
        ("wp15_loft_bedroom_walkway", (1.05, 3.28, -0.45)),
        ("wp16_portal_loft_terrace", (-1.28, 3.28, -2.28)),
    ]

    blockers = result["colliderBlockers"]
    for wp_name, (wx, wy, wz) in walk_waypoints:
        cy_min = wy + 0.14
        cy_max = wy + player_h - 0.05
        for blk in blockers:
            bmin, bmax = blk["min"], blk["max"]
            if bmax[1] <= cy_min or bmin[1] >= cy_max:
                continue
            dist_xz = _box_distance_xz(wx, wz, bmin[0], bmax[0], bmin[2], bmax[2])
            assert dist_xz >= player_r - 1e-4, (
                f"Waypoint {wp_name} collides with {blk['id']} (d={dist_xz:.3f}m < {player_r}m)"
            )

    floor_obj = bpy.data.objects["Col_Floors_And_Ramps"]
    inv_m = floor_obj.matrix_world.inverted()
    for wp_name, (wx, wy, wz) in walk_waypoints:
        origin_bl = inv_m @ t2b_vec((wx, wy + 0.40, wz))
        hit, loc, _, _ = floor_obj.ray_cast(origin_bl, Vector((0.0, 0.0, -1.0)), distance=0.80)
        assert hit and abs(loc.z - wy) <= 0.08, f"Waypoint {wp_name} floor check failed"

    for cobj in [o for o in bpy.context.scene.objects if o.parent == groups["Col_Walkable"]]:
        bm = bmesh.new()
        bm.from_mesh(cobj.data)
        non_manifold = [e for e in bm.edges if not e.is_manifold]
        bm.free()
        assert len(non_manifold) == 0, f"Collider {cobj.name} has {len(non_manifold)} non-manifold edges!"

    total_tris = sum(group_tris.values())
    print("=== build_landscape.py SELF-TEST PASS ===")
    print(f"Group object counts: {group_counts}")
    print(f"Group triangle counts: {group_tris} (total={total_tris})")
    print(f"Trees: {result['treeTrunkCount']} trunks | Foliage objects: {result['foliageCrownCount']} (blended normals + Col + bollard-clear)")
    print(f"Semantic foliage mats: {sorted(found_foliage_mats)}")
    print(f"Flagstones: {result['flagstoneCount']} | Boulders: {result['boulderCount']} | Snow meshes: {result['snowOverlayCount']}")
    print(f"Colliders: {result['colliderMeshCount']} watertight meshes ({result['colliderBlockerCount']} blocker boxes)")
    print(f"Walk waypoints audited: {len(walk_waypoints)}/16 PASS (clearance >= {player_r}m & floor raycast verified)")


if __name__ == "__main__":
    _run_self_test()
