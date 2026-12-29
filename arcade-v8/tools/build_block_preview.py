from pathlib import Path
root=Path(__file__).resolve().parents[1]
game=root/'games/block-puzzle'
html=(game/'index.html').read_text()
html=html.replace('<link rel="stylesheet" href="style.css">','<style>\n'+(game/'style.css').read_text()+'\n</style>')
for src,p in [('../../shared/storage.js',root/'shared/storage.js'),('engine.js',game/'engine.js'),('game.js',game/'game.js')]:
    html=html.replace(f'<script src="{src}"></script>','<script>\n'+p.read_text()+'\n</script>')
html=html.replace('<a class="brand" href="../../index.html" id="homeLink">','<span class="brand" id="homeLink">').replace('little<span>arcade</span></a>','little<span>arcade</span></span>').replace('<a class="breadcrumb" href="../../index.html" id="breadcrumb">← All games</a>','')
(root.parent/'block-puzzle-v1.3.html').write_text(html)
