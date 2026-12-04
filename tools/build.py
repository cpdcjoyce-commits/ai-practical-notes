#!/usr/bin/env python3
"""Validate actual notes and rebuild the public search index deterministically."""
import json, re, datetime, subprocess
from pathlib import Path
from urllib.parse import urlsplit
ROOT=Path(__file__).resolve().parents[1]
REQUIRED={'id','title','summary','category','platforms','cost','difficulty','date','verification','tags','blocks','sources'}
TYPES={'heading','paragraph','list','steps','diagram','table','callout','code','image'}
def validate(n,p):
    assert isinstance(n,dict) and REQUIRED<=n.keys(),f'{p}: missing required fields'
    assert re.fullmatch(r'[a-z0-9][a-z0-9-]{2,100}',n['id']) and n['id']==p.stem and not n['id'].startswith('example-'),f'{p}: invalid id'
    datetime.date.fromisoformat(n['date'])
    for field in ('title','summary','category','cost','difficulty','verification'):
        assert isinstance(n[field],str) and n[field].strip(),f'{p}: invalid {field}'
    for field in ('platforms','tags'):
        assert isinstance(n[field],list) and all(isinstance(v,str) and v.strip() for v in n[field]),f'{p}: invalid {field}'
    assert n['platforms'],f'{p}: at least one platform'
    assert isinstance(n['blocks'],list) and n['blocks'],f'{p}: blocks required'
    for b in n['blocks']:
        assert isinstance(b,dict) and b.get('type') in TYPES,f'{p}: unsupported block'
    assert any(b['type'] in {'diagram','table','image'} for b in n['blocks']),f'{p}: visual block required'
    assert n['sources'],f'{p}: verified public sources required'
    for s in n['sources']:
        u=urlsplit(s['url']); assert u.scheme in ('https','http') and u.netloc and not u.username and not u.password,f'{p}: invalid source URL'
        assert s.get('title') and s.get('checked'),f'{p}: source metadata required'
        datetime.date.fromisoformat(s['checked'])
    return n

def main():
    subprocess.run(['node', str(ROOT/'tools'/'validate-notes.js'), '--sources-only'], check=True)
    all_notes=[]; seen=set()
    for p in sorted((ROOT/'notes').glob('*.json')):
        n=validate(json.loads(p.read_text(encoding='utf-8')),p)
        assert n['id'] not in seen,f'{p}: duplicate id';seen.add(n['id']);all_notes.append(n)
    all_notes.sort(key=lambda n:(n.get('updatedDate',n['date']),n['id']),reverse=True)
    # Escape script delimiters in the generated data as defense in depth.
    payload=json.dumps(all_notes,ensure_ascii=False,indent=2).replace('<','\\u003c').replace('>','\\u003e').replace('&','\\u0026')
    dest=ROOT/'notes.js';temp=ROOT/'notes.js.tmp';temp.write_text('window.AI_NOTES = '+payload+';\n',encoding='utf-8');temp.replace(dest)
    print(f'Built {len(all_notes)} notes.')
if __name__=='__main__':main()
