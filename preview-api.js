const data = fetch('/lombardych28-vitrina/assortment.json').then(response => {
  if (!response.ok) throw new Error('Не удалось загрузить каталог.');
  return response.json();
});
const normalize = value => String(value).toLocaleLowerCase('ru').replace(/ё/g,'е').replace(/айфон[а-я]*/g,'iphone');
const words = value => normalize(value).match(/[\p{L}\p{N}]+/gu) || [];
const stem = value => value.replace(/[аяыиеоуйь]+$/u,'');

function editDistance(left,right) {
  let line = Array.from({ length:right.length+1 },(_,i) => i);
  for (let row=1; row<=left.length; row++) {
    const next = [row];
    for (let col=1; col<=right.length; col++) {
      next[col] = Math.min(line[col]+1,next[col-1]+1,line[col-1]+Number(left[row-1]!==right[col-1]));
    }
    line = next;
  }
  return line.at(-1);
}
function match(item,query) {
  const searchable = words([item.title,item.brand,item.model,item.category,item.description].join(' '));
  if (item.brand === 'Apple' && item.model.toLowerCase().includes('iphone')) searchable.push('телефон','смартфон');
  return query.every(term => searchable.some(word => word.includes(term) || stem(word)===stem(term) || (term.length>=5 && editDistance(stem(word),stem(term))<= (term.length>=8 ? 2 : 1))));
}
function catalog(items,params) {
  const q = words(params.get('q') || '');
  let matches = q.length ? items.filter(item => match(item,q)) : items;
  const counts = new Map();
  for (const item of matches) counts.set(item.category,(counts.get(item.category)||0)+1);
  const categories = [...counts].sort(([a],[b])=>a.localeCompare(b,'ru')).map(([name,count])=>({name,count}));
  const brands = [...new Set(matches.map(item=>item.brand))].sort((a,b)=>a.localeCompare(b,'ru')).map(name=>({name}));
  for (const field of ['category','brand','status','condition']) {
    const value = params.get(field);
    if (value) matches = matches.filter(item => item[field] === value || (field==='condition' && value==='used' && item.condition==='like_new'));
  }
  if (params.has('min')) matches = matches.filter(item=>item.sale_price>=Number(params.get('min')));
  if (params.has('max')) matches = matches.filter(item=>item.sale_price<=Number(params.get('max')));
  const sort = params.get('sort');
  if (sort === 'cheap' || sort === 'expensive') matches = [...matches].sort((a,b)=>(a.sale_price-b.sale_price)*(sort==='cheap'?1:-1));
  const size = Math.max(1,Math.min(60,Number(params.get('size'))||24));
  const page = Math.max(1,Number(params.get('page'))||1);
  return { items:matches.slice((page-1)*size,page*size),count:matches.length,categories,brands,size };
}

export async function requestPreview(path,body,method,signal) {
  const { config,items } = await data;
  signal?.throwIfAborted();
  const url = new URL(path,location.origin);
  if (method==='GET' && url.pathname==='/config') return config;
  if (method==='GET' && url.pathname==='/session') return { profile:null };
  if (method==='GET' && url.pathname==='/catalog') return catalog(items,url.searchParams);
  if (method==='GET' && url.pathname.startsWith('/item/')) {
    const item = items.find(x=>x.id === url.pathname.slice('/item/'.length));
    if (!item) return { unavailable:true };
    const similar = items.filter(x=>x.id!==item.id && x.category===item.category).slice(0,4);
    return { item,similar };
  }
  if (method==='POST' && url.pathname==='/collection/status') {
    const ids = new Set(body?.ids ?? []);
    return { items:items.filter(x=>ids.has(x.id)).map(({id,status,sale_price})=>({id,status,sale_price,keep:true})) };
  }
  throw Object.assign(new Error('Действие недоступно в этой версии витрины.'),{status:403});
}
