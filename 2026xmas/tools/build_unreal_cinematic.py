#!/usr/bin/env python3
"""Build the Unreal source level, camera rail, sequence and MRQ config."""
import math
import unreal

PROJECT = '/Users/paul/Dev/paulpaul199722.github.io/2026xmas/unreal/ChristmasEveRoute'
LEVEL_PATH = '/Game/Cinematics/ChristmasEveRoute'
SEQUENCE_PATH = '/Game/Cinematics/HKChristmasEve'
CONFIG_PATH = '/Game/Cinematics/HKChristmasEve_Render'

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
    # Create or reopen a clean source level in the project content folder.
    if unreal.EditorAssetLibrary.does_asset_exist(LEVEL_PATH):
        unreal.EditorLevelLibrary.load_level(LEVEL_PATH)
        for existing in list(unreal.EditorLevelLibrary.get_all_level_actors()):
            if isinstance(existing, (unreal.StaticMeshActor, unreal.DirectionalLight, unreal.PointLight, unreal.CineCameraActor)):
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
    unreal.log('HK_UNREAL_BUILD_OK level=%s sequence=%s config=%s' % (LEVEL_PATH, SEQUENCE_PATH, CONFIG_PATH))

main()
