"""Pack WandaX Home contexts without image data. Pass mobile then desktop for MB, SC, BB, XON in order."""
import json,re,sys
from pathlib import Path
from html.parser import HTMLParser

rules=dict(x.split(':',1) for x in """
absolute:position:absolute
relative:position:relative
flex:display:flex
grid:display:grid
inline-grid:display:inline-grid
block:display:block
contents:display:contents
flex-row:flex-direction:row
flex-col:flex-direction:column
flex-wrap:flex-wrap:wrap
flex-none:flex:none
shrink-0:flex-shrink:0
self-start:align-self:flex-start
self-stretch:align-self:stretch
justify-between:justify-content:space-between
justify-center:justify-content:center
justify-end:justify-content:flex-end
justify-self-start:justify-self:start
justify-self-stretch:justify-self:stretch
items-center:align-items:center
items-start:align-items:flex-start
items-end:align-items:flex-end
content-center:align-content:center
content-start:align-content:flex-start
content-stretch:align-content:stretch
place-items-start:place-items:start
col-1:grid-column:1
row-1:grid-row:1
isolate:isolation:isolate
overflow-clip:overflow:clip
overflow-hidden:overflow:hidden
border:border-width:1px
border-0:border-width:0
border-solid:border-style:solid
bg-white:background:white
object-cover:object-fit:cover
object-bottom:object-position:bottom
mask-no-repeat:mask-repeat:no-repeat
mask-no-clip:mask-clip:no-clip
mask-alpha:mask-mode:alpha
mask-intersect:mask-composite:intersect
mix-blend-screen:mix-blend-mode:screen
not-italic:font-style:normal
font-normal:font-weight:400
text-center:text-align:center
text-right:text-align:right
text-ellipsis:text-overflow:ellipsis
whitespace-nowrap:white-space:nowrap
whitespace-pre-wrap:white-space:pre-wrap
pointer-events-none:pointer-events:none
-rotate-180:rotate:-180deg
-rotate-30:rotate:-30deg
rotate-180:rotate:180deg
-scale-x-100:scale:-1 1
[word-break:break-word]:word-break:break-word
""".strip().splitlines())
rules["[word-break:break-word]"]="word-break:break-word"
keys=dict(x.split(':') for x in 'w:width h:height min-w:min-width min-h:min-height max-h:max-height max-w:max-width p:padding px:padding-inline py:padding-block pb:padding-bottom pt:padding-top pl:padding-left pr:padding-right ml:margin-left mt:margin-top mb:margin-bottom mr:margin-right gap-x:column-gap gap-y:row-gap grid-cols:grid-template-columns grid-rows:grid-template-rows aspect:aspect-ratio leading:line-height z:z-index rounded:border-radius rounded-bl:border-bottom-left-radius rounded-br:border-bottom-right-radius rounded-tr:border-top-right-radius shadow:box-shadow border-t:border-top-width bg:background-color'.split())
def css(s):
    out=[]
    direction=None
    stops={}
    tx=ty='0'
    for k in s.split():
        if k in rules:
            out.append(rules[k]);continue
        if k.startswith('bg-gradient'):
            direction={'r':'right','l':'left','b':'bottom'}[k[-1]];continue
        if k.startswith('-translate'):
            if '-x-' in k:tx='-50%'
            else:ty='-50%'
            continue
        if '-[' in k:
            prop,v=k.split('-[',1)
            v=v[:-1].replace('_',' ').replace('\\/','-')
            v=re.sub(r'--([\w/-]+)',lambda m:'--home-'+m[1].replace('/','-'),v)
            v=re.sub(r'(\d%)([-+])(\d)',r'\1 \2 \3',v)
        else:
            prop,v=k.rsplit('-',1)
            v={'full':'100%','px':'1px','1/2':'50%','1/4':'25%','3/4':'75%'}.get(v,v)
        if prop=='size':out+=['width:'+v,'height:'+v];continue
        if prop in ['to','from']:
            stops[prop+('Pos' if v.endswith('%') else '')]=v;continue
        if prop=='text':prop='font-size' if v.startswith('length:') or v.endswith('px') else 'color'
        if prop=='font':
            if v.startswith(('family-name:',"'")):
                out.append('font-family:var(--font-family-'+('heading' if 'heading' in v else 'default')+')')
                if 'Black' in v:out.append('font-weight:900')
                continue
            prop='font-weight'
        if prop=='border':prop='border-width' if v.startswith('length:') else 'border-color'
        if prop=='opacity':v=str(float(v)/100)
        if prop in ('blur','drop-shadow','backdrop-blur'):
            v=prop.replace('backdrop-','')+'('+v+')'
            prop='backdrop-filter' if prop=='backdrop-blur' else 'filter'
        out.append(keys.get(prop,prop)+':'+re.sub('^(length|color):','',v))
    if direction:
        colors=[stops.get(k,'transparent')+' '+stops.get(k+'Pos','') for k in ('from','to')]
        out.append('background-image:linear-gradient(to '+direction+','+','.join(colors)+')')
    if tx+ty!='00':out.append('translate:'+tx+' '+ty)
    return ';'.join(out)
