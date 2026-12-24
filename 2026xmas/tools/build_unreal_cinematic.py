#!/usr/bin/env python3
"""Build the Unreal source level, camera rail, sequence and MRQ config."""
import math
import json
from pathlib import Path
import unreal

PROJECT = '/Users/paul/Dev/paulpaul199722.github.io/2026xmas/unreal/ChristmasEveRoute'
LEVEL_PATH = '/Game/Cinematics/ChristmasEveRoute'
SEQUENCE_PATH = '/Game/Cinematics/HKChristmasEve'
CONFIG_PATH = '/Game/Cinematics/HKChristmasEve_Render'
ROUTE_JSON = Path(PROJECT).parent.parent / 'assets' / 'hk-route.json'
HK_ORIGIN = (22.2819, 114.1582)
UE_UNITS_PER_METER = 100.0

MESHES = [
    ('KaiTak_Airside', '/Game/Landmarks/hk-landmarks/StaticMeshes/KaiTak_Airside', unreal.Vector(394452.0, 535449.0, 0.0)),
    ('Victoria_Harbour', '/Game/Landmarks/hk-landmarks/StaticMeshes/Victoria_Harbour', unreal.Vector(152444.0, 159188.0, 0.0)),
    ('WanChai_LeeTung', '/Game/Landmarks/hk-landmarks/StaticMeshes/WanChai_LeeTung', unreal.Vector(123613.0, -82377.0, 0.0)),
    ('Central_StatueSquare', '/Game/Landmarks/hk-landmarks/StaticMeshes/Central_StatueSquare', unreal.Vector(0.0, 0.0, 0.0)),
]


def ensure_folder(path):
    unreal.EditorAssetLibrary.make_directory(path)


def look_at(location, target):
    return unreal.MathLibrary.find_look_at_rotation(location, target)


def load_shared_route():
    """Load the local, key-free route contract shared by web and UE.

    The route builder may be run before the official pedestrian export exists.
    In that case the UE build stays usable and records the missing-data state in
    the manifest instead of silently inventing a straight-line route.
    """
    if not ROUTE_JSON.exists():
        unreal.log_warning('HK route JSON not found: %s' % ROUTE_JSON)
        return {"version": 1, "segments": [], "source_status": "missing"}
    try:
        with ROUTE_JSON.open('r', encoding='utf-8') as handle:
            data = json.load(handle)
    except Exception as exc:
        unreal.log_error('Unable to parse HK route JSON: %s' % exc)
        return {"version": 1, "segments": [], "source_status": "invalid"}
    segments = data.get('legs') or data.get('segments') or data.get('routes') or []
    if not isinstance(segments, list):
        unreal.log_error('HK route JSON segments must be an array')
        return {"version": 1, "segments": [], "source_status": "invalid"}
    coordinate_order = str(data.get('coordinateOrder', 'lon,lat,z')).lower().replace(' ', '')
    lat_first = ('latitude' in coordinate_order and 'longitude' in coordinate_order) or coordinate_order.startswith('[lat,lon') or coordinate_order.startswith('lat,lon')
    normalized = []
    for segment in segments:
        if not isinstance(segment, dict):
            continue
        copy = dict(segment)
        raw = copy.get('coordinates') or copy.get('coords') or []
        if isinstance(raw, dict):
            raw = raw.get('coordinates') or []
        if lat_first:
            copy['coordinates'] = [
                [point[1], point[0], *(point[2:3])]
                for point in raw
                if isinstance(point, (list, tuple)) and len(point) >= 2
            ]
        else:
            copy['coordinates'] = raw
        normalized.append(copy)
    data['segments'] = normalized
    data['source_status'] = 'loaded'
    return data


def segment_coords(segment):
    coords = segment.get('coordinates') or segment.get('coords') or []
    if isinstance(coords, dict):
        coords = coords.get('coordinates') or []
    result = []
    for item in coords:
        if not isinstance(item, (list, tuple)) or len(item) < 2:
            continue
        try:
            lat, lng = float(item[0]), float(item[1])
            z = float(item[2]) if len(item) > 2 and item[2] is not None else 0.0
            result.append((lng, lat, z))
        except (TypeError, ValueError):
            continue
    return result


