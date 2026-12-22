import bpy,math,sys,random
from mathutils import Vector,Matrix
S=sys.argv[sys.argv.index('--')+1]
random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
C=bpy.context;D=bpy.data
M={}
def mat(n,c,r=.5,m=0,e=None):
    if n in M:return M[n]
    a=D.materials.new(n);a.use_nodes=True;b=a.node_tree.nodes['Principled BSDF']
    h=c.lstrip('#');rgb=[int(h[i:i+2],16)/255 for i in(0,2,4)];lin=[x/12.92 if x<=.04045 else((x+.055)/1.055)**2.4 for x in rgb]
    b.inputs['Base Color'].default_value=(*lin,1);b.inputs['Roughness'].default_value=r;b.inputs['Metallic'].default_value=m
    if e:b.inputs['Emission Color'].default_value=(*lin,1);b.inputs['Emission Strength'].default_value=e
    M[n]=a;return a
def empty(n,p=None,loc=(0,0,0)):
    o=D.objects.new(n,None);C.collection.objects.link(o);o.location=loc;o.parent=p;return o
def fin(o,n,m,p,bev=0,seg=3,smooth=True):
    o.name=n;o.data.materials.clear();o.data.materials.append(m);o.parent=p
    if bev:
        b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=seg;b.limit_method='ANGLE';b.angle_limit=math.radians(35);b.harden_normals=True
    if smooth:
        C.view_layer.objects.active=o;o.select_set(True)
        for f in o.data.polygons:f.use_smooth=True
        w=o.modifiers.new('w','WEIGHTED_NORMAL');w.keep_sharp=True
        o.select_set(False)
    return o
def box(n,s,l,m,p,bev=.02,rot=(0,0,0),seg=3):
    bpy.ops.mesh.primitive_cube_add(size=1,location=l,rotation=rot);o=C.object;o.scale=s;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);return fin(o,n,m,p,bev,seg)
def cyl(n,r,h,l,m,p,rot=(0,0,0),v=48,bev=.01,r2=None,seg=2):
    bpy.ops.mesh.primitive_cone_add(vertices=v,radius1=r,radius2=r if r2 is None else r2,depth=h,location=l,rotation=rot);return fin(C.object,n,m,p,bev,seg)
