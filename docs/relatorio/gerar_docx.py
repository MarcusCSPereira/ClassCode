"""Gera o relatório editável a partir de RELATORIO.md e de um mapa de paginação.

Executar com o Python do runtime de documentos. O mapa é produzido por
mapear_paginas.py após renderizar o DOCX; uma segunda geração atualiza os índices.
"""
from pathlib import Path
import argparse
import json
import re
from docx import Document
from docx.shared import Cm, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_TAB_ALIGNMENT
from docx.enum.section import WD_SECTION_START
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_CELL_VERTICAL_ALIGNMENT
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from PIL import Image

ROOT = Path(__file__).resolve().parent
REPO = ROOT.parent.parent
parser = argparse.ArgumentParser()
parser.add_argument('--page-map', type=Path, default=ROOT/'paginas.json')
args = parser.parse_args()
mapping = json.loads(args.page_map.read_text()) if args.page_map.exists() else {}
md = (ROOT / 'RELATORIO.md').read_text()
content = md.split('<!-- FRONT_END -->', 1)[1].strip()
lines = content.splitlines()
headings = [s[2:] for s in lines if s.startswith('# ') and s != '# Resumo']
figures = [re.match(r'!\[(.*?)\]', s).group(1) for s in lines if s.startswith('![')]
tables = [s for s in lines if re.match(r'^Quadro \d+ - ', s)]
doc = Document()
doc.core_properties.title = 'ClassCode'
doc.core_properties.subject = 'Aprendizagem de algoritmos com prática orientada e mediação docente'
doc.core_properties.author = 'Marcus César Santos Pereira; Kauan Rubem Fausto Matos; Lucca Fernandes Trancoso Nolasco; Franco Ribeiro Borba; Hércules Sampaio Oliveira'
doc.core_properties.keywords = 'Software educativo; Ensino de algoritmos; Resolução de problemas; Visualização de algoritmos'
for style in doc.styles:
    if style.type == 1:
        style.font.name = 'Times New Roman'
        style.font.size = Pt(12)
        style.font.color.rgb = RGBColor(0, 0, 0)
        rpr = style.element.get_or_add_rPr()
        fonts = rpr.find(qn('w:rFonts'))
        if fonts is None:
            fonts = OxmlElement('w:rFonts'); rpr.insert(0, fonts)
        for key in ('ascii','hAnsi','eastAsia','cs'):
            fonts.set(qn('w:'+key), 'Times New Roman')
        for key in ('asciiTheme','hAnsiTheme','eastAsiaTheme','cstheme'):
            fonts.attrib.pop(qn('w:'+key), None)
for border in list(doc.styles.element.xpath('.//w:pBdr')):
    border.getparent().remove(border)
normal = doc.styles['Normal']
normal.paragraph_format.line_spacing = 1.5
normal.paragraph_format.space_after = Pt(0)
normal.paragraph_format.first_line_indent = Cm(1.25)
normal.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
normal.paragraph_format.widow_control = True
for name in ('Title','Heading 1','Heading 2','Heading 3'):
    s = doc.styles[name]
    s.font.name = 'Times New Roman'; s.font.size = Pt(12); s.font.bold = True
    s.font.color.rgb = RGBColor(0,0,0)
    s.paragraph_format.first_line_indent = Cm(0)
    s.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.LEFT
    s.paragraph_format.keep_with_next = True
    s.paragraph_format.space_before = Pt(0)
    s.paragraph_format.space_after = Pt(12)
    s.paragraph_format.line_spacing = 1.5
doc.styles['Heading 1'].paragraph_format.page_break_before = True
doc.styles['Heading 2'].paragraph_format.space_before = Pt(10)
doc.styles['Heading 2'].paragraph_format.space_after = Pt(6)

def section_format(s):
    s.page_width=Cm(21); s.page_height=Cm(29.7)
    s.top_margin=Cm(3); s.left_margin=Cm(3)
    s.bottom_margin=Cm(2); s.right_margin=Cm(2)
    s.header_distance=Cm(1.5); s.footer_distance=Cm(1)

