from PIL import Image, ImageDraw
from pathlib import Path
import json
p=Path(__file__).resolve().parents[1]/'games/pixel-art'
colors=[
['#fff4da','#c78c62','#725266','#e9aaac','#302e4b','#ffffff','#7ab7a4','#edb95c','#758fce'],
['#f4e4fa','#a584d0','#6c5a9e','#f3a5be','#46385f','#fffdf7','#71bca7','#ebc266','#85aee2'],
['#e8f1df','#dc9b62','#8b5d47','#ec9c8f','#384b57','#fffdf6','#58a889','#f4cd77','#75a3c8'],
['#e8eafc','#82acd2','#4f6eab','#f1a5bd','#3f3b69','#fffdf4','#77c9b5','#f2cb70','#b5a1e6']]
# indexed pigment 1..9, background 0 remains blank
def art(cat,motif,var):
 im=Image.new('P',(32,32),0);d=ImageDraw.Draw(im)
 def el(b,c):d.ellipse(b,fill=c)
 def rr(b,r,c):d.rounded_rectangle(b,r,fill=c)
 def poly(points,c):d.polygon(points,fill=c)
 def rect(b,c):d.rectangle(b,fill=c)
 def eyes(x1=12,x2=20,y=15):el((x1,y,x1+1,y+1),5);el((x2,y,x2+1,y+1),5)
 # Four original palette editions with different framing/spark placement.
 if var%2:el((1,1,30,30),1)
 else:rr((1,1,30,30),6,1)
 if cat=='animals':
  if motif==0: # cat
   poly([(5,15),(5,4),(13,10),(19,10),(27,4),(27,16)],2);el((5,9,27,28),2);poly([(7,7),(7,13),(11,11)],4);poly([(22,11),(25,7),(25,13)],4);el((12,18,20,25),6);eyes();el((15,19,17,20),4)
  elif motif==1: # panda
   el((3,4,12,13),5);el((20,4,29,13),5);el((5,7,27,28),6);el((8,13,14,21),5);el((18,13,24,21),5);el((11,15,12,16),6);el((20,15,21,16),6);el((14,20,18,22),5)
  elif motif==2: # rabbit
   el((8,2,14,16),6);el((18,2,24,16),6);el((10,4,12,13),4);el((20,4,22,13),4);el((5,10,27,29),6);eyes(y=18);el((15,21,17,22),4);el((7,22,10,23),4);el((22,22,25,23),4)
  elif motif==3: # owl
   poly([(5,4),(12,8),(20,8),(27,4),(27,21),(22,28),(10,28),(5,21)],3);el((6,10,16,20),6);el((16,10,26,20),6);eyes(11,21,14);poly([(15,18),(18,18),(16,22)],8);el((11,21,21,28),2)
  else: # fish
   poly([(20,16),(28,7),(28,25)],3);el((4,8,24,24),2);el((7,12,10,15),6);el((8,13,9,14),5);poly([(10,9),(16,4),(20,9)],4);d.arc((14,10,22,23),90,270,fill=3,width=2)
 elif cat=='nature':
  if motif==0:
   rect((15,15,17,29),7);poly([(15,23),(5,19),(6,25),(15,27)],7);poly([(17,22),(26,17),(26,24),(17,26)],7)
   for b in [(10,2,21,13),(4,8,15,19),(17,8,28,19),(10,13,21,24)]:el(b,4)
   el((12,9,20,17),8)
  elif motif==1:
   el((20,3,28,11),8);poly([(2,25),(11,6),(22,25)],9);poly([(9,10),(11,6),(14,12),(10,11)],6);poly([(13,25),(23,12),(30,25)],7);rect((2,25,30,28),3);d.line((3,27,29,27),fill=6,width=1)
  elif motif==2:
   rect((14,17,18,28),3)
   for b in [(5,11,19,24),(13,10,27,24),(7,3,24,19)]:el(b,7)
   for x,y in [(10,14),(21,13),(15,7),(14,19)]:el((x,y,x+2,y+2),8)
  elif motif==3:
   el((4,5,27,27),9);el((10,6,29,23),1);el((9,19,12,22),6);poly([(24,3),(25,6),(28,7),(25,8),(24,11),(23,8),(20,7),(23,6)],8);el((4,3,6,5),8)
  else:
   for b in [(5,3,16,17),(16,3,27,17),(7,15,16,27),(16,15,25,27)]:el(b,4)
   rr((15,8,17,27),1,5);el((8,8,13,13),8);el((19,8,24,13),8);el((10,19,13,22),9);el((19,19,22,22),9)
 elif cat=='food':
  if motif==0:
   poly([(6,14),(26,14),(22,28),(10,28)],3);rr((5,8,27,18),5,4);el((9,4,23,15),4);el((14,2,18,6),2);rect((14,19,15,26),2);rect((19,19,20,26),2)
  elif motif==1:
   el((5,7,18,27),4);el((14,7,27,27),4);poly([(15,9),(15,3),(18,2),(18,9)],3);el((18,4,25,8),7);el((8,11,11,15),6)
  elif motif==2:
   el((4,4,28,28),2);el((8,8,24,24),4);el((12,12,20,20),1)
   for x,y in [(11,9),(22,13),(8,18),(16,23),(21,21)]:rect((x,y,x+2,y+1),8)
  elif motif==3:
   poly([(5,12),(27,12),(16,29)],8);el((5,4,18,16),4);el((14,4,27,16),6);el((10,2,22,13),9);d.line((10,19,19,26),fill=2,width=1);d.line((21,19,13,26),fill=2,width=1)
  else:
   poly([(4,11),(28,11),(16,29)],7);poly([(6,12),(26,12),(16,25)],4)
   for x,y in [(11,15),(19,15),(15,21)]:rect((x,y,x+1,y+1),5)
 elif cat=='places':
  if motif==0:
   rect((3,19,29,29),7);rect((7,11,25,25),6);poly([(4,12),(16,3),(28,12)],3);rect((14,17,18,25),2);rect((9,15,12,18),9);rect((20,15,23,18),9)
  elif motif==1:
   el((7,2,25,20),4);rect((15,3,17,19),6);d.line((9,18,14,25,18,25,23,18),fill=3,width=1);rr((12,24,20,29),2,2)
  elif motif==2:
   rect((3,22,28,28),9);poly([(5,20),(27,20),(22,25),(10,25)],3);rect((15,6,16,21),5);poly([(17,6),(17,18),(26,18)],6);poly([(14,9),(6,18),(14,18)],4)
  elif motif==3:
   el((22,3,28,9),8);rect((10,10,22,28),6);poly([(8,10),(16,4),(24,10)],3);rect((10,16,22,19),4);rect((13,22,18,28),3);rect((3,28,29,29),9)
  else:
   rect((6,10,25,28),3);rect((9,6,15,28),9);rect((19,3,24,28),2)
   for x in [10,13,20,23]:
    for y in range(10,26,5):rect((x,y,x+1,y+2),8)
   rect((3,28,29,29),5)
 else:
  if motif==0:
   rect((6,12,25,28),9);rect((6,9,10,14),9);rect((21,9,25,14),9);poly([(10,12),(16,3),(22,12)],3);rect((13,20,19,28),5);rect((8,16,10,19),6);rect((21,16,23,19),6)
  elif motif==1:
   el((5,8,27,25),7);poly([(5,13),(2,7),(12,11)],9);poly([(20,12),(29,5),(26,16)],9);el((19,13,22,16),6);el((20,14,21,15),5);poly([(7,21),(5,29),(12,25)],3);poly([(22,21),(26,29),(19,25)],3)
  elif motif==2:
   poly([(16,2),(20,12),(30,12),(22,19),(25,29),(16,23),(7,29),(10,19),(2,12),(12,12)],8);eyes(12,19,15);el((15,18,17,19),4)
  elif motif==3:
   poly([(6,18),(20,4),(27,11),(13,25)],9);poly([(6,18),(13,25),(5,28),(3,24)],3);poly([(20,4),(27,11),(29,3)],4);poly([(26,1),(27,4),(30,5),(27,6),(26,9),(25,6),(22,5),(25,4)],8)
  else:
   poly([(3,13),(9,5),(23,5),(29,13),(16,29)],9);poly([(9,5),(13,13),(19,13),(23,5)],6);poly([(3,13),(13,13),(16,29)],3);poly([(29,13),(19,13),(16,29)],7)
 if var in (1,3):
  for x,y in [(3,3),(28,3),(3,27)]:d.point((x,y),fill=8)
 if var==2:im=im.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
 n=[16,24,24,32][var]
 im=im.resize((n,n),Image.Resampling.NEAREST)
 return {'n':n,'pixels':list(im.getdata()),'colors':colors[var]}
names={'animals':['Kitten','Panda','Rabbit','Owl','Fish'],'nature':['Blossom','Mountain','Tree','Moon','Butterfly'],'food':['Cupcake','Apple','Donut','Ice Cream','Watermelon'],'places':['Cottage','Balloon','Sailboat','Lighthouse','City'],'fantasy':['Castle','Dragon','Star','Magic Wand','Gem']}
pictures=[]
for cat,items in names.items():
 for i,name in enumerate(items):
  for v,style in enumerate(['Sunny','Lavender','Meadow','Twilight']):
   a=art(cat,i,v);pictures.append(dict(id=f'{cat}-{i}-{v}',category=cat,name=f'{name} · {style}',**a))
(p/'art.js').write_text('window.PixelPictures='+json.dumps(pictures,separators=(',',':'))+';\n')
print(len(pictures), 'pictures', len(set((x['n'],tuple(x['pixels']),tuple(x['colors'])) for x in pictures)))
