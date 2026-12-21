(() => {
  // Compact, dated offline copy of the public graph. Never suppress a live check.
  const baseline = {"date": "2025-12-21", "count": "00000000000000000000000000000000000000000000000000010000000000000000000000001100000000000005162000220000000000000000000000000000000000000000000000000000000304000000000000100016100111000101010100000300010100000000000100000000000070000000000000000000000000000100000000000000100000015000000001000000100000024011001000010000000000000005000100000001000000000000014000001", "level": "00000000000000000000000000000000000000000000000000010000000000000000000000001100000000000003142000220000000000000000000000000000000000000000000000000000000203000000000000100014100111000101010100000200010100000000000100000000000040000000000000000000000000000100000000000000100000013000000001000000100000023011001000010000000000000003000100000001000000000000013000001"};
  const day = 86400000;
  const offlineRows = [...baseline.count].map((n,i)=>[
    new Date(Date.parse(baseline.date)+i*day).toISOString().slice(0,10), Number(n), Number(baseline.level[i])
  ]);
  const fmt = (date,options) => new Date(date).toLocaleDateString('en-GB',{timeZone:'UTC', ...options});
  const full = date => fmt(date,{day:'numeric',month:'short',year:'numeric'});
  const calendar = document.getElementById('calendar');
  const tip = document.getElementById('tooltip');
  const figure = calendar.parentElement;
  const mobile = matchMedia('(max-width:35rem)');
  const countBox = document.getElementById('contributions');
  let days=[],active;
  function clear(){
    tip.hidden = true;
    if(active) active.classList.remove('selected');
    active = null;
  }
  function show(el){
    if(!el || !el.dataset.label) return;
    clear();active=el;
    el.classList.add('selected');
    const parent = figure.getBoundingClientRect();
    const bounds = el.getBoundingClientRect();
    tip.textContent=el.dataset.label;
    tip.hidden=false;
    const half=tip.offsetWidth/2;
    tip.style.left = Math.min(parent.width-half,Math.max(half,bounds.x-parent.x+bounds.width/2))+'px';
    tip.style.top = (bounds.y-parent.y-8)+'px';
  }
  function layoutLabels(){
    const weeks=[...calendar.children];
    weeks.forEach(w => {w.firstElementChild.textContent=''});
    const rows = mobile.matches ? [weeks.slice(0,27),weeks.slice(27)] : [weeks];
    for(const row of rows) {
      let last=-3;
      row.forEach((w,i)=>{
        if(w.dataset.first==='yes' && i-last>=3 && i<row.length-1){
          w.firstElementChild.textContent=w.dataset.month.slice(0,3);
          last=i;
        }
      });
    }
  }
  const refresh = document.getElementById('refresh-activity');
  const status = document.getElementById('activity-status');
  const key='sidharth.github.v2';
  let displayed;
  function draw(rows) {
    const focused = calendar.contains(document.activeElement) ? document.activeElement.dataset.date : null;
    const hovered = active?.dataset.date;
    clear();
    const frag = document.createDocumentFragment();
    let week, total=0, focusTarget, hoverTarget;
    days=[];
    const blank=()=>{
      const cell=document.createElement('i');
      cell.className='empty';cell.setAttribute('aria-hidden','true');week.appendChild(cell);
    };
    for(const [dateString,n,level] of rows){
      const date=new Date(dateString), dow=date.getUTCDay();
      if(!week || dow===0) {
        week = document.createElement('div');
        week.className = 'week'+(frag.childElementCount===27?' second':'');
        const label=document.createElement('span');
        label.setAttribute('aria-hidden','true');
        week.appendChild(label);
        const lastInWeek = new Date(Math.min(Date.parse(rows.at(-1)[0]),date.getTime()+(6-dow)*day));
        week.dataset.month=fmt(lastInWeek,{month:'short'});
        week.dataset.first=date.getUTCMonth()!==lastInWeek.getUTCMonth() || date.getUTCDate()===1 ? 'yes':'no';
        frag.appendChild(week);
        for(let k=0;k<dow;k++)blank();
      }
      total+=n;
      const cell=document.createElement('i');
      cell.dataset.date=dateString;
      cell.dataset.level=level;
      cell.dataset.label = n+' contribution'+(n===1?'':'s')+' on '+full(date);
      cell.setAttribute('role','img');
      cell.setAttribute('aria-label',cell.dataset.label);
      cell.tabIndex=-1;
      if(focused===dateString)focusTarget=cell;
      if(hovered===dateString)hoverTarget=cell;
      days.push(cell);
      week.appendChild(cell);
    }
    while(week.children.length<8)blank();
    const last=focusTarget||days.at(-1);
    last.tabIndex=0;
    calendar.replaceChildren(frag);
    calendar.style.setProperty('--weeks',calendar.childElementCount);
    layoutLabels();
    countBox.querySelector('strong').textContent=total.toLocaleString('en-IN')+' contribution'+(total===1?'':'s');
    countBox.title=full(rows[0][0])+' – '+full(rows.at(-1)[0]);
    if(focused)last.focus({preventScroll:true});
    else if(hoverTarget)show(hoverTarget);
    displayed=rows;
  }
  calendar.addEventListener('pointerover', event=>show(event.target));
  calendar.addEventListener('click',event=>show(event.target));
  calendar.addEventListener('pointerleave',event=>{if(event.pointerType==='mouse')clear()});
  calendar.addEventListener('focusin', event=>show(event.target));
  calendar.addEventListener('focusout',clear);
  document.addEventListener('pointerdown', event=>{if(!calendar.contains(event.target))clear()});
  calendar.addEventListener('keydown',event=>{
    if(event.key==='Escape'){clear();return}
    const step={ArrowUp:-1,ArrowDown:1,ArrowLeft:-7,ArrowRight:7,Home:-days.length,End:days.length}[event.key];
    if(!step)return;
    event.preventDefault();
    const idx=Math.max(0,Math.min(days.length-1,days.indexOf(event.target)+step));
    calendar.querySelector('[tabindex="0"]').tabIndex=-1;
    days[idx].tabIndex=0;
    days[idx].focus({preventScroll:true});
  });
  mobile.addEventListener('change',()=>{clear();layoutLabels()});
  function valid(data){
    const {rows,checkedAt}=data||{};
    if(!Array.isArray(rows)||rows.length<365||rows.length>371||!Number.isFinite(checkedAt))return false;
    return rows.every((row,i)=>Array.isArray(row) && row.length===3 &&
      typeof row[0]==='string' && /^\d{4}-\d\d-\d\d$/.test(row[0]) && Number.isFinite(Date.parse(row[0])) &&
      (!i || Date.parse(row[0])-Date.parse(rows[i-1][0])===day) &&
      Number.isSafeInteger(row[1]) && row[1]>=0 && Number.isInteger(row[2]) && row[2]>=0 && row[2]<=4 &&
      (row[2]===0)===(row[1]===0));
  }
  function savedStatus(){
    status.textContent='Saved through '+full(displayed.at(-1)[0]);
    status.title='Could not refresh from GitHub. Showing the last saved calendar.';
  }
  let stored;
  try{stored=JSON.parse(localStorage.getItem(key))}catch{}
  draw(valid(stored) && stored.rows.at(-1)[0]>=offlineRows.at(-1)[0] ? stored.rows : offlineRows);

  let busy=false, lastAttempt=0;
  const interval=60000;
  async function update(manual=false){
    if(busy || (!manual && document.hidden))return;
    busy=true;
    lastAttempt=Date.now();
    refresh.setAttribute('aria-disabled','true');
    refresh.setAttribute('aria-busy','true');
    if(manual || !status.title) status.textContent='Checking GitHub…';
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),15000);
    try {
      const response=await fetch('/api/github-activity'+(manual?'?refresh=1':''),{
        cache:'no-store',headers:{Accept:'application/json'},signal:controller.signal
      });
      if(!response.ok)throw new Error('Refresh unavailable');
      const data=await response.json();
      if(!valid(data) || data.rows.at(-1)[0]<displayed.at(-1)[0])throw new Error('Invalid calendar');
      // Compare the whole range. A second push on the same date can change the count.
      if(JSON.stringify(data.rows)!==JSON.stringify(displayed))draw(data.rows);
      try{localStorage.setItem(key,JSON.stringify(data))}catch{}
      const checked=new Date(data.checkedAt);
      status.textContent='Checked '+checked.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'});
      status.title='GitHub checked '+checked.toLocaleString()+' · '+countBox.title;
    }catch{savedStatus()}
    finally{
      clearTimeout(timer);busy=false;
      refresh.removeAttribute('aria-disabled');
      refresh.removeAttribute('aria-busy');
    }
  }
  refresh.addEventListener('click',()=>update(true));
  const resume=()=>{if(!document.hidden && Date.now()-lastAttempt>=15000)update()};
  document.addEventListener('visibilitychange',resume);
  window.addEventListener('focus',resume);
  window.addEventListener('pageshow',event=>{if(event.persisted)update()});
  window.addEventListener('online',()=>update());
  setInterval(()=>update(),interval);
  update();
})();