def plain(text='', align=WD_ALIGN_PARAGRAPH.CENTER, before=0, after=0, bold=False):
    p=doc.add_paragraph(); p.alignment=align
    p.paragraph_format.first_line_indent=Cm(0)
    p.paragraph_format.space_before=Pt(before); p.paragraph_format.space_after=Pt(after)
    p.add_run(text).bold=bold
    return p

def newpage(): doc.add_page_break()

def header_title(text):
    p=plain(text.upper(),after=18,bold=True)
    p.paragraph_format.keep_with_next=True
    return p

def add_inline(p,text):
    for s in re.split(r'(`[^`]+`|\*\*[^*]+\*\*)',text):
        bold=s.startswith('**') and s.endswith('**')
        r=p.add_run(s[2:-2] if bold else s[1:-1] if s.startswith('`') else s)
        r.bold=bold
        if s.startswith('`'):
            r.font.name='Courier New'; r.font.size=Pt(10)

def bookmark(p,name):
    idx=str(len(doc.element.body.xpath('.//w:bookmarkStart'))+1)
    start=OxmlElement('w:bookmarkStart'); start.set(qn('w:id'),idx); start.set(qn('w:name'),name)
    end=OxmlElement('w:bookmarkEnd'); end.set(qn('w:id'),idx)
    p._p.insert(0,start); p._p.append(end)

def index_page(title, entries, prefix):
    header_title(title)
    for i,text in enumerate(entries):
        p=doc.add_paragraph()
        p.paragraph_format.first_line_indent=Cm(0)
        p.paragraph_format.line_spacing=1.15
        p.paragraph_format.space_after=Pt(9)
        p.paragraph_format.keep_together=True
        p.paragraph_format.tab_stops.add_tab_stop(Cm(16), WD_TAB_ALIGNMENT.RIGHT)
        link=OxmlElement('w:hyperlink'); link.set(qn('w:anchor'),f'{prefix}{i}')
        r=OxmlElement('w:r'); t=OxmlElement('w:t'); t.text=text; r.append(t); link.append(r); p._p.append(link)
        p.add_run('\t'+str(mapping.get(text,'')))

section_format(doc.sections[0])
plain('UNIVERSIDADE ESTADUAL DO SUDOESTE DA BAHIA - UESB',bold=True)
plain('Departamento de Ciências Exatas e Tecnológicas')
plain('Curso de Ciência da Computação')
authors=['Marcus César Santos Pereira','Kauan Rubem Fausto Matos','Lucca Fernandes Trancoso Nolasco','Franco Ribeiro Borba','Hércules Sampaio Oliveira']
for i,a in enumerate(authors): plain(a,before=44 if i==0 else 0)
p=plain('CLASSCODE',before=65,bold=True); p.style=doc.styles['Title']; p.alignment=WD_ALIGN_PARAGRAPH.CENTER
plain('Aprendizagem de algoritmos com prática orientada e mediação docente',before=12,bold=True)
plain('Vitória da Conquista - BA',before=125)
plain('2026')
s=doc.add_section(WD_SECTION_START.NEW_PAGE); section_format(s)
s.header.is_linked_to_previous=False
num=OxmlElement('w:pgNumType'); num.set(qn('w:start'),'1'); s._sectPr.append(num)
for a in authors: plain(a)
plain('CLASSCODE',before=75,bold=True)
plain('Aprendizagem de algoritmos com prática orientada e mediação docente',before=12,bold=True)
p=plain('Relatório final de desenvolvimento apresentado à disciplina Software Educativo do Curso de Ciência da Computação da Universidade Estadual do Sudoeste da Bahia, como requisito parcial de avaliação.',align=WD_ALIGN_PARAGRAPH.JUSTIFY,before=55)
p.paragraph_format.left_indent=Cm(8); p.paragraph_format.line_spacing=1
p=plain('Professor: Prof. Gidevaldo Novais dos Santos.',align=WD_ALIGN_PARAGRAPH.LEFT,before=16)
p.paragraph_format.left_indent=Cm(8); p.paragraph_format.line_spacing=1
plain('Vitória da Conquista - BA',before=135); plain('2026')
newpage(); header_title('Resumo')
summary=content.split('# Resumo',1)[1].split('# 1 Introdução',1)[0].strip()
for text in summary.split('\n\n'):
    p=doc.add_paragraph(text); p.paragraph_format.first_line_indent=Cm(0)
    p.paragraph_format.space_after=Pt(14)
