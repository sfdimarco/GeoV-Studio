# python3 src/library/build.py : joins src/library/scenes/*.js into lib/geov-scenes.js
import os,json,glob
D=os.path.dirname(os.path.abspath(__file__))+'/';P=json.load(open(D+'order.json')) if os.path.exists(D+'order.json') else [];out=[]
F={os.path.basename(f)[:-3]:open(f).read() for f in glob.glob(D+'scenes/*.js')}
for n in [x for x in P if x in F]+sorted(x for x in F if x not in P):
    a,b=F[n].split('\n',1);assert a.startswith('//@ '),n;m=json.loads(a[4:]);assert m['name']==n,n;m['code']=b.strip('\n')+'\n';out.append(m)
open(D+'../../lib/geov-scenes.js','w').write('// GeoV SCENES: things to draw, in any style. built by src/library/build.py\nwindow.GEOV_SCENES = '+json.dumps(out,ensure_ascii=False,indent=1)+';\n');print(len(out),'scenes')