class Home(HTMLParser):
    def __init__(self,path):
        super().__init__()
        self.styles={}
        self.assets={}
        self.tree=[]
        self.stack=[]
        s=Path(path).read_text().split('export default function')[1].split('return (',1)[1].split('\n);')[0].split('\n  );')[0]
        s=re.sub(r'src=\{(\w+)\}',r'src="\1"',s)
        s=re.sub(r'\{`([^`]*)`\}',r'\1',s)
        def inline(m):
            value=m[1]
            if 'radialGradient' in value:
                stops=re.findall("stop-color='([^']+)' offset='([^']+)'",value)
                colors=','.join(c+' '+str(float(offset)*100)+'%' for c,offset in stops)
                return 'gradient="radial-gradient(77.64% 101.38% at 50% -1.38%,'+colors+')"'
            if 'linear-gradient' in value:
                return 'gradient="'+value.split('"')[1].replace('\\\\/','-').replace('--','--home-')+'"'
            return 'container="size"' if 'containerType' in value else ''
        s=re.sub(r'style=\{\{ (.*?) \}\}',inline,s)
        s=re.sub('<(Button|Divider|Navigator) ',r'<div data-name="\1" ',s)
        self.frame=re.search('data-node-id="([^"]+)',s)[1]
        self.feed(s)
        assert not self.stack and len(self.tree)==1
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        assert tag in ['p','div','img'],tag
        name=a.get('data-name','')
        code=css(a.get('classname',''))
        if 'gradient' in a:code+=';background-image:'+a['gradient']
        if 'container' in a:code+=';container-type:size'
        if tag=='img':
            node=next(i for _,i in reversed(self.stack) if i)
            node=self.assets.setdefault(a['src'],node)
            name='@'+node
        if len(sys.argv)==9 and name in ('Logo','prize_global_open','welcome_bonus_bottom_chip','welcome_bonus_top_chip'):
            name+='@'+a['data-node-id']
        style=self.styles.setdefault(code,len(self.styles))
        row=[style,name,[]]
        (self.stack[-1][0][2] if self.stack else self.tree).append(row)
        self.stack.append((row,a.get('data-node-id')))
    def handle_data(self,data):
        if data.strip():self.stack[-1][0][2].append(data.strip())
    def handle_endtag(self,tag):self.stack.pop()
# Pack per-product contexts, keeping responsive hooks from the reference layouts.
import difflib
def flat(t):
    if isinstance(t,str):return
    yield t
    for child in t[2]:yield from flat(child)
def norm(t):return '@' if t[1].startswith('@') else t[1].split('@')[0]
def products(files):
    folder=Path('src/figma')
    ruleset={}
    result={}
    for i,path in enumerate(files):
        device=['mobile','desktop'][i%2]
        brand=['mb','sc','bb','xon'][i//2]
        original=json.loads((folder/('home-'+device+'.json')).read_text())
        original_css=(folder/('home-'+device+'.css')).read_text().splitlines()
        h=Home(path)
        root=h.tree[0]
        a,b=list(flat(original)),list(flat(root))
        aliases={}
        matcher=difflib.SequenceMatcher(None,list(map(norm,a)),list(map(norm,b)),autojunk=False)
        for start,end,count in matcher.get_matching_blocks():
            for n in range(count):
                aliases[id(b[end+n])]=a[start+n]
        styles=list(h.styles)
        for node in b:
            old=aliases.get(id(node))
            if node[1] in ('Button','Divider','Navigator') and not node[2]:
                assert old and old[1]==node[1],node
                node[2]=old[2]
                if node[1]=='Divider':node[2][0][2]=[]
                for sub in list(flat(node))[1:]:
                    code=original_css[sub[0]].split('{',1)[1][:-1]
                    sub.append(ruleset.setdefault(code,len(ruleset)))
            if node[1]=='Button':assert old and old[1]=='Button'
            code=styles[node[0]]
            node[0]=old[0] if old else -1
            node.append(ruleset.setdefault(code,len(ruleset)))
        result.setdefault(brand,{})[device]=dict(frame=h.frame,tree=root)
        print(brand,device,h.frame,len(b))
    (folder/'product-homes.json').write_text(json.dumps(result,ensure_ascii=False,separators=(',',':'))+'\n')
    (folder/'product-homes.css').write_text(''.join('.wx-home .ph'+str(n)+'{'+s+'}\n' for s,n in ruleset.items()))
if len(sys.argv)==9:
    products(sys.argv[1:])
    sys.exit()
for file,kind in zip(sys.argv[1:],['mobile','desktop']):
    h=Home(file)
    print(kind,len(h.styles),len(h.assets))
    dest=Path('src/figma')/('home-'+kind)
    dest.with_suffix('.json').write_text(json.dumps(h.tree[0],ensure_ascii=False,separators=(',',':'))+'\n')
    dest.with_suffix('.css').write_text(''.join('.wx-home-'+kind+' .wh'+str(n)+'{'+s+'}\n' for s,n in h.styles.items()))
