"""Build reusable fittings at the cabin's real mounting points (metres)."""
import argparse
import bpy
import math
import sys
from pathlib import Path
from mathutils import Vector

if not bpy.app.background:
    raise RuntimeError("Run this generator in a separate Blender background process.")
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--out', type=Path, required=True, help='Directory for fittings.blend and fittings.glb')
args = parser.parse_args(sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else [])
out = args.out.resolve()
out.mkdir(parents=True, exist_ok=True)
for filename in ('fittings.blend', 'fittings.glb'):
    if (out / filename).exists():
        raise FileExistsError(out / filename)
assets = Path(__file__).resolve().parents[1] / 'assets' / 'tidal-nursery' / 'assets'
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.unit_settings.system='METRIC'

def pos(p):
    return Vector((p[0],-p[2],p[1]))

def linear(v):
    c=v/255
    return c/12.92 if c<.04045 else ((c+.055)/1.055)**2.4

def material(name, color, roughness, metal=0, emission=0):
    m=bpy.data.materials.new(name)
    m.use_nodes=True
    bs=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
    c=(*[linear(i) for i in color],1)
    m.diffuse_color=c
    for key,val in [('Base Color',c),('Roughness',roughness),('Metallic',metal),('Emission Color',c),('Emission Strength',emission)]:
        bs.inputs[key].default_value=val
    return m

