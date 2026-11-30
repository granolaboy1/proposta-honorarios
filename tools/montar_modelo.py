# Gera assets/modelo.pdf a partir da proposta original (vetorial, sem perder qualidade).
# Uso: py -3.12 tools/montar_modelo.py "caminho/da/proposta original.pdf"
import sys, pymupdf

src = pymupdf.open(sys.argv[1])
out = pymupdf.open()

def limpa(pi, apagar_texto, brancos=()):
    out.insert_pdf(src, from_page=pi, to_page=pi)
    p = out[-1]
    for b in p.get_text("dict")["blocks"]:
        for l in b.get("lines", []):
            r = pymupdf.Rect(l["bbox"])
            if r.y0 > 805 or apagar_texto(r):  # número da página sempre sai
                p.add_redact_annot(r)
    p.apply_redactions(images=pymupdf.PDF_REDACT_IMAGE_NONE,
                       graphics=pymupdf.PDF_REDACT_LINE_ART_NONE,
                       text=pymupdf.PDF_REDACT_TEXT_REMOVE)
    for w in brancos:
        p.draw_rect(pymupdf.Rect(w), color=None, fill=(1, 1, 1), overlay=True)

nada = lambda r: False
limpa(0, nada)                                              # 0 capa
limpa(1, nada)                                              # 1 quem somos
limpa(2, lambda r: 200 < r.y0 < 245 or r.y0 > 515)          # 2 carta (fica o texto fixo e a faixa)
limpa(3, lambda r: r.y0 > 390)                              # 3 serviços, 1ª página (fica a faixa)
limpa(3, lambda r: True, [(55, 330, 545, 380)])             # 4 serviços, continuação
limpa(4, lambda r: r.y0 > 265, [(50, 270, 548, 795)])       # 5 investimento
limpa(5, lambda r: r.y0 > 265, [(50, 270, 548, 795)])       # 6 condições gerais
limpa(6, lambda r: 240 < r.y0 < 258)                        # 7 validade (sai só a data)

# Conserve os subconjuntos das fontes (sem importar texto de clientes).
import json, re
from pathlib import Path
fonts = {}; aliases = []; count = len(out)
for i in range(len(src)):
    out.insert_pdf(src, from_page=i, to_page=i)
    for ref, _, _, name, *_ in out[-1].get_fonts():
        if not ('HelveticaLTPro' in name or 'Montserrat-Regular' in name): continue
        cmap_ref = int(out.xref_get_key(ref, 'ToUnicode')[1].split()[0]); cmap = out.xref_stream(cmap_ref).decode('ascii'); codes = {}
        for block in re.findall(r'beginbfchar(.*?)endbfchar', cmap, re.S):
            for a,b in re.findall(r'<(\w+)>\s*<(\w+)>',block): codes[chr(int(b,16))] = a
        for block in re.findall(r'beginbfrange(.*?)endbfrange', cmap, re.S):
            for a,b,c in re.findall(r'<(\w+)>\s*<(\w+)>\s*<(\w+)>',block):
                for gid in range(int(a,16),int(b,16)+1): codes[chr(int(c,16)+gid-int(a,16))] = '%04X'%gid
        style = 'b' if name.endswith('-Bold') else 'n' if 'Montserrat' in name else 'r'
        codes = {c:k for c,k in codes.items() if c not in fonts.setdefault(style,{})}
        if not codes: continue
        alias = 'Tipo'+str(len(aliases)); aliases.append('/%s %d 0 R'%(alias,ref)); fonts[style].update({c:[alias,k] for c,k in codes.items()})
out.xref_set_key(out[0].xref, 'Resources/Font', '<< '+' '.join(aliases)+' >>'); out.delete_pages(from_page=count,to_page=len(out)-1)
path = Path(sys.argv[2] if len(sys.argv)>2 else 'assets/modelo.pdf')
out.save(str(path), garbage=4, deflate=True)
path.with_name('tipografia.js').write_text('const TIPOGRAFIA = '+json.dumps(fonts,ensure_ascii=True)+';\n',encoding='utf-8')
for i, p in enumerate(out):
    print(i, [tuple(round(v) for v in im["bbox"]) for im in p.get_image_info()])
