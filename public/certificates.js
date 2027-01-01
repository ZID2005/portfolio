(() => {
  const collection = document.querySelector('.collection');
  const cards = [...document.querySelectorAll('.record')];
  const picker = document.querySelector('.picker');
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const svgNS = 'http://www.w3.org/2000/svg';

  // Each field of lines is drawn once. Only whole cards move during a selection.
  function lineArt(kind) {
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', '0 0 320 340');
    svg.setAttribute('preserveAspectRatio','xMidYMid slice');
    svg.setAttribute('aria-hidden','true');
    svg.classList.add('record-art');
    for(let i=0;i<44;i++) {
      const path = document.createElementNS(svgNS,'path');
      const t=i/43;
      let d;
      if(kind==='google'){
        d='M245 5 C395 -20 485 175 343 294 C197 418 28 247 80 142 C133 39 215 152 245 5Z';
        path.setAttribute('transform','rotate('+(i*3.8)+' 241 178) scale('+(1-.009*i)+') translate('+(i*1.7)+' '+(i*1.3)+')');
      }else if(kind==='forage'){
        d='M-10 '+(232+i*4)+' C93 '+(222-i*6)+' 162 '+(-95+i*10)+' 343 '+(141-i*3.7);
      }else if(kind==='iirs'){
        d='M202 -7C264 57 421 53 383 147S279 164 261 267S132 334 91 277S139 208 76 151S125 -88 202 -7Z';
        path.setAttribute('transform','translate(218 153) rotate('+(i*1.15)+') scale('+(1.43-t*1.3)+') translate(-218 -153)');
        path.setAttribute('vector-effect','non-scaling-stroke');
      }else if(kind==='aws'){
        d='M92 208 C92 168 126 142 162 150 C174 108 236 96 264 132 C306 120 344 154 330 190 C354 216 330 250 288 246 H138 C100 246 80 226 92 208Z';
        path.setAttribute('transform','translate(226 188) rotate('+(i*1.7)+') scale('+(1.22-t*.74)+') translate(-226 -188)');
        path.setAttribute('vector-effect','non-scaling-stroke');
      }else if(kind==='anthropic'){
        d='M168 22 L196 128 L302 156 L196 184 L168 290 L140 184 L34 156 L140 128Z';
        path.setAttribute('transform','translate(176 164) rotate('+(i*2.6)+') scale('+(1.2-t*.74)+') translate(-176 -164)');
        path.setAttribute('vector-effect','non-scaling-stroke');
      }else{
        d='M62 99 Q65 77 94 77 H348 Q375 77 375 99 V240 Q375 265 348 265 H94 Q62 265 62 240Z';
        path.setAttribute('transform','translate(222 171) rotate('+(i*2.4)+') scale('+(1.15-t*.76)+') translate(-222 -171)');
        path.setAttribute('vector-effect','non-scaling-stroke');
      }
      path.setAttribute('d',d);
      svg.append(path);
    }
    return svg;
  }
  const buttons=cards.map((card,i)=>{
    const artwork=lineArt(card.id);
    card.prepend(artwork);
    const button=document.createElement('button');
    button.type='button';
    button.className=card.classList[1];
    button.style.setProperty('--position',i);
    button.setAttribute('aria-controls','deck');
    const swatch=document.createElement('span');
    swatch.className='swatch';
    const mini=artwork.cloneNode(true);
    mini.classList.remove('record-art');
    swatch.append(mini);
    const label=document.createElement('span');
    label.className='choice-text';
    const title=document.createElement('strong');
    title.textContent=card.querySelector('h2').textContent;
    const issuer=document.createElement('small');
    issuer.textContent=card.querySelector('.issuer').textContent;
    label.append(title,issuer);
    const dot=document.createElement('span');
    dot.className='choice-dot';
    button.append(swatch,label,dot);
    button.addEventListener('click',()=>select(i,true));
    button.addEventListener('keydown',event=>{
      const step={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[event.key];
      if(!step)return;
      event.preventDefault();
      const next=(i+step+cards.length)%cards.length;
      buttons[next].focus({preventScroll:true});
      select(next,true);
    });
    picker.append(button);
    return button;
  });

  let current=-1;
  function select(index,byUser=false){
    const last=current;
    current=index;
    cards.forEach((card,i)=>{
      card.inert=i!==index;
      card.setAttribute('aria-hidden',String(i!==index));
      buttons[i].setAttribute('aria-pressed',String(i===index));
    });
    const card=cards[index];
    if(byUser){
      history.replaceState(null,'','#'+card.id);
      const bar=document.querySelector('header').offsetHeight;
      if(card.getBoundingClientRect().top<bar-2){
        collection.scrollIntoView({block:'start',behavior:motion.matches?'smooth':'instant'});
      }
    }
    if(last<0 || last===index || !motion.matches || !card.animate)return;
    for(const item of cards) item.getAnimations().forEach(a=>a.cancel());
    const side=index>last ? 1 : -1;
    cards[last].animate([
      {visibility:'visible',transform:'translate(0) rotate(0)',opacity:1,zIndex:2},
      {visibility:'visible',transform:'translate('+(-side*3)+'%,-7%) rotate('+(-side*2.5)+'deg) scale(.97)',opacity:0,zIndex:2}
    ],{duration:285,easing:'cubic-bezier(.32,0,.4,1)'});
    card.animate([
      {transform:'translateY(12px) rotateX(-7deg) scale(.96)',opacity:.1},
      {transform:'translateY(-2px) rotateX(0deg) scale(1)',opacity:1,offset:.79},
      {transform:'none',opacity:1}
    ],{duration:510,easing:'cubic-bezier(.16,.78,.28,1)'});
  }
  collection.classList.add('ready');
  function readLocation(){
    const index=cards.findIndex(c=>'#'+c.id===location.hash);
    select(Math.max(0,index));
  }
  readLocation();
  addEventListener('hashchange',readLocation);
})();