newpage(); index_page('Lista de figuras',figures,'fig')
newpage(); index_page('Lista de quadros',tables,'tab')
newpage(); header_title('Lista de abreviaturas e siglas')
siglas={'OA':'Objetivo de aprendizagem','OE':'Objetivo específico','RF':'Requisito funcional','RNF':'Requisito não funcional','RP':'Requisito pedagógico','UESB':'Universidade Estadual do Sudoeste da Bahia'}
for a,b in siglas.items():
    p=doc.add_paragraph(f'{a} - {b}'); p.paragraph_format.first_line_indent=Cm(0); p.paragraph_format.line_spacing=1.1; p.paragraph_format.space_after=Pt(4)
newpage(); index_page('Sumário',headings,'sec')
s=doc.add_section(WD_SECTION_START.NEW_PAGE); section_format(s)
s.header.is_linked_to_previous=False
body_num=s._sectPr.find(qn('w:pgNumType'))
if body_num is None:
    body_num=OxmlElement('w:pgNumType'); s._sectPr.append(body_num)
body_num.set(qn('w:start'),'7')
p=s.header.paragraphs[0]; p.alignment=WD_ALIGN_PARAGRAPH.RIGHT
p.paragraph_format.first_line_indent=Cm(0)
field=OxmlElement('w:fldSimple'); field.set(qn('w:instr'),'PAGE'); p._p.append(field)

def add_table(rows):
    n=len(rows[0]); table=doc.add_table(rows=0, cols=n)
    table.alignment=WD_TABLE_ALIGNMENT.CENTER; table.autofit=False
    weights={2:[0.30,0.70],3:[0.16,0.46,0.38],4:[0.12,0.39,0.31,0.18],5:[0.09,0.15,0.13,0.23,0.40]}.get(n,[1/n]*n)
    if rows[0][0]=='Parte da aplicação': weights=[0.26,0.26,0.48]
    if rows[0][0]=='Problema ou necessidade': weights=[0.30,0.46,0.24]
    if rows[0][0] in ('Trabalho','Dimensão'): weights=[0.18,0.30,0.27,0.25]
    if rows[0][0]=='Código' and n==4: weights=[0.09,0.59,0.15,0.17]
    if rows[0][0]=='Ponto': weights=[0.30,0.46,0.24]
    if rows[0][0]=='RF': weights=[0.14,0.43,0.43]
    if rows[0][0]=='OA': weights=[0.13,0.16,0.16,0.25,0.30]
    for c,w in zip(table.columns,weights): c.width=Cm(16*w)
    borders=OxmlElement('w:tblBorders')
    for name in ('top','left','bottom','right','insideH','insideV'):
        el=OxmlElement('w:'+name); el.set(qn('w:val'),'single'); el.set(qn('w:sz'),'4'); el.set(qn('w:color'),'D9D9D9'); borders.append(el)
    table._tbl.tblPr.append(borders)
    for i,row in enumerate(rows):
        tr=table.add_row(); no_split=OxmlElement('w:cantSplit'); tr._tr.get_or_add_trPr().append(no_split)
        if i==0: tr._tr.get_or_add_trPr().append(OxmlElement('w:tblHeader'))
        for j,(cell,text,w) in enumerate(zip(tr.cells,row,weights)):
            cell.width=Cm(16*w); cell.vertical_alignment=WD_CELL_VERTICAL_ALIGNMENT.CENTER
            tcpr=cell._tc.get_or_add_tcPr()
            mar=OxmlElement('w:tcMar')
            for key in ('top','bottom','left','right'):
                el=OxmlElement('w:'+key); el.set(qn('w:w'),'85'); el.set(qn('w:type'),'dxa'); mar.append(el)
            tcpr.append(mar)
            if i==0:
                sh=OxmlElement('w:shd'); sh.set(qn('w:fill'),'E7E7E7'); tcpr.append(sh)
            p=cell.paragraphs[0]; p.paragraph_format.first_line_indent=Cm(0)
            p.paragraph_format.line_spacing=1.1; p.paragraph_format.space_after=Pt(2)
            p.paragraph_format.space_before=Pt(2); p.alignment=WD_ALIGN_PARAGRAPH.LEFT
            # Mantém quadros curtos juntos e a última linha ligada à fonte.
            if len(rows)<=7 or i==len(rows)-1:
                p.paragraph_format.keep_with_next=True
            add_inline(p,text)
            for run in p.runs: run.font.size=Pt(10); run.bold=i==0
    return table