def wgs84_to_ue(lng, lat, z=0.0):
    origin_lat, origin_lng = HK_ORIGIN
    cos_lat = math.cos(math.radians((lat + origin_lat) * 0.5))
    x = (lng - origin_lng) * 111320.0 * cos_lat * UE_UNITS_PER_METER
    y = (lat - origin_lat) * 111320.0 * UE_UNITS_PER_METER
    return unreal.Vector(x, y, z * UE_UNITS_PER_METER)


def add_route_splines(world, route_data):
    """Create one visible UE SplineComponent per shared route segment."""
    created = []
    for index, segment in enumerate(route_data.get('segments', [])):
        coords = segment_coords(segment)
        if len(coords) < 2:
            continue
        mode = str(segment.get('mode', 'walk')).lower()
        label = str(segment.get('id') or segment.get('name') or 'segment-%02d' % index)
        actor = unreal.EditorLevelLibrary.spawn_actor_from_class(unreal.Actor, unreal.Vector(0, 0, 0))
        actor.set_actor_label('HK Route Spline · %s · %s' % (mode.upper(), label))
        # UE 5.9's Python Actor wrapper does not expose add_instance_component.
        # Make the spline the actor root. Setting the editor property attaches
        # the component to the spawned actor and persists it with the level.
        spline = unreal.new_object(unreal.SplineComponent, actor, 'RouteSpline_%s' % index)
        actor.set_editor_property('root_component', spline)
        spline.set_editor_property('mobility', unreal.ComponentMobility.MOVABLE)
        spline.set_editor_property('closed_loop', False)
        for point in coords:
            spline.add_spline_point(wgs84_to_ue(*point), unreal.SplineCoordinateSpace.LOCAL, False)
        spline.update_spline()
        created.append((label, mode, coords, spline))
    if not created:
        unreal.log_warning('No route splines created. Waiting for local hk-route.json.')
    else:
        unreal.log('HK route splines created: %d segments' % len(created))
    return created


def flatten_route_points(splines):
    points = []
    for _, _, coords, _ in splines:
        points.extend(wgs84_to_ue(*p) for p in coords)
    return points


def camera_shots_from_route(route_points):
    if len(route_points) < 2:
        return []
    shots = []
    for fraction in (0.0, 0.34, 0.67, 1.0):
        idx = min(len(route_points) - 1, int(round(fraction * (len(route_points) - 1))))
        target = route_points[idx] + unreal.Vector(0, 0, 350.0)
        prev = route_points[max(0, idx - 1)]
        nxt = route_points[min(len(route_points) - 1, idx + 1)]
        direction = nxt - prev
        length = max(1.0, math.sqrt(direction.x ** 2 + direction.y ** 2))
        side = unreal.Vector(-direction.y / length, direction.x / length, 0.0)
        location = target + side * 2600.0 + unreal.Vector(0, 0, 3200.0)
        shots.append((location, target))
    return shots


def add_transform_keys(sequence, binding, keys):
    track = binding.add_track(unreal.MovieScene3DTransformTrack)
    section = track.add_section()
    section.set_range_seconds(0.0, 10.0)
    channels = section.get_all_channels()
    # Location XYZ, Rotation XYZ, Scale XYZ.
    for frame, location, rotation in keys:
        time = unreal.FrameNumber(int(frame))
        for channel, value in zip(channels[0:3], (location.x, location.y, location.z)):
            channel.add_key(time, float(value), 0.0, unreal.MovieSceneTimeUnit.DISPLAY_RATE)
        # Unreal Sequencer rotation channels are Euler X/Y/Z in degrees.
        for channel, value in zip(channels[3:6], (rotation.roll, rotation.pitch, rotation.yaw)):
            channel.add_key(time, float(value), 0.0, unreal.MovieSceneTimeUnit.DISPLAY_RATE)
        for channel in channels[6:9]:
            channel.set_default(1.0)
    return track


