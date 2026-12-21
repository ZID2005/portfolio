// This route reads only the public calendar for this portfolio. It never forwards
// a visitor's headers, credentials or query string to GitHub.
const githubURL = 'https://github.com/users/ZID2005/contributions';
const day = 86_400_000;
const jsonHeaders = {'Cache-Control':'no-store'};
let recent;

export function parseCalendar(html) {
  const counts = new Map();
  for(const [,attrs,text] of html.matchAll(/<tool-tip\b([^>]*)>([\s\S]*?)<\/tool-tip>/gi)){
    const id = attrs.match(/\bfor="([^"]+)"/)?.[1];
    const match = text.trim().match(/^(No|[\d,]+) contributions? on\b/i);
    if (id && match) counts.set(id, /^no$/i.test(match[1]) ? 0 : Number(match[1].replaceAll(',','')));
  }
  const rows = [];
  for(const [cell] of html.matchAll(/<td\b[^>]*\bdata-date="[^"]+"[^>]*>/gi)){
    const date = cell.match(/\bdata-date="([\d-]+)"/)?.[1];
    const id = cell.match(/\sid="([^"]+)"/)?.[1];
    const level = Number(cell.match(/\bdata-level="([0-4])"/)?.[1]);
    const n = counts.get(id);
    if (!/^\d{4}-\d\d-\d\d$/.test(date) || !Number.isSafeInteger(n) ||
        !Number.isInteger(level) || (level===0)!==(n===0)) throw new Error('Unrecognised day');
    rows.push([date,n,level]);
  }
  rows.sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0);
  if(rows.length<365 || rows.length>371)throw new Error('Incomplete calendar');
  let previous, total = 0;
  for(const [date,count] of rows){
    const timestamp = Date.parse(date);
    if (!Number.isFinite(timestamp) || (previous!==undefined && timestamp-previous!==day)) throw new Error('Missing or duplicate day');
    previous=timestamp;
    total+=count;
  }
  const header=html.match(/([\d,]+)\s+contributions?\s+in the last year/i);
  if(header && Number(header[1].replaceAll(',',''))!==total)throw new Error('Inconsistent total');
  return rows;
}

export async function getActivity(manual) {
  // A brief per-instance cache absorbs simultaneous page opens. Refresh skips it.
  if(!manual && recent && Date.now()-recent.checkedAt<15000) return Response.json(recent,{headers:jsonHeaders});
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),10000);
  try {
    const response=await fetch(githubURL,{
      headers:{'Accept':'text/html','Accept-Language':'en','User-Agent':'ZID2005-Portfolio/1.0','Cache-Control':'no-cache'},
      signal:controller.signal, redirect:'manual'
    });
    if(!response.ok)throw new Error('HTTP '+response.status);
    const rows=parseCalendar(await response.text());
    if(Math.abs(Date.now()-Date.parse(rows.at(-1)[0]))>2*day)throw new Error('Outdated calendar');
    recent={rows,checkedAt:Date.now()};
    return Response.json(recent,{headers:jsonHeaders});
  }catch(error){
    console.warn('Public GitHub calendar unavailable:',error.message);
    return Response.json({error:'GitHub activity unavailable'},{status:503,headers:jsonHeaders});
  }finally{clearTimeout(timer)}
}