body=content[content.index('# 1 Introdução'):].splitlines()
i=0; fig_idx=0; tab_idx=0; sec_idx=0; references=False
while i<len(body):
    line=body[i].strip()
    if not line: i+=1; continue
    if line.startswith('# '):
        title=line[2:]; p=doc.add_paragraph(title.upper(),style='Heading 1')
        if sec_idx==0: p.paragraph_format.page_break_before=False
        bookmark(p,f'sec{sec_idx}'); sec_idx+=1
        references=title=='Referências'
    elif line.startswith('## '): doc.add_paragraph(line[3:],style='Heading 2')
    elif line.startswith('!['):
        match=re.match(r'!\[(.*?)\]\((.*?)\)',line); caption,path=match.groups()
        p=doc.add_paragraph(caption); p.paragraph_format.first_line_indent=Cm(0); p.alignment=WD_ALIGN_PARAGRAPH.CENTER
        p.paragraph_format.keep_with_next=True; p.paragraph_format.line_spacing=1
        p.paragraph_format.space_before=Pt(12); p.paragraph_format.space_after=Pt(6)
        for run in p.runs: run.font.size=Pt(10)
        bookmark(p,f'fig{fig_idx}'); fig_idx+=1
        image_path=ROOT/path
        with Image.open(image_path) as img: w,h=img.size
        width=min(16,12.5*w/h)
        p=doc.add_paragraph(); p.paragraph_format.first_line_indent=Cm(0); p.alignment=WD_ALIGN_PARAGRAPH.CENTER
        p.paragraph_format.line_spacing=1; p.paragraph_format.keep_with_next=True
        shape=p.add_run().add_picture(str(image_path),width=Cm(width))
        shape._inline.docPr.set('descr',caption)
    elif re.match(r'^Quadro \d+ - ',line):
        p=doc.add_paragraph(line); p.paragraph_format.first_line_indent=Cm(0)
        p.paragraph_format.line_spacing=1; p.paragraph_format.keep_with_next=True
        p.paragraph_format.space_before=Pt(10); p.paragraph_format.space_after=Pt(6)
        for run in p.runs: run.font.size=Pt(10)
        bookmark(p,f'tab{tab_idx}'); tab_idx+=1
    elif line.startswith('|'):
        rows=[]
        while i<len(body) and body[i].strip().startswith('|'):
            fields=[s.strip() for s in body[i].strip().strip('|').split('|')]
            if not all(re.match(r'^:?-+:?$',s.replace(' ','')) for s in fields): rows.append(fields)
            i+=1
        add_table(rows); continue
    else:
        p=doc.add_paragraph(); add_inline(p,line)
        if line.startswith('Fonte:'):
            p.paragraph_format.first_line_indent=Cm(0); p.alignment=WD_ALIGN_PARAGRAPH.LEFT
            p.paragraph_format.line_spacing=1; p.paragraph_format.space_before=Pt(5); p.paragraph_format.space_after=Pt(10)
            for run in p.runs: run.font.size=Pt(10)
        elif references:
            p.paragraph_format.first_line_indent=Cm(0); p.alignment=WD_ALIGN_PARAGRAPH.LEFT
            p.paragraph_format.line_spacing=1; p.paragraph_format.space_after=Pt(12)
            p.paragraph_format.keep_together=True
        elif re.match(r'^\d+\. ',line):
            p.paragraph_format.first_line_indent=Cm(0); p.paragraph_format.left_indent=Cm(0.7)
            p.paragraph_format.space_after=Pt(6)
    i+=1
settings=doc.settings.element
lang=OxmlElement('w:themeFontLang'); lang.set(qn('w:val'),'pt-BR'); settings.append(lang)
output=REPO/'output/documents/Relatorio_ClassCode.docx'
output.parent.mkdir(parents=True,exist_ok=True); doc.save(output)
print(output)
