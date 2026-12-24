"""python3 src/styles/try.py LOOK[,LOOK] OUT.jpg [cat|tests|both] [--wk] [--port N] [--w 1920] [--t 1.1] [--cols N] [--crop x0,y0,x1,y1]
Builds, then draws the looks on a plain page at full size, and prints the milliseconds for each: first picture / with everything kept / when the hand redraws.
cat = the cat on the hill. tests = one card with a face, white words on dark, dark words on light, a thin long line, tiny dots, a flat shape, a tilted one, a fat bent line.
--wk = Safari's engine. LOOK can be ALL."""
import sys,os,re,io,json,base64,subprocess,threading,functools,http.server
from playwright.sync_api import sync_playwright
from PIL import Image
D=os.path.dirname(os.path.abspath(__file__))+'/';A=sys.argv[1:]
def opt(n,d):
    if n in A:i=A.index(n);v=A[i+1];del A[i:i+2];return v
    return d
W=int(opt('--w',1920));PORT=int(opt('--port',17010));TM=float(opt('--t',1.1));COLS=int(opt('--cols',1));CROP=opt('--crop','');WK='--wk' in A;A=[a for a in A if a!='--wk']
if len(A)<2:raise SystemExit(__doc__)
if subprocess.run([sys.executable,D+'build.py']).returncode:raise SystemExit(1)
cat=open(D+'../library/scenes/cat.js').read()
body=lambda s:re.search(r'function draw\(\) \{\n(.*)\n\}\s*$',s,re.S).group(1)
knobs=lambda s:'\n'.join(l for l in s.split('\n') if re.match(r'const [A-Z]+ =',l) and '@look' not in l)
CAT=knobs(cat).replace("SAY = 'hello'","SAY = LOOK")+'\n'+body(cat)
TESTS="""look(LOOK); page('#33406e');
  shape([[0,0],[640,0],[640,720],[0,720]], '#f3e3c2', {flat:true});
  blob(200, 210, 260, 280, '#f0b48a'); blob(150, 190, 26, 38, '#2a2030', {flat:true}); blob(250, 190, 26, 38, '#2a2030', {flat:true}); blob(146, 182, 9, 10, 'white', {flat:true}); blob(246, 182, 9, 10, 'white', {flat:true});
  blob(200, 232, 40, 30, '#e0785a'); path([[150,276],[176,300],[224,300],[250,276]], 8, '#7a2a3a'); path([[126,152],[150,142],[172,150]], 7, '#5a3424'); path([[228,150],[250,142],[274,152]], 7, '#5a3424');
  shape([[70,150],[90,60],[200,40],[310,60],[330,150],[260,104],[140,104]], '#6a3a24', {curvy:true});
  words('Dark on light', 216, 420, 42, '#2a2030'); words('small words 123', 200, 484, 26, '#8a2a4a');
  path([[40,560],[600,540]], 3, '#2a2030'); path([[40,590],[180,560],[320,620],[460,570],[600,600]], 6, '#3f7ad0'); path([[60,670],[200,640],[330,690],[470,640],[590,676]], 26, '#3f9b5c');
  for (const [x, d] of [[440, 2], [470, 4], [504, 7], [544, 12], [592, 20]]) blob(x, 60, d, d, '#d2524a');
  shape([[430,110],[600,110],[600,200],[430,200]], '#ffd45e', {flat:true}); shape([[430,230],[600,230],[600,320],[430,320]], '#e8877a', {turn:0.3}); blob(515, 390, 120, 60, 'white');
  words('WHITE ON DARK', 960, 90, 54, 'white'); words('yellow, tiny', 960, 160, 24, '#ffd45e'); words('BIG', 1130, 610, 150, '#ff7a5a');
  path([[690,220],[1230,210]], 2, 'white'); path([[690,250],[850,220],[1010,280],[1230,240]], 5, '#7fe0d0');
  blob(780, 400, 190, 190, '#ffdf6e'); blob(960, 400, 90, 170, '#b06ad8'); shape([[1080,310],[1150,460],[1010,460]], '#4aa8e8'); blob(1190, 390, 70, 70, '#101018'); blob(1190, 320, 30, 30, '#808080');
  for (const [x, d] of [[690, 2], [714, 4], [742, 7], [778, 12], [824, 20]]) blob(x, 540, d, d, 'white');
  path([[690,600],[760,680],[850,600],[930,676]], 34, '#ef8a4a');"""
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
S=http.server.ThreadingHTTPServer(('127.0.0.1',PORT),functools.partial(Q,directory=os.path.abspath(D+'../..')));threading.Thread(target=S.serve_forever,daemon=True).start()
what=A[2] if len(A)>2 else 'both';jobs=[('cat',CAT)] if what=='cat' else [('tests',TESTS)] if what=='tests' else [('cat',CAT),('tests',TESTS)]
JS="""([code,look,W,T])=>{const K=GEOV_STYLES.kit,c=document.createElement('canvas');c.width=W;c.height=W*9/16;const g=c.getContext('2d'),f=new Function('K','LOOK','t','const {look,page,blob,shape,path,words,wobble}=K,{sin,cos,floor,PI,abs,min,max}=Math;'+code);
 const B=window.__looksBag;for(const [k,s] of B.kept)for(const l of s.layers)l.cv.width=l.cv.height=1;B.kept.clear();B.dots=0;for(const k in B.always)delete B.always[k];
 const go=t=>{const s=performance.now();K.drawOn(g,t);f(K,look,t);K.finish();g.getImageData(0,0,1,1);return Math.round(performance.now()-s)};const a=go(T),r=[1,2,3,4,5].map(i=>go(T+i/8)),kept=[go(T),go(T+.01),go(T+.02)];go(T);
 return {ms:'first '+a+' | hand '+r.join(' ')+' | kept '+kept.join(' '),pic:c.toDataURL('image/png'),mpx:Math.round(B.dots/1e5)/10}}"""
with sync_playwright() as pw:
    b=pw.webkit.launch() if WK else pw.chromium.launch(executable_path='/usr/bin/google-chrome');p=b.new_page();E=[]
    p.on('pageerror',lambda e:E.append(str(e)[:300]));open(D+'../../lib/.try.html','w').write('<script src="geov-styles.js"></script>');p.goto(f'http://127.0.0.1:{PORT}/lib/.try.html');os.remove(D+'../../lib/.try.html')
    names=p.evaluate('GEOV_STYLES.names') if A[0]=='ALL' else A[0].split(',');ims=[]
    for n in names:
        for k,code in jobs:
            try:r=p.evaluate(JS,[code,n,W,TM])
            except Exception as e:print(n,k,'BROKE',str(e)[:400]);continue
            print('%-9s %-5s %s | %.1f million dots kept'%(n,k,r['ms'],r['mpx']),flush=True);ims.append(Image.open(io.BytesIO(base64.b64decode(r['pic'].split(',')[1]))).convert('RGB'))
    if E:print('ERRORS',E[:4])
    b.close()
if ims:
    if CROP:ims=[i.crop([int(v) for v in CROP.split(',')]) for i in ims]
    w,h=ims[0].size;R=(len(ims)+COLS-1)//COLS;S=Image.new('RGB',(w*COLS,h*R));[S.paste(m,((i%COLS)*w,(i//COLS)*h)) for i,m in enumerate(ims)];S.save(A[1],quality=92)
