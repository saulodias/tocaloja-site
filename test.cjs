const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const read = name => fs.readFileSync(name, 'utf8')
const markup=read('index.html')
const nodes = {}
function element(){
  return {append(){}, setAttribute(){}, focus(){}, getBoundingClientRect:()=>({top:0,bottom:200}),querySelectorAll:()=>[],querySelector:element}
}
const document = {
  addEventListener(){},createElement:element,querySelectorAll:()=>[],
  querySelector(s){
    assert(markup.includes('id="'+s.slice(1)+'"'),s)
    return nodes[s] ??= element()
  }
}
const ctx = vm.createContext({document,window:{addEventListener(){}},innerHeight:800})
const evaluate = code => vm.runInContext(code,ctx)
evaluate(read('icons.js')+'\n'+read('app.js'))
const sim = nodes['#sim']
function click(action,key=''){
  const button={dataset:{action,key:String(key)}}
  const html=sim.innerHTML
  const attr='data-action="'+action+'"'+(key!==''?' data-key="'+key+'"':'')
  assert(html.includes(attr),attr)
  assert(!html.split(attr)[1].split('>')[0].includes('disabled'))
  sim.onclick({target:{closest:()=>button}})
  assert(!sim.innerHTML.includes('undefined'))
}
function contains(text){assert(sim.innerHTML.includes(text),text)}
for(let method=0; method<3; method++){
  nodes['#restart'].onclick()
  contains('39,00')
  click('inc',2)
  contains('51,00')
  click('next')
  contains('data-action="next" disabled')
  click('ready','Bar')
  click('ready','Cozinha')
  click('next')
  click('inc','people')
  contains('25,50')
  click('inc','people')
  click('inc','people')
  click('inc','people')
  click('inc','people')
  click('inc','people')
  contains('7,29')
  contains('7,28')
  click('method',method)
  click('next')
  contains('363,00')
  contains(['183,00','129,00','153,00'][method])
}
nodes['#restart'].onclick()
for(let i=0;i<2;i++){ click('dec',0);click('dec',1) }
contains('data-action="next" disabled')
click('inc',1)
click('next')
assert(!sim.innerHTML.includes('Cozinha'))
click('ready','Bar')
click('next')
contains('11,00')
const check = html=>{
  assert(!html.includes('undefined'))
  for(const [,url] of html.matchAll(/(?:href|src)="([^"]+)"/g)){
    if(url.startsWith('#')) assert(markup.includes('id="'+url.slice(1)+'"'))
    else if(!url.startsWith('https:'))assert(fs.existsSync(url),url)
  }
}
check(markup)
check(read('creditos.html'))
for(const [,name] of markup.matchAll(/data-icon="(\w+)"/g))assert(evaluate('icons.'+name))
for(let i=0;i<6;i++){evaluate('selectFeature('+i+')');check(nodes['#detail'].innerHTML)}
for(const stylesheet of ['style.css','mobile.css']){
  const css = read(stylesheet)
  assert.equal(css.split('{').length,css.split('}').length)
}
console.log('OK: orders, stations, split amounts, 3 payment methods, totals, reset, 6 features, internal links and files')

