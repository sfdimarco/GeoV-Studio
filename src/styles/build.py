# python3 src/styles/build.py : joins the pieces into lib/geov-styles.js
# every file in src/styles/looks/ is one look. order.json says which looks are in the library, and in what order
import os,json,re
D=os.path.dirname(os.path.abspath(__file__))+'/';rd=lambda f:open(D+f).read().strip('\n');s=rd('core.js');O=json.load(open(D+'order.json'))
# a comment in the middle of a line eats the code after it, and nothing complains. so: a comment may not look like code
def eaten(f):
    bad=[]
    for n,l in enumerate(open(D+f),1):
        m=re.sub(r"'(?:\\.|[^'\\])*'|\"(?:\\.|[^\"\\])*\"|`[^`]*`|(?<=[(=,:&|!?])\s*/(?![/*])(?:\\.|\[(?:\\.|[^\]])*\]|[^/\\\n])+/",lambda q:'_'*len(q.group()),l);i=m.find('//')
        if i>=0 and m[:i].strip() and re.search(r"[;{}]\s*$|\);|=>|\b(?:if|for|while) ?\(|\b(?:const|let|return) \w+ ?=",l[i+2:]):bad.append('%s line %d: %s'%(f,n,l[i:].strip()[:90]))
    return bad
B=sum([eaten(f) for f in ['core.js','letters.js','styles.js','engine.js','wrap.js']+['looks/'+f for f in (sorted(os.listdir(D+'looks')) if os.path.isdir(D+'looks') else []) if f.endswith('.js')]],[])
if B:raise SystemExit('code hidden behind a comment? put the comment at the end of the line, in plain words:\n  '+'\n  '.join(B))
st=rd('styles.js');here=[o for o in O if re.search(r'STYLES\.'+o['name']+r'\b',st) or os.path.exists(D+'looks/'+o['name']+'.js')]
for o in here:
    f='looks/'+o['name']+'.js'
    if os.path.exists(D+f):st+='\n  {\n'+rd(f)+'\n  }'          # each look has its own { }, so its helpers can never clash with another look's
s=re.sub(r"const NAMES = \[.*?\];","const NAMES = "+json.dumps([o['name'] for o in here])+";",s,count=1)
for k,f in (('LETTERS','letters.js'),('ENGINE','engine.js')):s=s.replace('//@@'+k+'@@',rd(f))
s=s.replace('//@@STYLES@@',st)
s=rd('wrap.js').replace('//@@KIT@@',s[s.index('const LOOKS = (function theKit()'):]).replace('names: LOOKS.names,','names: LOOKS.names, about: '+json.dumps(here,ensure_ascii=False)+',')+'\n'
open(D+'../../lib/geov-styles.js','w').write(s);print(len(here),'looks,',len(s),'characters')
if __import__('shutil').which('node'):raise SystemExit(__import__('subprocess').run(['node','--check',D+'../../lib/geov-styles.js']).returncode)
