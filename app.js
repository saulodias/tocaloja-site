const $ = selector => document.querySelector(selector)
const icon = name => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`
document.querySelectorAll('[data-icon]').forEach(el => el.innerHTML = icon(el.dataset.icon))
const nav = $('#nav')
const menu = $('#menu')
function toggleMenu(open) {
  menu.setAttribute('aria-expanded', open)
  menu.innerHTML = icon(open ? 'X' : 'Menu')
  nav.classList.toggle('open',open)
}
menu.onclick = () => toggleMenu(!nav.classList.contains('open'))
document.addEventListener('click', e => {
  if (!menu.contains(e.target) && nav.classList.contains('open')) toggleMenu(false)
})
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) {
    toggleMenu(false)
    menu.focus()
  }
})
function updateNav(){
  nav.querySelectorAll('a').forEach(link => {
    if(link.hash === (location.hash || '#inicio')) link.setAttribute('aria-current','location')
    else link.removeAttribute('aria-current')
  })
}
window.addEventListener('hashchange',updateNav)
updateNav()

const money = value => (value / 100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})
const dishes = [
  {name:'Pastel de nata',price:850,img:'pastel-de-nata',station:'Cozinha'},
  {name:'Limonada',price:1100,img:'limonada-da-casa',station:'Bar'},
  {name:'Pudim da casa',price:1200,img:'pudim-da-casa',station:'Cozinha'}
]
const methods = ['Pix','Dinheiro','Crédito']
const steps = ['Montar o pedido','Acompanhar o preparo','Fechar a conta','Conferir o caixa']
const sim = $('#sim')
const fresh = () => ({step:0,counts:[2,2,0],ready:[],people:1,method:0})
let state = fresh()
const total = () => dishes.reduce((sum,d,i) => sum + d.price * state.counts[i],0)
function counter(name,key,n,min,max) {
  return `<div class="qty"><button data-action="dec" data-key="${key}" aria-label="Diminuir ${name}" ${n<=min?'disabled':''}>${icon('Minus')}</button><span>${n}</span><button data-action="inc" data-key="${key}" aria-label="Aumentar ${name}" ${n>=max?'disabled':''}>${icon('Plus')}</button></div>`
}
const action = (label,disabled=false) => `<button class="btn primary" data-action="next" ${disabled?'disabled':''}>${label}</button>`
const line = (name,value) => `<div class="line"><span>${name}</span><b>${value}</b></div>`
const header = (name,label='Mesa 05') => `<header>${name}<small>${label}</small></header>`
function order(){
  return header('Novo pedido') + dishes.map((d,i) =>
    `<div class="row"><img alt="" src="${d.img}.jpg" loading="lazy"><div><b>${d.name}</b><small>${money(d.price)}</small></div>${counter(d.name,i,state.counts[i],0,20)}</div>`
  ).join('') + line('Total',money(total())) + action('Enviar para preparo',!total())
}
function prep(){
  const stations = ['Cozinha','Bar'].filter(s=>dishes.some((d,i)=>state.counts[i] && d.station===s))
  const done = state.ready.length === stations.length
  return header('Preparo') + stations.map(s=>{
    const items = dishes.map((d,i)=> d.station===s && state.counts[i] ? state.counts[i]+' × '+d.name : '').filter(Boolean)
    const ready = state.ready.includes(s)
    return `<div class="row"><i>${icon(s==='Bar'?'Coffee':'ChefHat')}</i><div><b>${s}</b><small>${items.join('<br>')}</small></div><button class="tag" data-action="ready" data-key="${s}" aria-pressed="${ready}" aria-label="${s}, ${ready?'desfazer preparo':'marcar como pronto'}">${ready?'✓ Pronto':'Marcar pronto'}</button></div>`
  }).join('')+line('Pedido',done?'Pronto':'Em preparo')+`<p class="hint">${done?'Tudo pronto para servir.':'Marque o que já ficou pronto.'}</p>`+action('Ir para a conta',!done)
}
function checkout(){
  const per = Math.floor(total()/state.people)
  const rest = total()%state.people
  const shares = rest ? rest+' × '+money(per+1)+' e '+(state.people-rest)+' × '+money(per) : money(per)+' por pessoa'
  return header('Conta') + line('Total',money(total()))+
    `<div class="row"><div><b>Dividir por pessoa</b><small>${shares}</small></div>${counter('pessoas','people',state.people,1,8)}</div>
    <div class="opts">${methods.map((s,i)=>`<button data-action="method" data-key="${i}" aria-pressed="${i===state.method}">${icon(['QrCode','Banknote','CreditCard'][i])}${s}</button>`).join('')}</div>
    <p class="hint">Simule o registro do total em ${methods[state.method].toLowerCase() === 'pix'?'Pix':methods[state.method].toLowerCase()}. Nenhuma cobrança será feita.</p>`+action('Registrar e fechar conta')
}
function cash(){
  const amounts = [13200,7800,10200]
  amounts[state.method]+=total()
  return header('Caixa','Hoje')+`<div class="success"><i>${icon('CircleCheck')}</i>Mesa 05 fechada · + ${money(total())}</div>`+
    methods.map((m,i)=>`<div class="row"><span>${m}</span><b>${money(amounts[i])}</b></div>`).join('')+
    line('Total do dia',money(amounts.reduce((a,b)=>a+b)))+
    '<p class="hint">Inclui R$ 312,00 em vendas anteriores do café.</p><a class="btn primary" href="#recursos">Explorar recursos</a>'
}
function render(){
  $('#steps').innerHTML = steps.map((label,i)=>`<li ${i===state.step?'aria-current="step"':i<state.step?'class="done"':''}>${label}</li>`).join('')
  sim.innerHTML = [order,prep,checkout,cash][state.step]()
  sim.tabIndex = -1
}
function changeStep(){
  render()
  sim.focus({preventScroll:true})
  if(sim.getBoundingClientRect().top < 0 || sim.getBoundingClientRect().bottom > innerHeight) sim.scrollIntoView({block:'center'})
  $('#feedback').textContent = steps[state.step]
}
sim.onclick = e => {
  const target = e.target.closest('button')
  if(!target || target.disabled) return
  const {action,key} = target.dataset
  if(action==='next'){
    state.step++
    changeStep()
    return
  }
  if(action==='method') state.method = Number(key)
  if(action==='ready'){
    if(state.ready.includes(key)) state.ready = state.ready.filter(s=>s!==key)
    else state.ready.push(key)
  }
  if(action==='inc'||action==='dec'){
    const delta = action==='inc'?1:-1
    if(key==='people') state.people+=delta
    else state.counts[key]+=delta
  }
  render()
  const updated = sim.querySelector(`[data-action="${action}"][data-key="${key}"]`)
  const focus = updated.disabled ? sim.querySelector(`[data-key="${key}"]:enabled`) : updated
  focus?.focus({preventScroll:true})
  $('#feedback').textContent = sim.innerText
}
$('#restart').onclick = () => {state = fresh(); changeStep()}
render()

const features = [
  ['Table2','Mesas e pedidos','Quem pediu o quê?', 'Abra a mesa, registre os itens e confira o consumo antes de fechar a conta. Se o grupo quiser dividir, calcule a parte de cada pessoa ou separe por item.', 'Salão',[
    ['Mesa 01','Em preparo','R$ 48,00'],['Mesa 02','Pronto','R$ 76,50'],['Mesa 03','Em atendimento','R$ 32,00']]],
  ['ChefHat','Cozinha e bar','Cada pedido no lugar certo.', 'Separe bebidas e pratos por área de preparo. Veja o que está na fila e marque os itens prontos. No modo tablet, deixe só as informações que a equipe precisa para servir.', 'Fila de preparo',[
    ['2 × Arroz de polvo','Mesa 01 · Cozinha','Em preparo'],['1 × Limonada','Mesa 02 · Bar','Pronto'],['2 × Pudim','Mesa 04 · Cozinha','Na fila']]],
  ['Boxes','Estoque','Ainda tem café para amanhã?', 'Consulte o saldo, registre entradas e saídas e localize produtos pelo código de barras. Na hora de comprar, confira as quantidades direto do celular.', 'Estoque atual',[
    ['Café em grãos','Pacote de 1 kg','3 un.'],['Leite integral','Caixa de 1 L','12 un.'],['Água mineral','Garrafa de 500 ml','24 un.']]],
  ['Wallet','Caixa','Saiba quanto entrou.', 'Registre o que recebeu em dinheiro, Pix ou cartão. No fim do turno, compare o dinheiro da gaveta com o valor esperado e exporte as vendas para uma planilha.', 'Fechamento do caixa',[
    ['Dinheiro','Vendas do turno','R$ 180,00'],['Troco inicial','Abertura','R$ 50,00'],['Esperado na gaveta','Para conferir','R$ 230,00']]],
  ['Bike','Delivery','O endereço já está salvo.', 'Cadastre o cliente com telefone e endereço de entrega. Na próxima compra, consulte o cadastro e acompanhe o pedido do preparo até a entrega.', 'Pedidos de entrega',[
    ['Pedido 18','Ana · Vila Isabel','Em preparo'],['Pedido 17','Paulo · Tijuca','Saiu para entrega'],['Pedido 16','Bia · Maracanã','Entregue']]],
  ['BookOpenText','Cardápio','Deixe o prato do dia à vista.', 'Escolha os pratos, ajuste os preços e inclua fotos e descrições. Monte a arte do cardápio com a identidade da loja para compartilhar com os clientes.', 'Café do Bairro',[
    ['Arroz de polvo','Prato do dia','R$ 42,00','arroz-de-polvo'],['Pudim da casa','Sobremesa','R$ 12,00','pudim-da-casa'],['Limonada','Bebida','R$ 11,00','limonada-da-casa']]]
]
function selectFeature(index){
  const [,name,title,text,sample,rows] = features[index]
  document.querySelectorAll('#topics button').forEach((b,i)=>b.setAttribute('aria-pressed',index===i))
  $('#detail').innerHTML = `<div><h3>${title}</h3><p>${text}</p></div>
  <div class="sample" aria-label="Exemplo de ${name}"><h4>${sample}</h4>${rows.map(([item,sub,value,img])=>
    `<div class="row">${img?`<img src="${img}.jpg" alt="">`:''}<div><b>${item}</b><small>${sub}</small></div><b>${value}</b></div>`).join('')}</div>`
}
features.forEach(([glyph,label],i)=>{
  const button = document.createElement('button')
  button.innerHTML = `<i>${icon(glyph)}</i>${label}`
  button.onclick = ()=>selectFeature(i)
  button.setAttribute('aria-controls','detail')
  $('#topics').append(button)
  const link = document.createElement('a')
  link.href = '#recursos'
  link.innerHTML = button.innerHTML
  link.onclick = button.onclick
  if(i) $('#shortcuts').append(document.createElement('b'))
  $('#shortcuts').append(link)
})
selectFeature(0)
