from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit,unquote
import json,xml.etree.ElementTree as ET
from destinations import KARSTATION_HOSTS, PUBLIC_LINK_HOSTS, validate_destination
R=Path(__file__).parent;D=R/'dist'
class Audit(HTMLParser):
 def __init__(self):super().__init__();self.h1=0;self.title='';self.intitle=False;self.ld=False;self.ldtext='';self.schemas=[];self.links=[];self.checkout_links=[];self.assets=[];self.ids=[];self.refs=[];self.canonical=[];self.meta=[]
 def handle_starttag(self,t,a):
  d=dict(a)
  if t=='h1':self.h1+=1
  if t=='title':self.intitle=True
  if t=='meta':self.meta.append(d)
  if t=='link' and d.get('rel')=='canonical':self.canonical.append(d.get('href'))
  if t=='link' and d.get('rel') in ['stylesheet','icon']:self.assets.append(d.get('href'))
  if t=='a' and d.get('href'):self.links.append(d.get('href'))
  if t=='a' and 'data-plan' in d:
   self.checkout_links.extend((key, d.get(key)) for key in ('data-lk', 'data-international'))
  if t in ['img','script'] and d.get('src'):self.assets.append(d.get('src'))
  if 'id' in d:self.ids.append(d['id'])
  if 'aria-controls' in d:self.refs.append(d['aria-controls'])
  if 'aria-labelledby' in d:self.refs.append(d['aria-labelledby'])
  if t=='script' and d.get('type')=='application/ld+json':self.ld=True;self.ldtext=''
 def handle_data(self,d):
  if self.intitle:self.title+=d
  if self.ld:self.ldtext+=d
 def handle_endtag(self,t):
  if t=='title':self.intitle=False
  if t=='script' and self.ld:self.schemas.append(json.loads(self.ldtext));self.ld=False
errors=[];titles=[];refs=0;schema_count=0;pages=list(D.rglob('*.html'))
for p in pages:
 a=Audit();a.feed(p.read_text())
 if a.h1!=1:errors.append(f'{p.relative_to(D)}: h1={a.h1}')
 if not a.title:errors.append(f'{p}: missing title')
 titles.append(a.title)
 if p.name!='404.html':
  if len(a.canonical)!=1:errors.append(f'{p}: canonical')
  if not a.schemas:errors.append(f'{p}: missing JSON-LD')
  if not any(m.get('name')=='description' for m in a.meta):errors.append(f'{p}: description')
 if len(a.ids)!=len(set(a.ids)):errors.append(f'{p}: duplicate IDs')
 for ref in a.refs:
  if ref not in a.ids:errors.append(f'{p}: missing accessible target {ref}')
 for attribute, url in a.checkout_links:
  try:
   validate_destination(url, hosts=KARSTATION_HOSTS, label=f'Checkout {attribute}')
  except ValueError as error:
   errors.append(f'{p.relative_to(D)}: {error}')
 for ref in a.links+a.assets:
  try:
   parts=urlsplit(ref)
  except ValueError:
   errors.append(f'{p.relative_to(D)}: malformed link or asset URL')
   continue
  if parts.scheme or parts.netloc or ref.startswith('//') or '\\' in ref:
   if ref in a.assets:
    errors.append(f'{p.relative_to(D)}: unapproved asset origin')
   else:
    try:
     validate_destination(ref, hosts=PUBLIC_LINK_HOSTS, label='Public link')
    except ValueError as error:
     errors.append(f'{p.relative_to(D)}: {error}')
   continue
  if not parts.path:
   if parts.fragment and parts.fragment not in a.ids:errors.append(f'{p}: missing anchor {ref}')
   continue
  path=unquote(parts.path)
  if not path.startswith('/') or any(segment in {'.', '..'} for segment in path.split('/')):
   errors.append(f'{p.relative_to(D)}: invalid local link or asset path')
   continue
  f=D/path.lstrip('/')
  if path.endswith('/'):f=f/'index.html'
  if not f.resolve().is_relative_to(D.resolve()) or not f.is_file():
   errors.append(f'{p.relative_to(D)}: invalid or missing link or asset target')
  refs+=1
 schema_count+=len(a.schemas)
if len(titles)!=len(set(titles)):errors.append('Duplicate titles')
urls=[x.text for x in ET.parse(D/'sitemap.xml').findall('.//{*}loc')]
for u in urls:
 path=urlsplit(u).path;f=D/path.lstrip('/')
 if path.endswith('/'):f=f/'index.html'
 if not f.exists():errors.append('Missing sitemap target '+u)
from datetime import datetime, timezone
report={'date':datetime.now(timezone.utc).date().isoformat(),'canonical_pages':len(urls),'HTML_documents':len(pages),'local_link_asset_checks':refs,'JSON_LD_documents_parsed':schema_count,'errors':errors}
(R/'docs/validation-report.json').write_text(json.dumps(report,indent=2));print(json.dumps(report,indent=2));assert not errors
