"""Create one self-contained offline arcade, isolating each game in an iframe."""
from pathlib import Path
import json,re,base64,mimetypes
root=Path(__file__).resolve().parents[1]
games={'memory':('memory-match','Animal Memory Match'),'blocks':('block-puzzle','Block Puzzle'),'water':('water-sort','Water Sort'),'words':('word-connect','Word Connect'),'sudoku':('sudoku','Sudoku'),'nonogram':('nonogram','Nonogram'),'merge':('number-merge','Number Merge (2048)'),'mines':('minesweeper','Minesweeper'),'bubbles':('bubble-shooter','Bubble Shooter'),'wordsearch':('word-search','Word Search'),'solitaire':('solitaire','Solitaire'),'pixelart':('pixel-art','Color by Number')}
def inline(path):
    html=path.read_text()
    html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>\n'+(path.parent/m.group(1)).read_text()+'\n</style>',html)
    html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>\n'+(path.parent/m.group(1)).read_text()+'\n</script>',html)
    def embed(m):
        f=path.parent/m.group(2)
        mime=mimetypes.guess_type(f.name)[0] or 'application/octet-stream'
        return m.group(1)+'data:'+mime+';base64,'+base64.b64encode(f.read_bytes()).decode()+'"'
    html=re.sub(r'((?:src|href)=")((?:[.][.]/)*assets/[^"]+\.(?:png|ico))"',embed,html)
    return html
def inline_game(name):
    html=inline(root/'games'/name/'index.html')
    return html.replace('href="../../index.html"', 'href="#home" onclick="parent.postMessage(\'little-arcade-home\',\'*\');return false"')
home=inline(root/'index.html')
home=home.replace('href="index.html"','href="#home"')
for token,(folder,title) in games.items():home=home.replace(f'href="games/{folder}/index.html"',f'href="#{token}"')
home=home.replace('<header class="nav">','<header class="nav" id="homeNav">').replace('<main class="home">','<main class="home" id="homeMain">')
data=json.dumps({token:{'html':inline_game(folder),'title':title} for token,(folder,title) in games.items()},ensure_ascii=False).replace('<','\\u003c')
launcher='''
<style>.arcade-game-frame{display:block;border:0;width:100%;height:100vh;height:100dvh;background:#f8f6fc}.arcade-game-frame[hidden]{display:none}body.in-game{overflow:hidden}</style>
<iframe id="gameFrame" class="arcade-game-frame" title="Little Arcade game" hidden></iframe>
<script>
const arcadeGames=PAGE_DATA;
const gameFrame=document.getElementById('gameFrame'),homeNav=document.getElementById('homeNav'),homeMain=document.getElementById('homeMain');
let current=null;
function route(){
 const target=location.hash.slice(1),show=Object.prototype.hasOwnProperty.call(arcadeGames,target);
 homeNav.hidden=show;homeMain.hidden=show;gameFrame.hidden=!show;document.body.classList.toggle('in-game',show);
 if(show&&current!==target){gameFrame.title=arcadeGames[target].title;gameFrame.srcdoc=arcadeGames[target].html;current=target;}
 else if(!show&&current!==null){gameFrame.removeAttribute('srcdoc');current=null;}
 if(!show)window.renderHomeProgress?.();
 document.title=show?arcadeGames[target].title+' | Little Arcade':'Little Arcade | Free Online Games';
}
window.addEventListener('hashchange',route);
window.addEventListener('message',e=>{if(e.source===gameFrame.contentWindow&&e.data==='little-arcade-home')location.hash='home'});
route();
</script>
'''.replace('PAGE_DATA',data)
home=home.replace('</body>',launcher+'</body>')
(root.parent/'little-arcade-v13.html').write_text(home)
