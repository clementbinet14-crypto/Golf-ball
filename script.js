// Smooth scrolling
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', e => {
            e.preventDefault();
    const t = document.querySelector(anchor.getAttribute('href'));
    if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
    });

// Header shadow + to-top visibility
const toTop = document.querySelector('.to-top');
window.addEventListener('scroll', () => {
  const header = document.querySelector('.site-header');
  const y = window.scrollY;
  header.style.boxShadow = y > 24 ? '0 8px 26px rgba(0,0,0,.35)' : 'none';
  if (toTop) toTop.classList.toggle('show', y > 300);
});
if (toTop) toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

// Mobile menu toggle
const toggle = document.querySelector('.menu-toggle');
const menu = document.querySelector('.menu');
if (toggle && menu) {
  toggle.addEventListener('click', () => menu.classList.toggle('active'));
  menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => menu.classList.remove('active')));
}

// Reveal cards on scroll
const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.style.opacity = '1';
      e.target.style.transform = 'translateY(0)';
      revealObserver.unobserve(e.target);
    }
  });
}, { rootMargin: '0px 0px -10% 0px', threshold: .15 });

document.querySelectorAll('.card').forEach(el => {
  el.style.opacity = '0';
  el.style.transform = 'translateY(14px)';
  el.style.transition = 'opacity .6s ease, transform .6s ease';
  revealObserver.observe(el);
});

// Testimonials slider
(function testimonials(){
  const items = Array.from(document.querySelectorAll('.t-item'));
  const dots = Array.from(document.querySelectorAll('.dot'));
  if (!items.length || !dots.length) return;
  let idx = 0;
  function show(i){
    items.forEach((el,k)=> el.classList.toggle('active', k===i));
    dots.forEach((d,k)=> d.classList.toggle('active', k===i));
    idx = i;
  }
  dots.forEach((d,i)=> d.addEventListener('click', ()=> show(i)));
  setInterval(()=> show((idx+1)%items.length), 5000);
  show(0);
})();

// -- PANIER --
const cartBtn = document.querySelector('.cart-btn');
const cartPanel = document.querySelector('.cart-panel');
const cartCount = document.querySelector('.cart-count');
const cartItems = document.querySelector('.cart-items');
const cartTotalValue = document.querySelector('.cart-total-value');
const cartClose = document.querySelector('.cart-close');
const cartClear = document.querySelector('.cart-clear');

function getCart(){
 let c = [];
 try{ c = JSON.parse(localStorage.getItem('cart')||'[]');}catch{c=[];}
 return c;
}
function setCart(c){ localStorage.setItem('cart',JSON.stringify(c)); renderCart();}

function calcCart(){
 let c = getCart(),q=0,tot=0;
 c.forEach(i=>{q+=i.qty;tot+=i.qty*i.prix;});
 return {qty:q,tot:tot};
}
function renderCart(){
 let c = getCart();
 cartItems.innerHTML = (c.length===0)?'<li style="color:#999;text-align:center;">Panier vide.</li>':'';
 c.forEach((item,idx)=>{
   const li = document.createElement('li');
   li.className = 'cart-item';
   li.innerHTML = `<span class="cart-item-title">${item.nom}</span>
    <span class="cart-item-price">${item.prix.toFixed(2)}€ x ${item.qty}</span>
    <button class="cart-item-remove" title="Retirer" data-idx="${idx}">×</button>`;
   cartItems.appendChild(li);
 });
 let {qty,tot} = calcCart();
 cartCount.textContent=qty;
 cartTotalValue.textContent = tot.toFixed(2)+ '€';
 document.querySelectorAll('.cart-item-remove').forEach(btn => btn.onclick = function(){
   let c = getCart(); c.splice(this.dataset.idx,1); setCart(c);
 });
}

// Panier: récap détaillé avant paiement
const recapTable = document.querySelector('.cart-recap-table');
const recapTbody = document.querySelector('.cart-recap-body');
const recapNext = document.querySelector('.cart-next');
function showCartRecap(){
  let c = getCart();
  if(!c.length){recapTable.style.display='none';recapNext.style.display='none';return;}
  recapTbody.innerHTML = '';
  c.forEach(item=>{
    let tr = document.createElement('tr');
    tr.innerHTML = `<td class='recap-product'>${item.nom}</td><td>${item.qty}</td><td>${item.prix.toFixed(2)}€</td><td>${(item.qty*item.prix).toFixed(2)}€</td>`;
    recapTbody.appendChild(tr);
  });
  recapTable.style.display='table';
  recapNext.style.display='block';
}

let recapMode = false;
cartBtn && cartBtn.addEventListener('click', ()=>{
  console.log('Cart button clicked.');
  if(cartPanel.classList.contains('show')) {
    cartPanel.classList.remove('show');
    cartPanel.setAttribute('aria-hidden','true');
  } else {
    recapMode = false;
    showCartRecap();
    recapTable.style.display = 'none';
    recapNext.style.display = 'none';
    payForm.style.display = 'none';
    cartPanel.classList.add('show');
    cartPanel.setAttribute('aria-hidden','false');
  }
});
cartClose && cartClose.addEventListener('click', ()=>{
  cartPanel.classList.remove('show');
  cartPanel.setAttribute('aria-hidden','true');
  recapMode = false;
  recapTable.style.display = 'none';
  recapNext.style.display = 'none';
  payForm.style.display = 'none';
});
cartClear && cartClear.addEventListener('click',()=>{setCart([]);showCartRecap();});

