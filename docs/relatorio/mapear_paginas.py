"""Extrai paginação para índices gerados automaticamente na próxima geração."""
from pathlib import Path
from pypdf import PdfReader
import json
import re
import sys
root=Path(__file__).resolve().parent
md=(root/'RELATORIO.md').read_text().split('<!-- FRONT_END -->',1)[1]
keys=[s[2:] for s in md.splitlines() if s.startswith('# ') and s!='# Resumo']
keys += [re.match(r'!\[(.*?)\]',s).group(1) for s in md.splitlines() if s.startswith('![')]
keys += [s for s in md.splitlines() if re.match(r'^Quadro \d+ - ',s)]
norm=lambda s: re.sub(r'\s+','',s).casefold()
pages=[p.extract_text() or '' for p in PdfReader(sys.argv[1]).pages]
start=next(i for i,t in enumerate(pages) if re.search(r'1\s+INTRODUÇÃO\s*\n\s*1\.1',t))
mapping={}
for key in keys:
    for i,t in enumerate(pages[start:],start):
        if key.startswith(('Figura ','Quadro ')):
            found=norm(key) in norm(t)
        else:
            # Um título é um bloco em caixa alta no início da página. Evita
            # confundir menções a referências ou anexos no corpo com a seção.
            beginning=''.join(t.splitlines()[1:5])
            found=norm(beginning).startswith(norm(key))
        if found: mapping[key]=i; break
missing=set(keys)-mapping.keys()
if missing: raise ValueError(f'Cabeçalhos não localizados: {missing}')
out=Path(sys.argv[2]); out.write_text(json.dumps(mapping,ensure_ascii=False,indent=2))
ref=mapping['Referências']; intro=mapping['1 Introdução']
print(json.dumps({'paginas_totais':len(pages),'paginas_textuais':ref-intro,'introducao_fisica':intro+1,'referencias_fisica':ref+1,'indices':str(out)},ensure_ascii=False))
