/* Original procedural animal portraits, drawn on canvas. No external artwork. */
window.AnimalArt = (() => {
  const animals = [
    ['Kitten','#f4b18a','#fbe0cb','cat'],['Puppy','#c99a72','#ffe6bf','dog'],
    ['Panda','#f9f6ef','#ccebd7','panda'],['Bunny','#fdf5ec','#eedff9','rabbit'],
    ['Fox','#ef9758','#ffe1c3','fox'],['Frog','#83c878','#d5efd4','frog'],
    ['Monkey','#ad795a','#ffdfb6','monkey'],['Koala','#a6b3cc','#dce7fb','koala'],
    ['Lion','#eec16c','#ffedbc','lion'],['Tiger','#e9a35f','#ffe1c7','tiger'],
    ['Cow','#fdf7ea','#e3e5f8','cow'],['Piglet','#f2a9b9','#fce1e8','pig'],
    ['Octopus','#d39bce','#f2dff5','octopus'],['Unicorn','#faf1ff','#e9ddfa','unicorn'],
    ['Penguin','#657a9d','#d8eff6','penguin'],['Hamster','#e8bb83','#fff0ce','hamster'],
    ['Owl','#bd8f73','#e7e5fb','owl'],['Turtle','#83bca3','#d8f0df','turtle']
  ];
  function portrait([name, fur, bg, type]) {
    const c=document.createElement('canvas');c.width=c.height=240;const g=c.getContext('2d');g.scale(2,2);
    const ink='#554356', cream='#fff3df', pink='#ef9fa9';
    function ellipse(x,y,rx,ry,color,stroke=false){g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fillStyle=color;g.fill();if(stroke){g.strokeStyle=ink;g.lineWidth=1.5;g.stroke();}}
    function poly(points,color){g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=color;g.fill();}
    function line(points,color=ink,width=1.6){g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.strokeStyle=color;g.lineWidth=width;g.lineCap='round';g.lineJoin='round';g.stroke();}
    const gradient=g.createLinearGradient(0,0,120,120);gradient.addColorStop(0,'#fffdf8');gradient.addColorStop(1,bg);
    g.fillStyle=gradient;g.fillRect(0,0,120,120);
    ellipse(60,105,36,5,'#55435615');
    // Silhouettes and species-specific ears, horns, fins and mane.
    if(['cat','fox','tiger'].includes(type)){poly([[25,51],[19,13],[49,36]],fur);poly([[95,51],[101,13],[71,36]],fur);poly([[26,35],[25,22],[42,38]],pink);poly([[94,35],[95,22],[78,38]],pink);}
    if(type==='rabbit'){ellipse(42,27,12,25,fur);ellipse(78,27,12,25,fur);ellipse(42,24,6,18,pink);ellipse(78,24,6,18,pink);}
    if(type==='dog'){ellipse(27,55,17,30,'#986c52');ellipse(93,55,17,30,'#986c52');}
    if(['panda','monkey','koala','bear','hamster','tiger','cow','lion'].includes(type)){
      const ear=type==='panda'?'#4c4555':type==='koala'?'#8896ae':fur;
      ellipse(29,38,16,16,ear);ellipse(91,38,16,16,ear);if(type!=='panda'){ellipse(29,38,8,8,pink);ellipse(91,38,8,8,pink);}
    }
    if(type==='lion'){for(let a=0;a<Math.PI*2;a+=Math.PI/7)ellipse(60+Math.cos(a)*34,64+Math.sin(a)*34,14,15,'#c6864d');}
    if(type==='cow'){poly([[35,39],[31,9],[49,27]],'#c9a678');poly([[85,39],[89,9],[71,27]],'#c9a678');}
    if(type==='pig'){poly([[26,48],[17,20],[49,32]],fur);poly([[94,48],[103,20],[71,32]],fur);}
    if(type==='unicorn'){poly([[25,48],[21,20],[48,35]],fur);poly([[95,48],[99,20],[72,35]],fur);poly([[49,40],[61,5],[72,40]],'#e6bd72');line([[55,22],[66,28]],'#fff2b8',2);}
    if(type==='owl'){poly([[26,46],[23,18],[53,36]],fur);poly([[94,46],[97,18],[67,36]],fur);}
    if(type==='octopus'){for(let i=0;i<5;i++)ellipse(25+i*17,89,11,15,fur);}
    ellipse(60,66,39,36,fur);
    if(type==='frog'){ellipse(36,36,17,19,fur);ellipse(84,36,17,19,fur);}
    if(type==='unicorn'){ellipse(50,32,16,10,'#c1a4e6');ellipse(69,32,16,10,'#efaecb');}
    if(type==='penguin'){ellipse(60,69,31,30,'#fff5e7');}
    if(type==='panda'){ellipse(43,59,15,17,'#4c4555');ellipse(77,59,15,17,'#4c4555');}
    if(type==='monkey'){ellipse(45,56,19,20,cream);ellipse(75,56,19,20,cream);ellipse(60,78,30,19,cream);}
    if(type==='fox'){poly([[22,62],[57,81],[60,100],[29,87]],cream);poly([[98,62],[63,81],[60,100],[91,87]],cream);}
    if(type==='cow'){ellipse(36,50,18,15,'#625566');ellipse(84,75,12,14,'#625566');}
    if(type==='tiger'){for(const x of [34,52,70,88])poly([[x-5,35],[x+5,35],[x,49]],'#825239');poly([[22,56],[38,59],[24,65]],'#825239');poly([[98,56],[82,59],[96,65]],'#825239');}
    if(type==='owl'){ellipse(43,60,22,24,cream);ellipse(77,60,22,24,cream);}
    if(type==='turtle'){ellipse(60,90,28,13,'#b4d4a8');}
    if(type==='hamster'){ellipse(40,77,18,18,cream);ellipse(80,77,18,18,cream);}
    const ey=type==='frog'?37:59;
    for(const x of [43,77]){ellipse(x,ey,5.1,7,ink);ellipse(x-1.5,ey-2,1.8,2.2,'white');}
    ellipse(32,74,8,4,'#f3a0a2aa');ellipse(88,74,8,4,'#f3a0a2aa');
    if(type==='pig'){ellipse(60,78,18,12,'#e990a4');ellipse(53,78,2.7,4,'#a76b84');ellipse(67,78,2.7,4,'#a76b84');}
    else if(['owl','penguin'].includes(type)){poly([[52,73],[68,73],[60,83]],'#e7a955');}
    else if(['cat','dog','fox','panda','lion','tiger','hamster','rabbit','koala','cow','unicorn','monkey'].includes(type)){
      if(['dog','lion','tiger','cow'].includes(type))ellipse(60,78,20,13,cream);
      ellipse(60,74,type==='koala'?8:5,type==='koala'?10:3.8,ink);line([[60,78],[60,83],[55,86],[51,83]]);line([[60,83],[65,86],[69,83]]);
      if(type==='cat'){for(const y of [74,79]){line([[24,y-2],[36,y]],'#90717c',1);line([[96,y-2],[84,y]],'#90717c',1);}}
    }else{g.beginPath();g.arc(60,75,9,0,Math.PI);g.strokeStyle=ink;g.lineWidth=1.7;g.stroke();}
    ellipse(48,43,12,3,'#ffffff35');
    return {name,src:c.toDataURL('image/png')};
  }
  return animals.map(portrait);
})();