// PAIEMENT PANIER
const checkoutBtn = document.querySelector('.cart-checkout');
const payForm = document.querySelector('.cart-payment-form');
if(checkoutBtn && payForm){
  checkoutBtn.addEventListener('click',()=>{
    payForm.style.display='grid';
    setTimeout(()=>payForm.scrollIntoView({block:'center',behavior:'smooth'}),200);
  });
}

// Suppression de la visualisation carte bancaire
// Marque de carte à côté du champ numéro
if(payForm){
  const num = payForm.querySelector('input[name="cbnum"]');
  let brandSpan = document.createElement('span');
  brandSpan.id = 'cb-brand';
  brandSpan.style='margin-left:10px;font-weight:bold;font-size:14px;color:#1a556a;vertical-align:middle;';
  num && num.parentNode && num.parentNode.appendChild(brandSpan);
  num && num.addEventListener('input',function(e){
    let val = e.target.value.replace(/\D/g,'');
    let brand = '';
    if(/^4/.test(val)) brand = 'Visa';
    else if(/^5[1-5]/.test(val)) brand = 'MasterCard';
    else if(/^3[47]/.test(val)) brand = 'Amex';
    else if(val.length>=4) brand = 'Carte';
    else brand='';
    brandSpan.innerHTML = brand ? `<span style='margin-left:3px;'>${brand}</span>` : '';
    // formatage
    let out = val.replace(/(\d{4})(?=\d)/g,'$1 ');
    e.target.value = out;
  });
}

// Update paiement bouton style loading/success
if(payForm){
  const btn = payForm.querySelector('button[type="submit"]');
  payForm.addEventListener('submit',e=>{
    e.preventDefault();
    const fd = new FormData(payForm);
    const nom = fd.get('cbname')+'';
    const num = (fd.get('cbnum')+'').replace(/\D/g,'');
    const exp = fd.get('cbexp')+'';
    const cvc = fd.get('cbcvc')+'';
    const msg = payForm.querySelector('.form-msg');
    let ok = true; msg.style.color='#e53e3e';
    if(nom.length<3) ok=false;
    if(!/^(\d{16,19})$/.test(num)) ok=false;
    if(!/^\d{2}\/\d{2}$/.test(exp)) ok=false;
    if(!/^\d{3,4}$/.test(cvc)) ok=false;
    btn.disabled=true;
    if(!ok){msg.textContent="Merci de vérifier vos informations.";btn.disabled=false;return;}
    msg.textContent = 'Paiement en cours…';
    btn.textContent = '⏳ Paiement…';
    setTimeout(()=>{
      msg.textContent = 'Merci pour votre achat !';
      payForm.classList.add('success');
      btn.textContent = '✔️ Réussi';
      btn.style.background = 'linear-gradient(90deg,#10b981 74%,#3b82f6 100%)';
      setCart([]);
      setTimeout(()=>{payForm.style.display='none';msg.textContent='';btn.textContent='Payer';btn.style.background='';payForm.reset();payForm.classList.remove('success');btn.disabled=false;
        setCCVisual('num','');setCCVisual('name','');setCCVisual('exp','');setCCVisual('cvc','');
      },2000);
    },1100);
  });
}

recapNext && recapNext.addEventListener('click',()=>{
  payForm.style.display='grid';
  setTimeout(()=>payForm.scrollIntoView({block:'center',behavior:'smooth'}),250);
  recapTable.style.display='none';
  recapNext.style.display='none';
});
cartPanel && cartPanel.addEventListener('transitionend',()=>{
  if(cartPanel.getAttribute('aria-hidden')==='true'){
    recapMode=false;
    recapTable && (recapTable.style.display='none');
    recapNext && (recapNext.style.display='none');
    payForm && (payForm.style.display='none');
  }
});

document.querySelectorAll('.product-btn').forEach(btn => {
  btn.addEventListener('click', function(){
    const card = this.closest('.card');
    const nom = card?.querySelector('.product-title')?.textContent || 'Produit';
    const prix = Number((card?.querySelector('.product-price')?.textContent||'0').replace(',','.').replace('€','').trim());
    let c = getCart();
    let found = c.find(i=>i.nom===nom&&i.prix===prix);
    if(found) found.qty+=1; else c.push({nom,prix,qty:1});
    setCart(c);
    // Effet visuel ou toast
    this.style.transform = 'scale(.96)';
    setTimeout(()=> this.style.transform = 'scale(1)', 140);
  });
});

// Contact form feedback
(function form(){
  const form = document.getElementById('contact-form');
  const msg = document.querySelector('.form-msg');
  if (!form || !msg) return;
  form.addEventListener('submit', e => {
    e.preventDefault();
    const fd = new FormData(form);
    const name = String(fd.get('name')||'').trim();
    const email = String(fd.get('email')||'').trim();
    const text = String(fd.get('message')||'').trim();
    if (!name || !email || !text || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){
      msg.textContent = "Merci de vérifier vos informations.";
      return;
    }
    msg.textContent = 'Envoi en cours…';
    setTimeout(()=>{
      msg.textContent = 'Merci, votre message a été envoyé.';
      form.reset();
    }, 900);
  });
})();
