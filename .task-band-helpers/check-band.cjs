const fs=require('fs'),vm=require('vm'),assert=require('assert');
const dir=process.argv[2],code=fs.readFileSync(dir+'/app.js','utf8'),html=fs.readFileSync(dir+'/index.html','utf8');
const key='witch-apple-ja',png=fs.readFileSync(dir+'/scimagic-frame-witch-apple-ja.png');
const width=png.readUInt32BE(16),height=png.readUInt32BE(20);
const defs=code.match(/const bannerTemplates=(.*);/)[1],templates=vm.runInNewContext('('+defs+')');
const p=templates[key].qr;assert.deepEqual([width,height],[978,1608]);assert(p.x>=150&&p.y>=900&&p.x+p.size<=828&&p.y+p.size<=1553);
assert(html.includes('value="'+key+'"'));assert(html.includes('app.js?v=witch-apple-ja-1'));
const render=code.slice(code.indexOf('async function renderBanner(){'),code.indexOf("$('banner-kind').onchange=renderBanner;"));
async function check(kind){
 const draws=[],ctx={clearRect(){},drawImage(...a){draws.push(a);}},canvas={style:{},getContext:()=>ctx};
 const option={value:key},design={value:key,selectedOptions:[option]};
 const elements={'banner-template':design,'banner-kind':{value:kind},'banner-preview':canvas};
 const model={kind},context={current:{record:{title:'scimagic',creator_key:'QA'}},models:{[kind]:model},builtinOptions:[option],placeholder:{},design,customBanners:new Map(),bannerTemplates:templates,loadBanner:async()=>({naturalWidth:width,naturalHeight:height}),paint:(m,size)=>({model:m,size}),$:id=>elements[id]||(elements[id]={})};
 vm.createContext(context);await vm.runInContext(render+';renderBanner()',context);
 assert.equal(elements['banner-download'].disabled,false);assert.equal(canvas.width,width);assert.equal(canvas.height,height);assert.equal(draws.length,2);assert.equal(draws[1][0].model,model);assert.equal(draws[1][0].size,640);assert.equal(draws[1][1],169);assert.equal(draws[1][2],905);
}
Promise.all(['normal','deep'].map(check)).then(()=>console.log('PASS: both QR variants, placement inside white frame, original dimensions, option and cache version')).catch(e=>{console.error(e);process.exit(1)});