galv=material('Hot-dip steel | worn zinc and iron oxide',(155,153,139),.52)
bs=next(n for n in galv.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
nt=galv.node_tree
def image_node(filename,data=False):
    n=nt.nodes.new('ShaderNodeTexImage')
    n.image=bpy.data.images.load(str(assets/filename),check_existing=True)
    if data: n.image.colorspace_settings.name='Non-Color'
    return n

nt.links.new(image_node('iron-color.jpg').outputs['Color'],bs.inputs['Base Color'])
orm=nt.nodes.new('ShaderNodeSeparateColor')
nt.links.new(image_node('iron-orm.png',True).outputs['Color'],orm.inputs[0])
nt.links.new(orm.outputs[1],bs.inputs['Roughness'])
nt.links.new(orm.outputs[2],bs.inputs['Metallic'])
nm=nt.nodes.new('ShaderNodeNormalMap')
nm.inputs['Strength'].default_value=.66
nt.links.new(image_node('iron-normal.png',True).outputs['Color'],nm.inputs['Color'])
nt.links.new(nm.outputs['Normal'],bs.inputs['Normal'])
brass=material('Cast brass | rubbed shoulders',(176,137,70),.39,.86)
enamel=material('Petrol enamel',(45,78,77),.38)
black=material('Oil-blackened gaskets',(48,47,42),.72)
light=material('Amber prismatic lamp glass',(255,183,86),.32,0,2.0)

def collection(name):
    global current
    current=bpy.data.collections.new(name)
    scene.collection.children.link(current)

def finish(ob,name,mat,bevel=0):
    ob.name=name
    ob.data.materials.append(mat)
    current.objects.link(ob)
    for c in list(ob.users_collection):
        if c != current: c.objects.unlink(ob)
    if bevel:
        mod=ob.modifiers.new('Rolled edge','BEVEL')
        mod.width=bevel
        mod.segments=3
        mod.harden_normals=True
        normal=ob.modifiers.new('Planar face normals','WEIGHTED_NORMAL')
        normal.keep_sharp=True
    return ob

def block(name,mat,p,size,r=.006):
    bpy.ops.mesh.primitive_cube_add(size=1,location=pos(p))
    ob=bpy.context.object
    a,b,c=size
    for v in ob.data.vertices:
        v.co.x*=a
        v.co.y*=c
        v.co.z*=b
    return finish(ob,name,mat,min(r,.32*min(size)))

def rod(name,mat,a,b,r,top=None,seg=16,bevel=.002):
    start,end=pos(a),pos(b)
    axis=end-start
    bpy.ops.mesh.primitive_cone_add(vertices=seg,radius1=r,radius2=top if top is not None else r,depth=axis.length,location=(start+end)/2)
    ob=bpy.context.object
    ob.rotation_euler=axis.to_track_quat('Z','Y').to_euler()
    for f in ob.data.polygons: f.use_smooth=len(f.vertices)==4 and seg>=12
    return finish(ob,name,mat,bevel)

def tube(name,mat,pts,r):
    path=[pos(p) for p in pts]
    sides=12
    verts=[]
    faces=[]
    uv_faces=[]
    walked=[0.]
    for a,b in zip(path,path[1:]): walked.append(walked[-1]+(b-a).length)
    u=Vector((1,0,0))
    for i,p in enumerate(path):
        t=(path[min(i+1,len(path)-1)]-path[max(0,i-1)]).normalized()
        u=(u-t*t.dot(u)).normalized()
        v=t.cross(u)
        for j in range(sides):
            a=math.tau*j/sides
            verts.append(p+r*(math.cos(a)*u+math.sin(a)*v))
    for i in range(len(path)-1):
        for j in range(sides):
            k=(j+1)%sides
            faces.append((i*sides+j,i*sides+k,(i+1)*sides+k,(i+1)*sides+j))
            a,b=.71*walked[i]/walked[-1],.71*walked[i+1]/walked[-1]
            uv_faces.append([(j/sides,a),((j+1)/sides,a),((j+1)/sides,b),(j/sides,b)])
    for i,order in [(0,list(reversed(range(sides)))),(len(path)-1,list(range(sides)))]:
        faces.append(tuple(i*sides+j for j in order))
        cx=.23 if i==0 else .67
        uv_faces.append([(cx+.119*math.cos(math.tau*j/sides),.856+.119*math.sin(math.tau*j/sides)) for j in order])
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(verts,[],faces)
    uv=mesh.uv_layers.new(name='Tube')
    for face,coords in zip(mesh.polygons,uv_faces):
        face.use_smooth=len(face.vertices)==4
        for loop,xy in zip(face.loop_indices,coords): uv.data[loop].uv=xy
    ob=bpy.data.objects.new(name,mesh)
    current.objects.link(ob)
    mesh.materials.append(mat)
    return ob

def lamp(name,x,y,wall):
    collection(name)
    z=wall+.105
    block('Enamel wall shoe',enamel,(x,y,wall+.025),(.20,.32,.073),.025)
    block('Bronze stand-off',brass,(x,y,wall+.066),(.098,.19,.096),.014)
    rod('Cast lower collar',brass,(x,y-.15,z),(x,y-.109,z),.086,.100,24)
    rod('Fluted amber diffuser',light,(x,y-.116,z),(x,y+.116,z),.071,.076,16,.004)
    rod('Bell shade',enamel,(x,y+.108,z),(x,y+.158,z),.133,.056,28)
    rod('Top cap',brass,(x,y+.147,z),(x,y+.186,z),.051,.029,20)
    for i in range(6):
        a=i*math.tau/6
        pts=[(x+r*math.cos(a),y+dy,z+r*math.sin(a)) for dy,r in [(-.13,.078),(-.095,.087),(.098,.087),(.121,.098)]]
        tube('Guard stave',brass,pts,.006)
    for dy in [-.044,.05]:
        bpy.ops.mesh.primitive_torus_add(major_segments=32,minor_segments=8,location=pos((x,y+dy,z)),major_radius=.085,minor_radius=.006)
        finish(bpy.context.object,'Cast cage hoop',brass)

lamp('01 - Porch hurricane lamp',-.35,3.94,1.058)
lamp('02 - Lower dock lamp',2.12,2.02,1.425)
collection('03 - Riveted mushroom vent')
x,z=-1.65,-.80
block('Raised flashing',galv,(x,4.996,z),(.52,.055,.49),.019)
rod('Weather cone',galv,(x,5.004,z),(x,5.147,z),.19,.108,32)
rod('Vent riser',galv,(x,5.11,z),(x,5.54,z),.097,.103,28)
for h in (5.15,5.46): rod('Rolled seam',brass,(x,h,z),(x,h+.027,z),.109,.110,28)
rod('Vent throat',black,(x,5.53,z),(x,5.62,z),.08,.085,28)
rod('Rain cap skirt',enamel,(x,5.588,z),(x,5.621,z),.207,.213,32)
rod('Spun rain cap',galv,(x,5.614,z),(x,5.704,z),.213,.055,32)
rod('Cap finial',brass,(x,5.694,z),(x,5.723,z),.055,.030,24)
for dx in (-.205,.205):
    for dz in (-.185,.185):
        rod('Flashing hex head',brass,(x+dx,5.021,z+dz),(x+dx,5.038,z+dz),.022,seg=6)

collection('04 - Rainwater collection')
# Back eave gutter with folded lips, and a swan-neck pipe into the water butt.
z=-1.775
section=[(-.091,.045),(-.073,-.034),(-.039,-.064),(.033,-.067),(.073,-.037),(.090,.049),(.079,.049),(.061,-.031),(.026,-.053),(-.034,-.051),(-.061,-.026),(-.079,.045)]
vs=[pos((xx,4.92+v,z+u)) for xx in (-2.34,2.34) for u,v in section]
n=len(section)
faces=[tuple(range(n-1,-1,-1)),tuple(range(n,n*2))]
faces.extend((j,(j+1)%n,(j+1)%n+n,j+n) for j in range(n))
me=bpy.data.meshes.new('Folded section')
me.from_pydata(vs,[],faces)
ob=bpy.data.objects.new('Eave trough',me)
bpy.context.collection.objects.link(ob)
finish(ob,'Folded zinc gutter',galv,.002)
bpy.ops.object.select_all(action='DESELECT')
ob.select_set(True)
bpy.context.view_layer.objects.active=ob
bpy.ops.object.mode_set(mode='EDIT')
bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.mesh.normals_make_consistent(inside=False)
bpy.ops.uv.smart_project()
bpy.ops.object.mode_set(mode='OBJECT')
for xx in (-2.11,-1.13,0,1.13,2.12):
    tube('Eave cradle',brass,[(xx,4.94,-1.69),(xx,4.849,-1.73),(xx,4.84,-1.805),(xx,4.90,-1.855)],.013)
pipe_x=-1.84
pipe=[(pipe_x,4.90,-1.775),(pipe_x,4.69,-1.775),(pipe_x,4.63,-1.745),(pipe_x,4.52,-1.574),(pipe_x,4.46,-1.548),(pipe_x,1.60,-1.548),(pipe_x,1.53,-1.50),(pipe_x,1.37,-1.16),(pipe_x,1.27,-1.12)]
tube('Leader down to barrel',galv,pipe,.049)
for h in (2.86,4.16):
    block('Downpipe bracket',enamel,(pipe_x,h,-1.505),(.21,.064,.11),.011)
    rod('Downpipe saddle',brass,(pipe_x,h-.027,-1.548),(pipe_x,h+.027,-1.548),.06,seg=20)

collection('05 - Forged door fittings')
for h in (3.03,4.18):
    block('Strap hinge',galv,(-1.34,h,1.075),(.20,.050,.027),.012)
    rod('Knuckle',brass,(-1.455,h-.047,1.082),(-1.455,h+.047,1.082),.021)
    for xx in (-1.395,-1.282):
        rod('Square nail',black,(xx,h,1.086),(xx,h,1.097),.012,seg=6)
block('Latch escutcheon',brass,(-.812,3.44,1.155),(.075,.16,.029),.016)
tube('Forged door pull',brass,[(-.812,3.386,1.161),(-.812,3.399,1.196),(-.812,3.481,1.196),(-.812,3.494,1.161)],.012)

collection('06 - Bolted landing knees')
for xx in (-2.12,2.12):
    block('Weathered cap plate',galv,(xx,2.388,1.492),(.43,.147,.024),.013)
    block('Post strap',galv,(xx,2.221,1.451),(.116,.228,.029),.013)
    for dx in (-.151,.151):
        rod('Beam coach bolt',brass,(xx+dx,2.388,1.499),(xx+dx,2.388,1.518),.024,seg=6)
    for yy in (2.15,2.27):
        rod('Post coach bolt',brass,(xx,yy,1.461),(xx,yy,1.480),.021,seg=6)

bpy.ops.object.select_all(action='DESELECT')
bpy.ops.file.pack_all()
bpy.ops.wm.save_as_mainfile(filepath=str(out/'fittings.blend'))
bpy.ops.export_scene.gltf(filepath=str(out/'fittings.glb'),export_format='GLB',export_apply=True,export_yup=True)