def sph(n,r,l,m,p,sc=(1,1,1),v=32):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=v,ring_count=v//2,radius=r,location=l);o=C.object;o.scale=sc;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);return fin(o,n,m,p)
def tube(n,pts,r,m,p,res=6,cyc=False):
    c=D.curves.new(n,'CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=3;c.resolution_u=res;c.use_fill_caps=True
    s=c.splines.new('BEZIER');s.bezier_points.add(len(pts)-1);s.use_cyclic_u=cyc
    for q,b in zip(pts,s.bezier_points):b.co=q;b.handle_left_type=b.handle_right_type='AUTO'
    o=D.objects.new(n,c);C.collection.objects.link(o);bpy.ops.object.select_all(action='DESELECT');o.select_set(True);C.view_layer.objects.active=o;bpy.ops.object.convert(target='MESH');o=C.object;return fin(o,n,m,p)
def beam(n,a,b,w,h,m,p,bev=.015):
    a,b=Vector(a),Vector(b);d=b-a;o=box(n,(w,h,d.length),(0,0,0),m,p,bev);o.matrix_local=Matrix.Translation((a+b)/2)@d.to_track_quat('Z','Y').to_matrix().to_4x4();return o
def rod(n,a,b,r,m,p,v=16):
    a,b=Vector(a),Vector(b);d=b-a;o=cyl(n,r,d.length,(0,0,0),m,p,v=v,bev=0);o.matrix_local=Matrix.Translation((a+b)/2)@d.to_track_quat('Z','Y').to_matrix().to_4x4();return o
def lathe(n,prof,m,p,l=(0,0,0),v=48):
    vs=[];fs=[]
    for i in range(v):
        t=2*math.pi*i/v
        for r,z in prof:vs.append((r*math.cos(t),r*math.sin(t),z))
    k=len(prof)
    for i in range(v):
        j=(i+1)%v
        for a in range(k-1):fs.append((i*k+a,j*k+a,j*k+a+1,i*k+a+1))
    me=D.meshes.new(n);me.from_pydata(vs,[],fs);me.update();o=D.objects.new(n,me);C.collection.objects.link(o);o.location=l
    C.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.remove_doubles(threshold=1e-5);bpy.ops.mesh.normals_make_consistent(inside=False);bpy.ops.object.mode_set(mode='OBJECT');o.select_set(False)
    return fin(o,n,m,p)
black=mat('black','#15161A',.45);rubber=mat('rubber','#1A1A1C',.8);alu=mat('alu','#C9CCD1',.32,.9);dark=mat('darkmetal','#3A3C42',.38,.8)
# ---------- ExoMind lamp
L=empty('exomind');H=2.3;R=.62
def hexa(n,r,h,z,m,bev=.02,seg=3):return cyl(n,r,h,(0,0,z),m,L,rot=(0,0,math.radians(30)),v=6,bev=bev,seg=seg)
hexa('lamp_base',R+.09,.16,.08,black,.03);hexa('lamp_foot',R+.03,.07,.19,dark,.012)
hexa('lamp_cap',R+.09,.13,H+.29,black,.03);hexa('lamp_capring',R+.03,.06,H+.20,dark,.012)
# plasma faces with 0..1 uv per side
def hexfaces(n,r,z0,z1,m):
    vs=[];fs=[]
    for i in range(6):
        for t in(i,i+1):
            a=math.radians(30+60*t)
            for z in(z0,z1):vs.append((r*math.cos(a),r*math.sin(a),z))
        k=i*4;fs.append((k,k+2,k+3,k+1))
    me=D.meshes.new(n);me.from_pydata(vs,[],fs);uv=me.uv_layers.new(name='UVMap')
    for i,f in enumerate(me.polygons):
        for li,co in zip(f.loop_indices,((i,0),(i+1,0),(i+1,1),(i,1))):uv.data[li].uv=co
    o=D.objects.new(n,me);C.collection.objects.link(o);me.materials.append(m);o.parent=L;return o
hexfaces('lamp_plasma',R-.05,.22,H+.18,mat('plasma','#120B08',.4));hexfaces('lamp_glass',R,.22,H+.18,mat('glass','#FFFFFF',.05))
for i in range(6):
    a=math.radians(30+60*i);rod(f'lamp_edge{i}',(R*math.cos(a),R*math.sin(a),.2),(R*math.cos(a),R*math.sin(a),H+.2),.018,dark,L,8)
# ---------- Rover (four yellow wheels, white body, rust legs, arm) after the team's real vehicle
V=empty('rover');white=mat('shell','#EEF0F1',.42);yel=mat('tyre','#E9B21A',.62);tread=mat('tread','#F4D78A',.6);leg=mat('leg','#6B2B22',.42,.35);mot=mat('motor','#F2C400',.4)
bz=1.02;box('body',(1.5,1.02,.5),(0,0,bz),white,V,.025)
for x in(-.75,.75):
    for y in(-.51,.51):box('frame',(.05,.05,.56),(x,y,bz),alu,V,.008)
for z in(bz-.26,bz+.26):
    for y in(-.51,.51):box('rail',(1.5,.05,.05),(0,y,z),alu,V,.008)
    for x in(-.75,.75):box('rail',(.05,1.02,.05),(x,0,z),alu,V,.008)
box('deck',(1.36,.88,.03),(0,0,bz+.285),black,V,.01)
wr=.36
for sx in(-1,1):
    for sy in(-1,1):
        w=empty(f"wheel_{'r' if sx>0 else 'l'}{'f' if sy<0 else 'b'}",V,(sx*1.02,sy*.83,wr))
        lathe('tyre',[(.28,-.2),(.335,-.2),(wr-.004,-.12),(wr,0),(wr-.004,.12),(.335,.2),(.28,.2),(.27,.1),(.27,-.1),(.28,-.2)],yel,w).rotation_euler=(math.pi/2,0,0)
        cyl('hub',.275,.3,(0,0,0),black,w,rot=(math.pi/2,0,0),bev=.02);cyl('hubcap',.09,.36,(0,0,0),alu,w,rot=(math.pi/2,0,0),v=24)
        for k in range(6):
            t=k*math.pi/3;cyl('bolt',.022,.33,(.19*math.cos(t),0,.19*math.sin(t)),alu,w,rot=(math.pi/2,0,0),v=8,bev=0)
        for k in range(18):
            t=2*math.pi*k/18;pts=[]
            for j in range(5):
                u=j/4;tt=t+(u-.5)*.42;y=-.17+.34*u;rr=wr+.004-.02*abs(u-.5)*2;pts.append((rr*math.cos(tt),y,rr*math.sin(tt)))
            tube('tread',pts,.011,tread,w,3)
    piv=(sx*.0,0,0)
for sy in(-1,1):
    y=sy*.62;cyl('pivot',.1,.2,(0,y,bz-.02),black,V,rot=(math.pi/2,0,0),v=32)
    for sx in(-1,1):
        beam('leg',(sx*.03,y,bz),(sx*1.0,sy*.62,wr+.03),.09,.07,leg,V);cyl('axle',.045,.2,(sx*1.02,sy*.66,wr),alu,V,rot=(math.pi/2,0,0),v=20)
        box('legclamp',(.13,.12,.13),(sx*1.0,sy*.62,wr+.02),black,V,.02)
for x in(-.5,.5):
    cyl('gnss_post',.03,.2,(x,.36,bz+.38),alu,V,v=16);lathe('gnss',[(0,.17),(.07,.155),(.115,.1),(.13,.03),(.13,0),(0,0)],white,V,(x,.36,bz+.46),32)
# mast camera
mast=empty('mast',V,(.42,-.18,bz+.3));cyl('mastpole',.035,.55,(0,0,.27),alu,mast,v=20);head=empty('mast_head',mast,(0,0,.6));box('cam',(.34,.13,.13),(0,0,0),black,head,.03)
for x in(-.1,.1):cyl('lens',.045,.05,(x,-.075,0),mat('lens','#0A1420',.08,.2),head,rot=(math.pi/2,0,0),v=24);cyl('lensring',.056,.03,(x,-.066,0),alu,head,rot=(math.pi/2,0,0),v=24)
box('camled',(.02,.01,.02),(0,-.068,.035),mat('led','#35E07C',.4,0,2),head,.002)
# arm on front-left
arm=empty('arm_yaw',V,(-.45,-.62,bz-.12));cyl('armbase',.15,.14,(0,0,0),black,arm);cyl('armturn',.11,.12,(0,0,.12),mot,arm)
sh=empty('arm_shoulder',arm,(0,0,.26));cyl('shj',.09,.26,(0,0,0),black,sh,rot=(0,math.pi/2,0));cyl('shm',.075,.1,(.17,0,0),mot,sh,rot=(0,math.pi/2,0))
for x in(-.06,.06):beam('upper',(x,0,0),(x,-.12,.66),.035,.07,dark,sh,.008)
el=empty('arm_elbow',sh,(0,-.12,.66));cyl('elj',.075,.24,(0,0,0),black,el,rot=(0,math.pi/2,0));cyl('elm',.06,.09,(-.15,0,0),mot,el,rot=(0,math.pi/2,0))
beam('fore',(0,0,0),(0,-.5,.12),.07,.08,black,el,.012);wrst=empty('arm_wrist',el,(0,-.5,.12));cyl('wrj',.055,.17,(0,0,0),dark,wrst,rot=(0,math.pi/2,0),v=24)
box('palm',(.16,.08,.12),(0,-.05,-.09),black,wrst,.015)
for x in(-1,1):beam('claw',(x*.06,-.05,-.14),(x*.075,-.07,-.3),.025,.05,alu,wrst,.006)
tube('cable',[(-.38,-.5,bz+.2),(-.3,-.75,bz+.42),(-.4,-.7,bz+.62)],.012,rubber,V);tube('cable',[(.05,-.52,bz+.1),(.2,-.68,bz-.05),(.08,-.66,bz-.02)],.012,mat('bluecable','#1F62C9',.5),V)
# ---------- Notebook being corrected with a red pen
O=empty('defter');cover=mat('cover','#16225e',.5);paper=mat('sheet','#F7F8FA',.8);steel=mat('ring','#D5D8DE',.25,.95);wood=mat('stand','#B57A45',.5)
LEAN=math.radians(-17);PW,PH=1.95,2.33
tl=empty('defter_tilt',O,(0,.12,.13));tl.rotation_euler=(LEAN,0,0)
box('backcover',(PW+.09,.035,PH+.07),(0,.075,PH/2),cover,tl,.012);
for k in range(5):box('leaf',(PW,.016,PH),(random.uniform(-.006,.006),.045-.02*k,PH/2+random.uniform(-.004,.004)),paper,tl,.004,seg=2)
me=D.meshes.new('defter_page');z0,z1=.0,PH;y=-.0445;me.from_pydata([(-PW/2+.01,y,z0+.01),(PW/2-.01,y,z0+.01),(PW/2-.01,y,z1-.01),(-PW/2+.01,y,z1-.01)],[],[(0,1,2,3)]);uv=me.uv_layers.new(name='UVMap')
for li,c in zip(range(4),((0,0),(1,0),(1,1),(0,1))):uv.data[li].uv=c
o=D.objects.new('defter_page',me);C.collection.objects.link(o);me.materials.append(mat('defter_page_mat','#FFFFFF',.8));o.parent=tl
for k in range(15):
    x=-PW/2+.13+k*(PW-.26)/14
    bpy.ops.mesh.primitive_torus_add(major_radius=.075,minor_radius=.011,major_segments=24,minor_segments=8,location=(x,.015,PH+.0),rotation=(0,math.pi/2,0));fin(C.object,'ring',steel,tl)
box('ledge',(2.2,.34,.07),(0,.02,.09),wood,O,.02);box('lip',(2.2,.05,.13),(0,-.13,.13),wood,O,.015)
for x in(-.62,.62):beam('strut',(x,.16,.07),(x,.72,1.65),.11,.05,wood,O,.012);beam('leg2',(x,.7,1.55),(x,1.05,.03),.09,.05,wood,O,.012)
box('foot',(1.5,.09,.06),(0,1.05,.03),wood,O,.012)
# pen: origin at the tip, body along +z of its own frame
pn=empty('defter_pen',tl,(.1,y,1.2));pn.rotation_euler=(math.radians(52),math.radians(28),0);red=mat('penred','#D01528',.28)
cyl('tip',.006,.05,(0,0,.025),steel,pn,v=16,bev=0,r2=.02);cyl('cone',.02,.13,(0,0,.115),mat('pendark','#23252B',.4),pn,v=6,bev=0,r2=.052);cyl('barrel',.052,.92,(0,0,.64),red,pn,v=6,bev=.008);cyl('pcap',.056,.1,(0,0,1.14),mat('pendark','#23252B',.4),pn,v=24,bev=.012)
box('clip',(.022,.014,.3),(0,-.068,1.0),steel,pn,.004)
# eraser and sharpener in front
er=empty('eraser',O,(-1.32,-.42,0));er.rotation_euler=(0,0,.45);box('rub',(.5,.24,.13),(.06,0,.065),mat('rubber_white','#F2F1EC',.75),er,.03);box('sleeve',(.36,.25,.14),(-.08,0,.071),mat('sleeve','#2A55B8',.55),er,.012);box('stripe',(.05,.253,.143),(.02,0,.071),mat('rubber_white','#F2F1EC',.75),er,.008)
sp=empty('sharpener',O,(1.3,-.36,0));sp.rotation_euler=(0,0,-.5);box('spb',(.3,.2,.17),(0,0,.085),mat('spmetal','#9BA1AB',.35,.85),sp,.02);box('blade',(.24,.02,.13),(0,-.02,.178),steel,sp,.003,rot=(math.radians(68),0,0));cyl('screw',.032,.02,(0,.0,.186),mat('brass','#B98A3A',.28,.95),sp,v=20,bev=.003)
# ---------- Seismograph
Q=empty('deprem');brass=mat('brass','#B98A3A',.28,.95)
box('qbase',(2.7,1.15,.13),(0,.05,.065),mat('qwood','#2A2320',.42),Q,.03)
DR=.5;dz=.86;drum=empty('drum',Q,(-.12,.2,dz))
def drumsurf(r,l,m):
    vs=[];fs=[];n=96
    for i in range(n+1):
        a=2*math.pi*i/n
        for x in(-l/2,l/2):vs.append((x,r*math.sin(a),r*math.cos(a)))
    me=D.meshes.new('paper')
    for i in range(n):fs.append((2*i,2*i+1,2*i+3,2*i+2))
    me.from_pydata(vs,[],fs);uv=me.uv_layers.new(name='UVMap')
    for i,f in enumerate(me.polygons):
        for li,c in zip(f.loop_indices,((0,i/n),(1,i/n),(1,(i+1)/n),(0,(i+1)/n))):uv.data[li].uv=c
    bpy.context.view_layer.update();o=D.objects.new('drum_paper',me);C.collection.objects.link(o);me.materials.append(m);o.parent=drum
    for f in me.polygons:f.use_smooth=True
    import bmesh;b=bmesh.new();b.from_mesh(me);b.normal_update()
    if b.faces[0].normal.dot(b.faces[0].calc_center_median()*Vector((0,1,1)))<0 if False else b.faces[:][0].normal.dot(Vector((0,b.faces[:][0].calc_center_median().y,b.faces[:][0].calc_center_median().z)))<0:
        for f in b.faces:f.normal_flip()
    b.to_mesh(me);b.free();return o
drumsurf(DR+.006,1.72,mat('paper_mat','#FBFAF4',.75))
cyl('drumcore',DR,1.8,(0,0,0),alu,drum,rot=(0,math.pi/2,0),v=96,bev=.012)
for x in(-.93,.93):cyl('drumflange',.13,.06,(x,0,0),brass,drum,rot=(0,math.pi/2,0));
for k in range(5):
    a=2*math.pi*k/5;cyl('drumhole',.06,.012,(.902,.3*math.cos(a),.3*math.sin(a)),black,drum,rot=(0,math.pi/2,0),v=24,bev=0)
rod('shaft',(-1.17,.2,dz),(.98,.2,dz),.035,dark,Q)
for x in(-1.17,.95):box('post',(.09,.26,.82),(x,.2,.52),dark,Q,.02);cyl('bearing',.11,.13,(x,.2,dz),brass,Q,rot=(0,math.pi/2,0))
box('gearbox',(.2,.42,.42),(-1.26,.2,.36),black,Q,.03);cyl('knob',.07,.07,(-1.39,.2,.42),brass,Q,rot=(0,math.pi/2,0),v=24)
rod('leadscrew',(-1.1,-.42,.5),(1.12,-.42,.5),.022,alu,Q);
for x in(-1.1,1.12):box('lspost',(.07,.09,.42),(x,-.42,.32),dark,Q,.012)
pen=empty('pen',Q,(0,-.42,.5));box('carriage',(.17,.16,.15),(0,0,0),brass,pen,.02);cyl('coil',.07,.12,(0,-.02,.12),black,pen,v=24)
needle=empty('needle',pen,(0,0,.19));rod('needlerod',(0,0,0),(0,.075,.2),.011,black,needle,10);box('nib',(.03,.09,.03),(0,.09,.21),mat('nibred','#D8352A',.4),needle,.006)
# ---------- GundemAI: phone against tied newspapers
G=empty('gundemai');news=mat('newsprint','#D9D5CB',.9);
for k in range(9):box(f'news{k}',(1.75,1.2,.062),(.12+random.uniform(-.025,.025),.35+random.uniform(-.03,.03),.034+k*.068),news,G,.024,rot=(0,0,random.uniform(-.03,.03)),seg=3)
top=.034+8*.068+.031
me=D.meshes.new('newsface');me.from_pydata([(-.74,-.22,top+.003),(.98,-.22,top+.003),(.98,.92,top+.003),(-.74,.92,top+.003)],[],[(0,1,2,3)]);uv=me.uv_layers.new(name='UVMap')
for li,c in zip(range(4),((0,0),(1,0),(1,1),(0,1))):uv.data[li].uv=c
o=D.objects.new('news_top',me);C.collection.objects.link(o);me.materials.append(mat('newsface_mat','#D9D5CB',.9));o.parent=G
strg=mat('string','#8C5A33',.85)
for x in(-.32,.62):tube('string',[(x,-.28,.0),(x,-.285,.3),(x,-.26,top+.012),(x,.35,top+.016),(x,.96,top+.012),(x,.985,.3),(x,.96,0)],.012,strg,G,4)
ph=empty('phone',G,(-.12,-.52,0));ph.rotation_euler=(math.radians(-13),0,0);pw,phh=1.06,2.2
box('phonebody',(pw,.1,phh),(0,0,phh/2),mat('phoneframe','#24262B',.3,.7),ph,.045,seg=5)
me=D.meshes.new('screen')
def rr(w,h,r,n=8):
    p=[]
    for cx,cz,a0 in((w-r,h-r,0),(-w+r,h-r,90),(-w+r,-h+r,180),(w-r,-h+r,270)):
        for i in range(n+1):a=math.radians(a0+90*i/n);p.append((cx+r*math.cos(a),cz+r*math.sin(a)))
    return p
W,HH=pw/2-.035,phh/2-.035;P=rr(W,HH,.09);me.from_pydata([(x,-.0515,z+phh/2) for x,z in P],[],[tuple(range(len(P)-1,-1,-1))]);uv=me.uv_layers.new(name='UVMap')
for l in me.loops:
    v=me.vertices[l.vertex_index].co;uv.data[l.index].uv=((v.x+W)/(2*W),(v.z-phh/2+HH)/(2*HH))
o=D.objects.new('phone_screen',me);C.collection.objects.link(o);me.materials.append(mat('screen_mat','#FFFFFF',.2));o.parent=ph
me.update()
if me.polygons[0].normal.y>0:me.flip_normals()
cyl('island',.13,.02,(0,-.053,phh-.115),black,ph,rot=(math.pi/2,0,0),v=24,bev=0).scale=(.9,.34,1)
box('btn',(.02,.05,.2),(pw/2+.005,0,phh*.68),dark,ph,.006)
# ---------- letters
F=D.fonts.load(S+'/mona.ttf');T=empty('letters')
for i,ch in enumerate('CemYıldız'):
    c=D.curves.new('ch','FONT');c.body=ch;c.font=F;c.size=3.0;c.extrude=.17;c.bevel_depth=.022;c.bevel_resolution=2;c.resolution_u=6;c.align_x='CENTER'
    o=D.objects.new(f'L{i}',c);C.collection.objects.link(o);bpy.ops.object.select_all(action='DESELECT');o.select_set(True);C.view_layer.objects.active=o;bpy.ops.object.convert(target='MESH');o=C.object
    o.rotation_euler=(math.pi/2,0,0);bpy.ops.object.transform_apply(rotation=True);fin(o,f'L{i}',mat('letter','#FFFFFF',.55),T,smooth=False)
    bpy.ops.object.shade_auto_smooth(angle=math.radians(35)) if hasattr(bpy.ops.object,'shade_auto_smooth') else None
    print('LET',i,ch,[round(v,3) for v in o.dimensions],min(v.co.z for v in o.data.vertices))
bpy.ops.wm.save_as_mainfile(filepath=S+'/masa.blend')
# join static children per parent+material to cut draw calls, then export
dg=C.evaluated_depsgraph_get()
bpy.ops.object.select_all(action='DESELECT')
for o in [o for o in D.objects if o.type=='MESH' and o.modifiers]:
    C.view_layer.objects.active=o;o.select_set(True)
    for m in list(o.modifiers):
        try:bpy.ops.object.modifier_apply(modifier=m.name)
        except Exception as e:print('mod',o.name,m.name,e)
    o.select_set(False)
keep=('lamp_plasma','lamp_glass','drum_paper','face_','screen','phone_screen','teaglass','tealiquid','news_top','defter_page')
groups={}
for o in D.objects:
    if o.type=='MESH' and not o.name.startswith(keep) and not(o.parent and o.parent.name=='letters'):
        # collapse tiles into the lobi root as they never move
        root=o.parent
        groups.setdefault((root.name,o.data.materials[0].name),[]).append(o)
for (r,m),os_ in groups.items():
    if len(os_)<2:continue
    bpy.ops.object.select_all(action='DESELECT')
    for o in os_:o.select_set(True)
    C.view_layer.objects.active=os_[0];bpy.ops.object.join();os_[0].name=f'{r}_{m}'
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=S+'/masa_raw.glb',export_format='GLB',export_apply=False,export_yup=True,export_animations=False)
print('TRIS',sum(len(o.data.loop_triangles) or sum(len(p.vertices)-2 for p in o.data.polygons) for o in D.objects if o.type=='MESH'),'MESHES',sum(o.type=='MESH' for o in D.objects))
