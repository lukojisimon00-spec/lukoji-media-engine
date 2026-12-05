"""Rend toutes les images du plan à partir de trone.blend (frames/frame_0001.png …), en reprenant là où il s'est arrêté."""
import bpy, os
ICI = os.path.dirname(os.path.abspath(__file__))
bpy.ops.wm.open_mainfile(filepath=os.path.join(ICI, "trone.blend"))
s = bpy.context.scene
s.render.use_overwrite = False; s.render.use_placeholder = True
s.render.filepath = os.path.join(ICI, "frames", "frame_####")
bpy.ops.render.render(animation=True)