def main():
    ensure_folder('/Game/Cinematics')
    route_data = load_shared_route()
    # Create or reopen a clean source level in the project content folder.
    if unreal.EditorAssetLibrary.does_asset_exist(LEVEL_PATH):
        unreal.EditorLevelLibrary.load_level(LEVEL_PATH)
        for existing in list(unreal.EditorLevelLibrary.get_all_level_actors()):
            label = existing.get_actor_label() if hasattr(existing, 'get_actor_label') else ''
            if label.startswith('HK Route Spline') or isinstance(existing, (unreal.StaticMeshActor, unreal.DirectionalLight, unreal.PointLight, unreal.CineCameraActor)):
                unreal.EditorLevelLibrary.destroy_actor(existing)
    else:
        unreal.EditorLevelLibrary.new_level(LEVEL_PATH)
    world = unreal.EditorLevelLibrary.get_editor_world()
    if not world:
        raise RuntimeError('Unable to create Unreal level')

    # Large neutral ground plane.
    plane = unreal.load_asset('/Engine/BasicShapes/Plane')
    ground = unreal.EditorLevelLibrary.spawn_actor_from_class(unreal.StaticMeshActor, unreal.Vector(190000.0, 220000.0, -80.0))
    ground.set_actor_label('HK Route Ground')
    ground.static_mesh_component.set_static_mesh(plane)
    ground.set_actor_scale3d(unreal.Vector(6000.0, 6000.0, 1.0))

    # Import-produced landmark meshes, recentered from their glTF absolute node translations.
    for label, path, desired in MESHES:
        mesh = unreal.load_asset(path)
        if not mesh:
            raise RuntimeError('Missing mesh '+path)
        bounds = mesh.get_bounds()
        actor = unreal.EditorLevelLibrary.spawn_actor_from_class(unreal.StaticMeshActor, unreal.Vector(0, 0, 0))
        actor.set_actor_label(label)
        actor.static_mesh_component.set_static_mesh(mesh)
        actor.set_actor_location(unreal.Vector(desired.x - bounds.origin.x, desired.y - bounds.origin.y, 0.0), False, True)

    route_splines = add_route_splines(world, route_data)
    route_points = flatten_route_points(route_splines)

    # Warm night lighting and a harbour-blue fill.
    sun = unreal.EditorLevelLibrary.spawn_actor_from_class(unreal.DirectionalLight, unreal.Vector(0, 0, 80000))
    sun.set_actor_label('Moonlight')
    sun.set_actor_rotation(unreal.Rotator(-35.0, -25.0, 0.0), True)
    sun_component = sun.get_component_by_class(unreal.DirectionalLightComponent)
    sun_component.set_editor_property('intensity', 0.35)
    sun_component.set_editor_property('light_color', unreal.Color(115, 148, 255, 255))
    for label, loc, color, brightness in [
        ('Kai Tak Gold', unreal.Vector(394452, 535449, 12000), unreal.LinearColor(1.0, 0.45, 0.18, 1), 24000.0),
        ('Harbour Blue', unreal.Vector(152444, 159188, 9000), unreal.LinearColor(0.10, 0.35, 1.0, 1), 20000.0),
        ('Central Gold', unreal.Vector(0, 0, 9000), unreal.LinearColor(1.0, 0.55, 0.18, 1), 28000.0),
    ]:
        light = unreal.EditorLevelLibrary.spawn_actor_from_class(unreal.PointLight, loc)
        light.set_actor_label(label)
        light_component = light.get_component_by_class(unreal.PointLightComponent)
        light_component.set_editor_property('intensity', brightness)
        light_component.set_editor_property('light_color', unreal.Color(int(color.r * 255), int(color.g * 255), int(color.b * 255), 255))
        light_component.set_editor_property('attenuation_radius', 90000.0)

    # Level sequence with four composed camera shots. Hard camera cuts keep each
    # landmark in frame while the interactive web scene remains the continuous flight.
    tools = unreal.AssetToolsHelpers.get_asset_tools()
    old_seq = unreal.load_asset(SEQUENCE_PATH)
    if old_seq:
        unreal.EditorAssetLibrary.delete_asset(SEQUENCE_PATH)
    sequence = tools.create_asset('HKChristmasEve', '/Game/Cinematics', unreal.LevelSequence, unreal.LevelSequenceFactoryNew())
    sequence.set_display_rate(unreal.FrameRate(24, 1))
    sequence.set_playback_start(0)
    sequence.set_playback_end(240)
    cut_track = sequence.add_track(unreal.MovieSceneCameraCutTrack)
    route_shots = camera_shots_from_route(route_points)
    shots = []
    if len(route_shots) == 4:
        labels = ['Kai Tak Route', 'Victoria Harbour Route', 'Wan Chai Route', 'Central Route']
        for label, (location, target), start_frame, end_frame in zip(labels, route_shots, (0, 60, 120, 180), (60, 120, 180, 240)):
            shots.append((label, location, target, start_frame, end_frame))
    else:
        unreal.log_warning('Using legacy camera positions because shared route has no valid points')
        shots = [
            ('Kai Tak Airside', unreal.Vector(398000, 542000, 9000), unreal.Vector(394452, 535449, 1100), 0, 60),
            ('Victoria Harbour', unreal.Vector(166000, 173000, 9000), unreal.Vector(152444, 159188, 1400), 60, 120),
            ('Wan Chai Lee Tung', unreal.Vector(132000, -65000, 7200), unreal.Vector(123613, -82377, 1000), 120, 180),
            ('Central Statue Square', unreal.Vector(9000, 5000, 3800), unreal.Vector(0, 0, 900), 180, 240),
        ]
    for label, location, target, start_frame, end_frame in shots:
        camera = unreal.EditorLevelLibrary.spawn_actor_from_class(unreal.CineCameraActor, location)
        camera.set_actor_label('HK Shot · ' + label)
        camera.set_actor_location(location, False, True)
        camera.set_actor_rotation(look_at(location, target), True)
        binding = sequence.add_possessable(camera)
        cut = cut_track.add_section()
        cut.set_range_seconds(start_frame / 24.0, end_frame / 24.0)
        cut.set_camera_binding_id(sequence.get_binding_id(binding))

    unreal.EditorAssetLibrary.save_loaded_asset(sequence)
    unreal.EditorLevelLibrary.save_current_level()

    # MRQ config, PNG frames for deterministic post-encode.
    old_config = unreal.load_asset(CONFIG_PATH)
    if old_config:
        unreal.EditorAssetLibrary.delete_asset(CONFIG_PATH)
    config = tools.create_asset('HKChristmasEve_Render', '/Game/Cinematics', unreal.MoviePipelinePrimaryConfig, unreal.MoviePipelinePrimaryConfigFactory())
    output = config.find_or_add_setting_by_class(unreal.MoviePipelineOutputSetting)
    output.set_editor_property('output_directory', unreal.DirectoryPath(PROJECT + '/Rendered'))
    output.set_editor_property('file_name_format', 'HKChristmasEve.{frame_number}')
    output.set_editor_property('output_resolution', unreal.IntPoint(1280, 720))
    output.set_editor_property('use_custom_frame_rate', True)
    output.set_editor_property('output_frame_rate', unreal.FrameRate(24, 1))
    output.set_editor_property('override_existing_output', True)
    output.set_editor_property('zero_pad_frame_numbers', 4)
    config.find_or_add_setting_by_class(unreal.MoviePipelineDeferredPassBase)
    config.find_or_add_setting_by_class(unreal.MoviePipelineImageSequenceOutput_PNG)
    unreal.EditorAssetLibrary.save_loaded_asset(config)

    with open(PROJECT + '/build-manifest.txt', 'w') as f:
        f.write('engine=Unreal Engine 5.9\n')
        f.write('level=/Game/Cinematics/ChristmasEveRoute\n')
        f.write('sequence=/Game/Cinematics/HKChristmasEve\n')
        f.write('config=/Game/Cinematics/HKChristmasEve_Render\n')
        f.write('frames=0-240 @ 24fps\n')
        f.write('route_json=%s\n' % ROUTE_JSON)
        f.write('route_source_status=%s\n' % route_data.get('source_status', 'unknown'))
        f.write('route_segments=%d\n' % len(route_splines))
        f.write('route_coordinate_system=WGS84 lon,lat,z -> HK local UE cm\n')
    unreal.log('HK_UNREAL_BUILD_OK level=%s sequence=%s config=%s' % (LEVEL_PATH, SEQUENCE_PATH, CONFIG_PATH))

main()
