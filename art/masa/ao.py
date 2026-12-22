import bpy,sys
S=sys.argv[sys.argv.index('--')+1]
bpy.ops.wm.open_mainfile(filepath=S+'/masa.blend');C=bpy.context;D=bpy.data;sc=C.scene;sc.render.engine='CYCLES'
p=C.preferences.addons['cycles'].preferences;p.compute_device_type='OPTIX';p.get_devices()
for d in p.devices:d.use=True
sc.cycles.device='GPU';sc.cycles.samples=256;w=D.worlds.new('w');sc.world=w;w.light_settings.distance=1.6
bpy.ops.mesh.primitive_plane_add(size=5,location=(0,0,-.001));f=C.object;m=D.materials.new('f');m.use_nodes=True;f.data.materials.append(m);im=D.images.new('ao',320,320);t=m.node_tree.nodes.new('ShaderNodeTexImage');t.image=im;m.node_tree.nodes.active=t
roots=[o for o in D.objects if o.parent is None and o.type=='EMPTY']
for r in roots:
    if r.name=='letters':continue
    for q in roots:
        for o in q.children_recursive:o.hide_render=q!=r
    bpy.ops.object.select_all(action='DESELECT');f.select_set(True);C.view_layer.objects.active=f;bpy.ops.object.bake(type='AO');im.filepath_raw=f'{S}/ao/{r.name}.png';im.file_format='PNG';im.save()
