/* Sonne Buchhaltung – Lager: Produkte mit der Kamera erfassen (Barcode + Haltbarkeitsdatum). © Rabie Al Mehtar
   Läuft vollständig auf dem Gerät: ZXing (Barcode) und Tesseract (Datum) liegen in vendor/ und werden erst beim Scannen geladen. */
(function(){
'use strict';
/* ---------- Texte: ar,de,en,es,tr,fa,ps,hi,vi ---------- */
var ORDER=['ar','de','en','es','tr','fa','ps','hi','vi'];
var X={
 stock:['المخزون','Lager','Stock','Almacén','Stok','انبار','ګودام','स्टॉक','Kho hàng'],
 add:['📷 صوّر وأضف منتجاً','📷 Produkt scannen','📷 Scan product','📷 Escanear producto','📷 Ürün tara','📷 اسکن محصول','📷 محصول سکن کړئ','📷 उत्पाद स्कैन करें','📷 Quét sản phẩm'],
 out:['➖ إخراج منتج مباع','➖ Verkauft (ausbuchen)','➖ Sold (remove)','➖ Vendido (quitar)','➖ Satıldı (düş)','➖ فروخته شد (خروج)','➖ وپلورل شو (ایستل)','➖ बिका (घटाएँ)','➖ Đã bán (xuất kho)'],
 manual:['إضافة يدوية','Manuell hinzufügen','Add manually','Añadir a mano','Elle ekle','افزودن دستی','په لاس زیات کړئ','हाथ से जोड़ें','Thêm thủ công'],
 csv:['قائمة الجرد (CSV)','Inventurliste (CSV)','Stock list (CSV)','Inventario (CSV)','Sayım listesi (CSV)','فهرست موجودی (CSV)','د ګودام لېست (CSV)','स्टॉक सूची (CSV)','Danh sách kho (CSV)'],
 prods:['المنتجات','Produkte','Products','Productos','Ürünler','محصولات','محصولات','उत्पाद','Sản phẩm'],
 expd:['منتهي الصلاحية','Abgelaufen','Expired','Caducado','Tarihi geçmiş','منقضی','ختم شوی','समाप्त','Hết hạn'],
 soon:['ينتهي خلال 30 يوماً','Läuft in 30 Tagen ab','Expires in 30 days','Caduca en 30 días','30 günde dolacak','تا ۳۰ روز دیگر','په ۳۰ ورځو کې ختمیږي','30 दिन में समाप्त','Hết hạn trong 30 ngày'],
 low:['كمية قليلة','Wenig Bestand','Low stock','Poco stock','Azalan stok','موجودی کم','لږ پاتې','कम स्टॉक','Sắp hết hàng'],
 empty:['لا توجد منتجات بعد. اضغط «صوّر وأضف منتجاً» ووجّه الكاميرا إلى الباركود.','Noch keine Produkte. Tippen Sie auf „Produkt scannen“ und halten Sie die Kamera auf den Barcode.','No products yet. Tap “Scan product” and point the camera at the barcode.','Aún no hay productos. Pulsa «Escanear producto» y apunta al código de barras.','Henüz ürün yok. “Ürün tara”ya dokunup kamerayı barkoda tutun.','هنوز محصولی نیست. «اسکن محصول» را بزنید و دوربین را روی بارکد بگیرید.','تر اوسه محصول نشته. «محصول سکن کړئ» ووهئ او کامره پر بارکوډ ونیسئ.','अभी कोई उत्पाद नहीं। “उत्पाद स्कैन करें” दबाकर कैमरा बारकोड पर रखें।','Chưa có sản phẩm. Bấm “Quét sản phẩm” và hướng camera vào mã vạch.'],
 bar:['① وجّه الكاميرا إلى الباركود','① Kamera auf den Barcode halten','① Point at the barcode','① Apunta al código de barras','① Kamerayı barkoda tutun','① دوربین را روی بارکد بگیرید','① کامره پر بارکوډ ونیسئ','① कैमरा बारकोड पर रखें','① Hướng camera vào mã vạch'],
 date:['② وجّه الكاميرا إلى تاريخ الصلاحية','② Jetzt auf das Haltbarkeitsdatum halten','② Now point at the expiry date','② Ahora apunta a la fecha de caducidad','② Şimdi son kullanma tarihine tutun','② حالا روی تاریخ انقضا بگیرید','② اوس د ختمیدو پر نېټه ونیسئ','② अब समाप्ति तिथि पर रखें','② Giờ hướng vào hạn sử dụng'],
 outBar:['وجّه الكاميرا إلى باركود المنتج المباع','Barcode des verkauften Produkts scannen','Scan the sold product','Escanea el producto vendido','Satılan ürünün barkodunu tarayın','بارکد محصول فروخته‌شده را اسکن کنید','د پلورل شوي محصول بارکوډ سکن کړئ','बिके उत्पाद का बारकोड स्कैन करें','Quét mã sản phẩm đã bán'],
 noDate:['بدون تاريخ','Ohne Datum','No date','Sin fecha','Tarih yok','بدون تاریخ','پرته له نېټې','बिना तिथि','Không có hạn'],
 next:['المنتج التالي ←','Nächstes Produkt →','Next product →','Siguiente producto →','Sonraki ürün →','محصول بعدی ←','بل محصول ←','अगला उत्पाद →','Sản phẩm tiếp →'],
 saved:['✓ حُفظ. تأكد من التاريخ','✓ Gespeichert. Datum bitte prüfen','✓ Saved. Please check the date','✓ Guardado. Comprueba la fecha','✓ Kaydedildi. Tarihi kontrol edin','✓ ذخیره شد. تاریخ را بررسی کنید','✓ خوندي شو. نېټه وګورئ','✓ सहेजा गया। तिथि जाँचें','✓ Đã lưu. Hãy kiểm tra ngày'],
 past:['هذا التاريخ مضى. هل المنتج منتهي الصلاحية؟','Dieses Datum ist vorbei. Ist das Produkt abgelaufen?','This date has passed. Is the product expired?','Esta fecha ya pasó. ¿Está caducado?','Bu tarih geçmiş. Ürünün tarihi doldu mu?','این تاریخ گذشته است. محصول منقضی شده؟','دا نېټه تېره شوې. محصول ختم شوی؟','यह तिथि बीत चुकी है। क्या उत्पाद समाप्त है?','Ngày này đã qua. Sản phẩm hết hạn?'],
 name:['اسم المنتج','Produktname','Product name','Nombre del producto','Ürün adı','نام محصول','د محصول نوم','उत्पाद का नाम','Tên sản phẩm'],
 code:['كود البيع (الباركود)','Barcode','Barcode','Código de barras','Barkod','بارکد','بارکوډ','बारकोड','Mã vạch'],
 exp:['تاريخ الصلاحية','Haltbar bis','Expiry date','Caducidad','Son kullanma','تاریخ انقضا','د ختمیدو نېټه','समाप्ति तिथि','Hạn sử dụng'],
 qty:['الكمية','Menge','Quantity','Cantidad','Adet','تعداد','شمېر','मात्रा','Số lượng'],
 price:['سعر البيع €','Verkaufspreis €','Sale price €','Precio venta €','Satış fiyatı €','قیمت فروش €','د پلور بیه €','बिक्री मूल्य €','Giá bán €'],
 buy:['سعر الشراء €','Einkaufspreis €','Purchase price €','Precio compra €','Alış fiyatı €','قیمت خرید €','د پېر بیه €','खरीद मूल्य €','Giá mua €'],
 min:['نبّهني عند','Warnen ab','Warn at','Avisar con','Uyarı sınırı','هشدار در','خبرتیا په','चेतावनी','Cảnh báo khi'],
 noCam:['الكاميرا غير متاحة. اسمح بالكاميرا، أو التقط صورة، أو اكتب الكود.','Kamera nicht verfügbar. Bitte erlauben, Foto aufnehmen oder Code eintippen.','Camera unavailable. Allow it, take a photo, or type the code.','Cámara no disponible. Permítela, haz una foto o escribe el código.','Kamera yok. İzin verin, fotoğraf çekin veya kodu yazın.','دوربین در دسترس نیست. اجازه دهید، عکس بگیرید یا کد را بنویسید.','کامره نشته. اجازه ورکړئ، عکس واخلئ یا کوډ ولیکئ.','कैमरा उपलब्ध नहीं। अनुमति दें, फ़ोटो लें या कोड लिखें।','Không có camera. Cho phép, chụp ảnh hoặc nhập mã.'],
 photo:['📷 صورة','📷 Foto','📷 Photo','📷 Foto','📷 Foto','📷 عکس','📷 عکس','📷 फ़ोटो','📷 Ảnh'],
 nothing:['لم أستطع القراءة. قرّب الكاميرا أو اكتبه.','Nicht lesbar. Näher herangehen oder eintippen.','Could not read it. Move closer or type it.','No legible. Acércate o escríbelo.','Okunamadı. Yaklaşın veya yazın.','خوانده نشد. نزدیک‌تر شوید یا بنویسید.','ونه لوستل شو. نږدې شئ یا یې ولیکئ.','पढ़ा नहीं गया। पास लाएँ या लिखें।','Không đọc được. Lại gần hơn hoặc nhập.'],
 unknown:['هذا المنتج غير موجود في المخزون','Produkt nicht im Lager','Product not in stock','Producto no está en almacén','Ürün stokta yok','محصول در انبار نیست','محصول په ګودام کې نشته','उत्पाद स्टॉक में नहीं','Sản phẩm không có trong kho'],
 zero:['الكمية صفر. لا يوجد ما يُخرج','Bestand ist 0','Quantity is already 0','La cantidad ya es 0','Stok zaten 0','موجودی صفر است','شمېر صفر دی','मात्रा पहले से 0','Số lượng đã là 0'],
 sold:['أُخرجت قطعة. الباقي: {n}','1 Stück ausgebucht. Rest: {n}','1 removed. Left: {n}','1 retirado. Quedan: {n}','1 adet düşüldü. Kalan: {n}','۱ عدد خارج شد. مانده: {n}','۱ دانه ووته. پاتې: {n}','1 घटाया। शेष: {n}','Đã xuất 1. Còn: {n}'],
 undo:['تراجع','Rückgängig','Undo','Deshacer','Geri al','واگرد','بېرته','वापस लें','Hoàn tác'],
 soldExp:['⛔ انتبه: هذا المنتج منتهي الصلاحية','⛔ Achtung: Produkt ist abgelaufen','⛔ Warning: product is expired','⛔ Atención: producto caducado','⛔ Dikkat: ürünün tarihi geçmiş','⛔ توجه: محصول منقضی است','⛔ پام: محصول ختم شوی','⛔ ध्यान दें: उत्पाद समाप्त है','⛔ Chú ý: sản phẩm hết hạn'],
 tse:['الإخراج ينقص الكمية فقط، وليس صندوق بيع (Kasse). سجّل المبيعات كالعادة.','Ausbuchen ändert nur den Bestand und ist keine Kasse. Verkäufe wie gewohnt erfassen.','This only changes stock; it is not a cash register. Record sales as usual.','Solo cambia el stock; no es una caja registradora. Registra las ventas como siempre.','Yalnızca stoğu değiştirir, yazarkasa değildir. Satışları her zamanki gibi kaydedin.','فقط موجودی را تغییر می‌دهد و صندوق فروش نیست. فروش را مثل همیشه ثبت کنید.','دا یوازې ګودام بدلوي، د پلور صندوق نه دی. پلور د تل په څېر ثبت کړئ.','यह केवल स्टॉक बदलता है, कैश रजिस्टर नहीं है। बिक्री हमेशा की तरह दर्ज करें।','Chỉ đổi số lượng kho, không phải máy tính tiền. Hãy ghi doanh thu như thường lệ.'],
 off:['اسم المنتج يُجلب تلقائياً بالباركود من','Produktnamen per Barcode von','Product names by barcode from','Nombres por código de barras de','Ürün adları barkodla:','نام محصول با بارکد از','د محصول نوم د بارکوډ له لارې له','उत्पाद नाम बारकोड से:','Tên sản phẩm theo mã vạch từ'],
 dash:['{a} منتج منتهي الصلاحية، و{b} ينتهي خلال 30 يوماً','{a} abgelaufen, {b} laufen in 30 Tagen ab','{a} expired, {b} expire within 30 days','{a} caducados, {b} caducan en 30 días','{a} ürünün tarihi geçmiş, {b} ürün 30 günde dolacak','{a} منقضی، {b} تا ۳۰ روز دیگر','{a} ختم شوي، {b} په ۳۰ ورځو کې ختمیږي','{a} समाप्त, {b} 30 दिन में समाप्त','{a} hết hạn, {b} hết hạn trong 30 ngày'],
 full:['مساحة المتصفح ممتلئة، لم يُحفظ!','Speicher voll – nicht gespeichert!','Storage full – not saved!','Memoria llena: ¡no guardado!','Depolama dolu – kaydedilmedi!','حافظه پر است – ذخیره نشد!','حافظه ډکه ده – خوندي نه شو!','स्टोरेज भरा है – सहेजा नहीं गया!','Bộ nhớ đầy – chưa lưu!']
};
function L(k){ var i=ORDER.indexOf(LANG); return X[k][i<0?2:i]; }
T.stock=[X.stock[0],X.stock[1]]; ORDER.forEach(function(l,i){ if(TR[l]) TR[l].stock=X.stock[i]; });

/* ---------- Daten (eigener Speicher, unabhängig von den Buchungen) ---------- */
var SKEY='sonne-lager-v1', items=[];
function load(){ try{ var p=JSON.parse(localStorage.getItem(SKEY)||'null'); items=p&&Array.isArray(p.items)?p.items:[]; }catch(e){ items=[]; } }
load();
function write(){ try{ localStorage.setItem(SKEY,JSON.stringify({v:1,items:items})); return true; }catch(e){ toast(L('full')); return false; } }
function touch(it){ it.u=Date.now(); it.lots=it.lots.filter(function(l){return l.q>0;}); var ok=write(); schedulePush(); return ok; }
var live=function(){ return items.filter(function(i){return !i.del;}); };
var qty=function(it){ return it.lots.reduce(function(s,l){return s+l.q;},0); };
var byCode=function(c){ return live().find(function(i){return i.code===c;}); };
function localDay(n){ var d=new Date(); d.setDate(d.getDate()+(n||0)); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }
var fefo=function(it){ return it.lots.slice().sort(function(a,b){return (a.exp||'9999').localeCompare(b.exp||'9999');}); };
var firstExp=function(it){ var l=fefo(it)[0]; return l?l.exp:''; };
function status(it){ var e=firstExp(it); return e&&e<localDay()?'expd':e&&e<=localDay(30)?'soon':''; }
var isLow=function(it){ return it.min>0&&qty(it)<=it.min; };
function newItem(code){ var it={id:uid(),code:code||'',name:'',price:0,buy:0,min:0,lots:[],u:Date.now()}; items.push(it); return it; }
function addLot(it,exp,q){ var l=it.lots.find(function(x){return x.exp===exp;}); if(l) l.q+=q; else it.lots.push({exp:exp,q:q}); }
/* Zusammenführen (Sicherung/zweites Gerät): pro Produkt gewinnt der neuere Stand */
function merge(arr){ if(!Array.isArray(arr)) return; var ch=false;
  arr.forEach(function(n){ if(!n||typeof n.id!=='string'||!Array.isArray(n.lots)) return;
    var c={id:n.id.slice(0,40),code:String(n.code||'').slice(0,60),name:String(n.name||'').slice(0,120),price:+n.price||0,buy:+n.buy||0,min:+n.min||0,u:+n.u||0,
      lots:n.lots.filter(function(l){return l&&l.q>0&&/^(\d{4}-\d{2}-\d{2})?$/.test(l.exp);}).map(function(l){return {exp:l.exp,q:Math.floor(+l.q)};})}; if(n.del) c.del=1;
    var i=items.findIndex(function(x){return x.id===c.id;}); if(i<0) i=items.findIndex(function(x){return c.code&&!c.del&&!x.del&&x.code===c.code;});
    if(i<0){ items.push(c); ch=true; } else if(c.u>(items[i].u||0)){ items[i]=c; ch=true; } });
  if(ch){ write(); if(view==='stock'&&!scan) render(); } }
window.Lager={ data:function(){return items;}, merge:merge, clear:function(){ items=[]; write(); },
  /* für die Server-Sicherung: nie so groß, dass die Buchungs-Sicherung gefährdet wird */
  forSync:function(){ return JSON.stringify(items).length<300000?items:undefined; },
  note:function(){ var a=0,b=0; live().forEach(function(i){ var s=status(i); if(s==='expd') a++; if(s==='soon') b++; }); return a||b?'<div class="note '+(a?'bad':'')+'" style="cursor:pointer" onclick="Lager.go()">📦 '+L('dash').replace('{a}',a).replace('{b}',b)+'</div>':''; },
  go:function(){ view='stock'; try{history.replaceState(null,'','#stock');}catch(e){} render(); } };
addEventListener('storage',function(e){ if(e.key===SKEY&&!scan){ load(); if(view==='stock') render(); } });

/* ---------- Ansicht ---------- */
var filt='', q='';
function tag(it){ var e=firstExp(it), s=status(it); if(!e) return ''; return '<span class="tag '+(s==='expd'?'bad':s==='soon'?'sun':'ok')+'">'+(s==='expd'?'⛔ ':s==='soon'?'⏰ ':'')+'<span class="num">'+dDe(e)+'</span></span>'; }
function list(){
  var l=live().filter(function(i){ return (!q||(i.name+' '+i.code).toLowerCase().includes(q.toLowerCase()))&&(!filt||(filt==='low'?isLow(i):status(i)===filt)); });
  l.sort(function(a,b){return (firstExp(a)||'9999').localeCompare(firstExp(b)||'9999')||a.name.localeCompare(b.name);});
  if(!l.length) return '<p class="sub" style="padding:10px">'+(live().length?t('noData'):L('empty'))+'</p>';
  return l.map(function(i){ return '<div class="lg-i" data-id="'+esc(i.id)+'"><div class="lg-n"><b>'+esc(i.name||i.code||'?')+'</b><small class="mono">'+esc(i.code)+'</small></div><div class="lg-m">'+tag(i)+(isLow(i)?'<span class="tag sun">'+L('low')+'</span>':'')+(i.price?'<span>'+eur(i.price)+'</span>':'')+'</div><div class="lg-q num">'+qty(i)+'</div></div>'; }).join('');
}
window.vStock=function(){
  var a=live(), n=function(s){return a.filter(function(i){return status(i)===s;}).length;};
  var f=[['',L('prods'),a.length],['expd',L('expd'),n('expd')],['soon',L('soon'),n('soon')],['low',L('low'),a.filter(isLow).length]];
  return '<style>.lg-b{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:14px}.lg-b .btn{padding:16px 8px;font-size:17px;font-weight:700}.lg-i{display:flex;align-items:center;gap:12px;padding:11px 4px;border-bottom:1px solid var(--line);cursor:pointer}.lg-n{flex:1;min-width:0}.lg-n b{display:block;overflow-wrap:anywhere}.lg-n small{color:var(--muted)}.lg-m{display:flex;flex-direction:column;align-items:flex-end;gap:3px;font-size:13px}.lg-q{font-size:20px;font-weight:700;min-width:42px;text-align:center}</style>'
  +'<div class="lg-b"><button class="btn p" id="lgAdd">'+L('add')+'</button><button class="btn" id="lgOut">'+L('out')+'</button></div>'
  +'<div class="tabs">'+f.map(function(x){return '<button data-lf="'+x[0]+'" class="'+(filt===x[0]?'on':'')+'">'+x[1]+' <span class="num">'+x[2]+'</span></button>';}).join('')+'</div>'
  +'<div class="card"><input id="lgQ" value="'+esc(q)+'" placeholder="'+esc(t('search'))+'" style="margin-bottom:8px"><div id="lgL">'+list()+'</div></div>'
  +'<div class="btns"><button class="btn" id="lgMan">✍️ '+L('manual')+'</button><button class="btn" id="lgCsv">⬇ '+L('csv')+'</button></div>'
  +'<p class="sub">'+L('tse')+'<br>'+L('off')+' <a href="https://world.openfoodfacts.org" target="_blank" rel="noopener">Open Food Facts</a> (ODbL).</p>';
};
function listClicks(){ document.querySelectorAll('#lgL .lg-i').forEach(function(e){ e.onclick=function(){ edit(items.find(function(i){return i.id===e.dataset.id;})); }; }); }
bind.stock=function(){
  $('#lgAdd').onclick=function(){ if(!canWrite()) return toast(t('errTrial')); openScan('in'); };
  $('#lgOut').onclick=function(){ if(!canWrite()) return toast(t('errTrial')); openScan('out'); };
  $('#lgMan').onclick=function(){ if(!canWrite()) return toast(t('errTrial')); edit(null); };
  $('#lgCsv').onclick=csv;
  $('#lgQ').oninput=function(e){ q=e.target.value; $('#lgL').innerHTML=list(); listClicks(); };
  document.querySelectorAll('[data-lf]').forEach(function(b){ b.onclick=function(){ filt=b.dataset.lf; render(); }; });
  listClicks();
};
function csv(){ var c=function(s){ s=String(s==null?'':s); if(/^[=+\-@]/.test(s)) s="'"+s; return '"'+s.replace(/"/g,'""')+'"'; };
  var rows=[['Barcode','Produkt','Haltbar bis','Menge','Einkaufspreis','Warenwert (EK)','Verkaufspreis'].join(';')], sum=0;
  live().forEach(function(i){ fefo(i).forEach(function(l){ var w=r2(l.q*i.buy); sum=r2(sum+w); rows.push([c(i.code),c(i.name),dDe(l.exp),l.q,fmt(i.buy),fmt(w),fmt(i.price)].join(';')); }); });
  rows.push(['','Summe','','','',fmt(sum),''].join(';')); deliver('Inventurliste_'+localDay()+'.csv','﻿'+rows.join('\r\n'),'text/csv'); }
var money=function(v){ var n=parseFloat(String(v).replace(',','.')); return n>0?r2(n):0; }, mstr=function(v){ return v?String(v.toFixed(2)).replace('.',','):''; };
function edit(it){ var w=canWrite(), lots=it?fefo(it):[]; if(!lots.length) lots=[{exp:'',q:it?0:1}];
  var f=function(id,lab,val,x){return '<div><label>'+lab+'</label><input id="'+id+'" value="'+esc(val)+'" '+(x||'')+'></div>';};
  modal('<h2>📦 '+esc(it?(it.name||it.code):L('manual'))+'</h2><div id="lgTh"></div><div class="grid g2">'+f('eN',L('name'),it?it.name:'','maxlength="120"')+f('eC',L('code'),it?it.code:'','inputmode="numeric" maxlength="60" class="mono"')+f('eP',L('price'),it?mstr(it.price):'','inputmode="decimal"')+f('eB',L('buy'),it?mstr(it.buy):'','inputmode="decimal"')+f('eM',L('min'),it&&it.min||'','inputmode="numeric"')+'</div>'
   +'<table style="margin-top:12px;display:table"><thead><tr><th>'+L('exp')+'</th><th>'+L('qty')+'</th></tr></thead><tbody>'+lots.concat([{exp:'',q:''}]).map(function(l){return '<tr class="eL"><td><input type="date" value="'+esc(l.exp)+'"></td><td><input type="number" min="0" step="1" value="'+l.q+'"></td></tr>';}).join('')+'</tbody></table>'
   +'<div class="btns" style="margin-top:14px">'+(w?'<button class="btn p" id="eS">'+t('save')+'</button>':'')+'<button class="btn" onclick="closeModal()">'+t('close')+'</button>'+(it&&w?'<button class="btn d" id="eD">'+t('del')+'</button>':'')+'</div>');
  if(it) imgGet(it.id).then(function(d){ var e=$('#lgTh'); if(d&&e) e.innerHTML='<img alt="" src="'+d+'" style="max-height:130px;border-radius:10px;margin-bottom:10px">'; });
  if(w) $('#eS').onclick=function(){ var n=$('#eN').value.trim(), c=normCode($('#eC').value); if(!n&&!c) return toast(L('name'));
    var dup=c&&byCode(c); if(dup&&dup!==it) return toast(L('code')+' ✗ '+(dup.name||c));
    var ls=[...document.querySelectorAll('.eL')].map(function(r){ var i=r.querySelectorAll('input'); return {exp:i[0].value,q:Math.max(0,Math.floor(+i[1].value||0))}; });
    var x=it||newItem(c); x.name=n; x.code=c; x.price=money($('#eP').value); x.buy=money($('#eB').value); x.min=Math.max(0,Math.floor(+$('#eM').value||0)); x.lots=[]; ls.forEach(function(l){ if(l.q) addLot(x,l.exp,l.q); });
    if(touch(x)) toast(t('saved')); closeModal(); render(); if(!it&&!n) lookup(x); };
  if(it&&w) $('#eD').onclick=function(){ confirmBox(t('del')+': '+esc(it.name||it.code)+'?',function(){ it.del=1; it.lots=[]; touch(it); imgPut(it.id,null); render(); }); };
}

/* ---------- Produktbild (IndexedDB) ---------- */
var IDB=null; function idb(){ return IDB||(IDB=new Promise(function(a,b){ var r=indexedDB.open('sonne-lager-img',1); r.onupgradeneeded=function(){r.result.createObjectStore('i');}; r.onsuccess=function(){a(r.result);}; r.onerror=function(){b(r.error);}; })); }
function imgPut(id,d){ return idb().then(function(db){ var s=db.transaction('i','readwrite').objectStore('i'); d?s.put(d,id):s.delete(id); }).catch(function(){}); }
function imgGet(id){ return idb().then(function(db){ return new Promise(function(r){ var g=db.transaction('i').objectStore('i').get(id); g.onsuccess=function(){r(g.result);}; g.onerror=function(){r();}; }); }).catch(function(){}); }

/* ---------- Name per Barcode ---------- */
function lookup(it){ if(!/^\d{8,14}$/.test(it.code)||!navigator.onLine) return;
  fetch('https://world.openfoodfacts.org/api/v2/product/'+it.code+'.json?fields=product_name,product_name_de,brands,quantity',{credentials:'omit',referrerPolicy:'no-referrer'}).then(function(r){return r.ok?r.json():null;}).then(function(d){
    var p=d&&d.status===1&&d.product; if(!p||it.name||it.del) return; var n=String(p.product_name_de||p.product_name||'').trim(); if(!n) return;
    var b=String(p.brands||'').split(',')[0].trim(); if(b&&!n.toLowerCase().includes(b.toLowerCase())) n=b+' '+n; if(p.quantity) n+=' '+p.quantity;
    it.name=n.slice(0,120); touch(it); var e=document.getElementById('scN'); if(e&&scan&&scan.it===it&&!e.value) e.value=it.name; else if(view==='stock'&&!scan) render();
  }).catch(function(){}); }

/* ---------- Lesen: Barcode und Datum ---------- */
function normCode(c){ c=String(c||'').trim().replace(/\s/g,''); return /^\d{12}$/.test(c)?'0'+c:c.slice(0,60); }
var loaded={}; function js(u){ return loaded[u]||(loaded[u]=new Promise(function(a,b){ var s=document.createElement('script'); s.src=u; s.onload=a; s.onerror=function(){ delete loaded[u]; b(new Error(u)); }; document.head.appendChild(s); })); }
var BASE=new URL('vendor/',document.baseURI).href, native=null;
async function readBar(cv){
  if(native===null){ native=false; try{ if('BarcodeDetector' in window){ var f=await BarcodeDetector.getSupportedFormats(); if(f.includes('ean_13')) native=new BarcodeDetector({formats:f.filter(function(x){return ['ean_13','ean_8','upc_a','upc_e','code_128'].includes(x);})}); } }catch(e){} }
  if(native){ try{ var r=await native.detect(cv); if(r.length) return normCode(r[0].rawValue); return ''; }catch(e){ native=false; } }
  await js(BASE+'zxing.js'); if(!readBar.ok){ ZXingWASM.prepareZXingModule({overrides:{locateFile:function(p){return BASE+p.split('/').pop();}}}); readBar.ok=1; }
  var res=await ZXingWASM.readBarcodes(cv.getContext('2d').getImageData(0,0,cv.width,cv.height),{formats:['EAN13','EAN8','UPCA','UPCE','Code128'],tryHarder:true,maxNumberOfSymbols:1});
  return res.length&&res[0].isValid!==false&&res[0].text?normCode(res[0].text):'';
}
var ocrP=null;
function ocr(){ return ocrP||(ocrP=js(BASE+'tesseract.min.js').then(function(){ return Tesseract.createWorker('eng',1,{workerPath:BASE+'worker.min.js',corePath:BASE+'tesseract-core-simd-lstm.wasm.js',langPath:BASE.replace(/\/$/,''),workerBlobURL:false,gzip:true}); }).then(function(w){ return w.setParameters({tessedit_char_whitelist:'0123456789./-: ABCDEFGHIJKLMNOPQRSTUVWXYZ',tessedit_pageseg_mode:'6'}).then(function(){return w;}); }).catch(function(e){ ocrP=null; throw e; })); }
var MON={JAN:1,FEB:2,MAR:3,MRZ:3,APR:4,MAY:5,MAI:5,JUN:6,JUL:7,AUG:8,SEP:9,OCT:10,OKT:10,NOV:11,DEC:12,DEZ:12};
/* Text → spätestes plausibles Datum (bei Herstell- und Ablaufdatum gewinnt das spätere) */
function parseExp(txt){
  var s=String(txt||'').toUpperCase().replace(/([0-9])[OQ]|[OQ](?=[0-9])/g,function(m,d){return (d||'')+'0';}).replace(/([0-9])[IL](?=[0-9.\/-])/g,'$11');
  var Y=new Date().getFullYear(), out=[], ok=function(y,m,d){ if(y<100) y+=2000; if(m>12&&d<=12){ var x=m;m=d;d=x; } if(y<Y-3||y>Y+10||m<1||m>12) return; var last=new Date(y,m,0).getDate(); if(d===0) d=last; if(d<1||d>last) return; out.push(y+'-'+String(m).padStart(2,'0')+'-'+String(d).padStart(2,'0')); };
  var eat=function(re,fn){ s=s.replace(re,function(){ fn.apply(null,arguments); return ' # '; }); }, sp='\\s*[.\\/\\- ]\\s*';
  eat(new RegExp('(?<!\\d)(20\\d\\d)'+sp+'(\\d{1,2})'+sp+'(\\d{1,2})(?!\\d)','g'),function(_,y,m,d){ok(+y,+m,+d);});
  eat(new RegExp('(?<!\\d)(\\d{1,2})'+sp+'(\\d{1,2})'+sp+'(20\\d\\d)(?!\\d)','g'),function(_,d,m,y){ok(+y,+m,+d);});
  eat(/(?<!\d)(\d{1,2})\s*[.\/\-]\s*(\d{1,2})\s*[.\/\-]\s*(\d\d)(?!\d)/g,function(_,d,m,y){ok(+y,+m,+d);});
  eat(/(?<!\d)(\d{1,2})?[ .\/-]*(JAN|FEB|MAR|MRZ|APR|MAY|MAI|JUN|JUL|AUG|SEP|OCT|OKT|NOV|DEC|DEZ)[A-Z]*[ .\/-]*(20\d\d|\d\d)(?!\d)/g,function(_,d,m,y){ok(+y,MON[m],+(d||0));});
  eat(/(?<!\d)(0?[1-9]|1[0-2])\s*[.\/\-]\s*(20\d\d)(?!\d)/g,function(_,m,y){ok(+y,+m,0);});
  if(!out.length) eat(/(?:MHD|EXP|BIS|BEST|BEFORE|END)[^#\d]{0,12}(0[1-9]|1[0-2])\s*[.\/\-]\s*(\d\d)(?!\d)/g,function(_,m,y){ok(+y,+m,0);});
  return out.sort().pop()||'';
}
function prep(src,sx,sy,sw,sh,mode){ var W=mode%3===2?760:1100, k=W/sw, c=document.createElement('canvas'); c.width=W; c.height=Math.round(sh*k); var g=c.getContext('2d',{willReadFrequently:true}); if(mode%3===1) g.filter='blur(2px)'; g.drawImage(src,sx,sy,sw,sh,0,0,c.width,c.height);
  var im=g.getImageData(0,0,c.width,c.height), d=im.data, n=d.length, hist=new Uint32Array(256), i, y; for(i=0;i<n;i+=4){ y=(d[i]*77+d[i+1]*150+d[i+2]*29)>>8; d[i]=y; hist[y]++; }
  var tot=n/4, lo=0, hi=255, a=0; while(lo<254&&(a+=hist[lo])<tot*.01) lo++; a=0; while(hi>lo+1&&(a+=hist[hi])<tot*.01) hi--;
  a=0; var med=0; while((a+=hist[med])<tot/2) med++; var inv=med<(lo+hi)/2; /* helle Schrift auf dunklem Grund */
  for(i=0;i<n;i+=4){ y=Math.max(0,Math.min(255,(d[i]-lo)*255/(hi-lo))); if(inv) y=255-y; d[i]=d[i+1]=d[i+2]=y; } g.putImageData(im,0,0); return c; }
async function readDate(src,sx,sy,sw,sh,mode){ var w=await ocr(), r=await w.recognize(prep(src,sx,sy,sw,sh,mode)); return parseExp(r.data.text); }
Lager.parseExp=parseExp;

/* ---------- Scanner ---------- */
var scan=null;
function openScan(mode){
  var o=document.createElement('div'); o.id='sc';
  o.innerHTML='<style>#sc{position:fixed;inset:0;z-index:70;background:#000;color:#fff;display:flex;flex-direction:column}#scV{position:relative;flex:1;min-height:0;overflow:hidden}#scV video{width:100%;height:100%;object-fit:cover}#scF{position:absolute;left:8%;right:8%;top:36%;height:28%;border:3px solid #f5b301;border-radius:14px;box-shadow:0 0 0 2000px rgba(0,0,0,.4);transition:.2s}#scF.ok{border-color:#2ecc71}#scT{position:absolute;top:calc(10px + env(safe-area-inset-top));inset-inline:12px 66px;background:rgba(20,28,50,.85);border-radius:12px;padding:11px 14px;font-weight:700;font-size:17px;z-index:2}#scX{position:absolute;top:calc(10px + env(safe-area-inset-top));inset-inline-end:12px;width:46px;height:46px;border-radius:50%;border:0;background:#fff;color:#111;font-size:20px;z-index:2}#scP{background:#fff;color:var(--ink);padding:12px 14px calc(12px + env(safe-area-inset-bottom));max-height:56vh;overflow:auto}#scP .r{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px}#scP input{font-size:16px}#scP .btn{padding:11px 12px;font-size:16px}#scP .st{display:flex;gap:6px;align-items:center}#scP .st input{text-align:center}#scP .big{flex:1;font-weight:700}</style><div id="scV"><video playsinline muted autoplay></video><div id="scF"></div><div id="scT"></div><button id="scX" aria-label="'+esc(t('close'))+'">✕</button></div><div id="scP"></div>';
  document.body.appendChild(o);
  var v=o.querySelector('video');
  scan={mode:mode,step:'bar',v:v,o:o,last:'',seen:0,dLast:'',n:0,stop:false,cool:{},it:null,exp:'',q:1};
  var me=scan; $('#scX').onclick=closeScan; panel();
  try{ if(navigator.storage&&navigator.storage.persist) navigator.storage.persist().catch(function(){}); }catch(e){}
  if(mode==='in') ocr().catch(function(){});
  var md=navigator.mediaDevices;
  (md&&md.getUserMedia?md.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'},width:{ideal:1920},height:{ideal:1080}}}):Promise.reject()).then(function(s){ if(me.stop){ s.getTracks().forEach(function(x){x.stop();}); return; } me.s=s; v.srcObject=s; v.play().catch(function(){});
    try{ s.getVideoTracks()[0].applyConstraints({advanced:[{focusMode:'continuous'}]}).catch(function(){}); }catch(e){} loop(me); }).catch(function(){ me.noCam=1; if(!me.stop){ $('#scF').style.display='none'; head(); } });
}
function closeScan(){ if(!scan) return; scan.stop=true; if(scan.s) scan.s.getTracks().forEach(function(x){x.stop();}); scan.o.remove(); scan=null; if(ocrP){ var p=ocrP; ocrP=null; setTimeout(function(){ p.then(function(w){return w.terminate();}).catch(function(){}); },8000); } render(); }
addEventListener('keydown',function(e){ if(e.key==='Escape') closeScan(); });
addEventListener('pagehide',closeScan);
function head(msg){ var e=$('#scT'); if(e) e.textContent=msg||(scan.noCam?L('noCam'):scan.mode==='out'?L('outBar'):scan.step==='bar'?L('bar'):scan.step==='date'?L('date'):L('saved')); var f=$('#scF'); if(f) f.className=scan.step==='done'?'ok':''; }
function beep(){ try{ navigator.vibrate&&navigator.vibrate(80); }catch(e){} try{ var A=beep.c||(beep.c=new (window.AudioContext||window.webkitAudioContext)()), o=A.createOscillator(), g=A.createGain(); o.frequency.value=1100; g.gain.value=.08; o.connect(g); g.connect(A.destination); o.start(); o.stop(A.currentTime+.09); }catch(e){} }
function frame(v,max,r){ /* sichtbarer Ausschnitt (object-fit:cover) bzw. Rahmen r=[x,y,w,h] in Anteilen des Bildes auf dem Schirm */
  var b=v.getBoundingClientRect(), k=Math.max(b.width/v.videoWidth,b.height/v.videoHeight), vw=b.width/k, vh=b.height/k, ox=(v.videoWidth-vw)/2, oy=(v.videoHeight-vh)/2;
  return {x:ox+vw*r[0],y:oy+vh*r[1],w:vw*r[2],h:vh*r[3]}; }
async function loop(me){
  while(!me.stop){
    try{
      if(me.v.readyState>=2&&me.v.videoWidth&&!document.hidden&&!me.busy){
        if(me.step==='bar'){ var f=frame(me.v,0,[0,.2,1,.6]), k=Math.min(1,1280/f.w), c=document.createElement('canvas'); c.width=Math.round(f.w*k); c.height=Math.round(f.h*k); c.getContext('2d',{willReadFrequently:true}).drawImage(me.v,f.x,f.y,f.w,f.h,0,0,c.width,c.height);
          var code=await readBar(c); if(!me.stop&&me.step==='bar'){ if(code&&code===me.last){ me.last=''; onCode(code,c); } else me.last=code; } }
        else if(me.step==='date'){ var g=frame(me.v,0,[.08,.36,.84,.28]), tok=me.it, e=await readDate(me.v,g.x,g.y,g.w,g.h,me.n++); if(!me.stop&&me.step==='date'&&me.it===tok&&e){ if(e===me.dLast){ me.dLast=''; onDate(e); } else me.dLast=e; } }
      }
    }catch(e){ me.err=String(e); await new Promise(function(r){setTimeout(r,1500);}); }
    await new Promise(function(r){setTimeout(r,me.step==='bar'?120:60);});
  }
}
function onCode(code,cv){
  if(scan.mode==='out'){ var now=Date.now(), prev=scan.cool[code]||0; scan.cool[code]=now; if(now-prev<1800) return; return sell(code); }
  beep(); var it=byCode(code), neu=!it; if(neu) it=newItem(code); addLot(it,'',1); scan.it=it; scan.exp=''; scan.q=1; scan.step='date'; scan.dLast='';
  if(touch(it)&&cv){ try{ var s=document.createElement('canvas'), k=Math.min(1,360/cv.width); s.width=cv.width*k; s.height=cv.height*k; s.getContext('2d').drawImage(cv,0,0,s.width,s.height); if(neu) imgPut(it.id,s.toDataURL('image/jpeg',.7)); }catch(e){} }
  if(!it.name) lookup(it); panel();
}
function lotOf(){ return scan.it.lots.find(function(l){return l.exp===scan.exp;}); }
function setExp(e){ var l=lotOf(), q=scan.q; if(l) l.q-=q; scan.it.lots=scan.it.lots.filter(function(x){return x.q>0;}); scan.exp=e; if(q) addLot(scan.it,e,q); touch(scan.it); }
function setQ(n){ n=Math.max(0,Math.min(9999,Math.floor(+n||0))); var l=lotOf(); if(l) l.q+=n-scan.q; else if(n) addLot(scan.it,scan.exp,n); scan.q=n; touch(scan.it); }
function onDate(e){ if(e<localDay()){ scan.pending=e; scan.step='ask'; panel(); return; } beep(); setExp(e); scan.step='done'; panel(); }
function nextItem(){ scan.step='bar'; scan.it=null; scan.exp=''; scan.q=1; scan.last=''; scan.dLast=''; panel(); }
function sell(code){ var it=byCode(code); if(!it){ beep(); return outMsg('❓ '+L('unknown')+' '+code); } if(!qty(it)) return outMsg('⚠️ '+(it.name||code)+' – '+L('zero'));
  var l=it.lots.find(function(x){return x.exp===firstExp(it);}), exp=l.exp; l.q--; touch(it); beep(); var old=exp&&exp<localDay();
  outMsg((old?L('soldExp')+' ('+dDe(exp)+')\n':'✓ ')+(it.name||code)+'\n'+L('sold').replace('{n}',qty(it)),function(){ addLot(it,exp,1); touch(it); outMsg('↩ '+(it.name||code)+': '+qty(it)); },old); }
function outMsg(m,undo,bad){ var e=$('#scM'); if(!e) return; e.innerHTML='<div class="note '+(bad?'bad':'ok')+'" style="white-space:pre-line;font-size:16px">'+esc(m)+'</div>'+(undo?'<button class="btn" id="scU" style="margin-bottom:8px">↩ '+L('undo')+'</button>':''); if(undo) $('#scU').onclick=undo; }
function panel(){
  head(); var p=$('#scP'), it=scan.it;
  if(scan.step==='bar'){
    p.innerHTML='<div id="scM"></div><div class="st"><input id="scC" class="mono" inputmode="numeric" placeholder="'+esc(L('code'))+'" style="text-align:start"><button class="btn p" id="scG">✓</button>'+ph()+'</div>';
    var go=function(){ var c=normCode($('#scC').value); if(c){ $('#scC').value=''; onCode(c,null); } }; $('#scG').onclick=go; $('#scC').onkeydown=function(e){ if(e.key==='Enter') go(); };
  } else if(scan.step==='ask'){
    p.innerHTML='<div class="note bad" style="font-size:16px"><b class="num">'+dDe(scan.pending)+'</b><br>'+L('past')+'</div><div class="btns"><button class="btn big" id="scNo">✗ '+t('edit')+'</button><button class="btn p big" id="scYes">✓ '+t('confirm')+'</button></div>';
    $('#scYes').onclick=function(){ setExp(scan.pending); scan.step='done'; panel(); }; $('#scNo').onclick=function(){ scan.step='date'; panel(); };
  } else {
    p.innerHTML='<div class="st" style="margin-bottom:8px"><input id="scN" value="'+esc(it.name)+'" placeholder="'+esc(L('name'))+'" maxlength="120" style="text-align:start;font-weight:700"></div><p class="sub mono" style="margin:0 0 8px">'+esc(it.code)+'</p>'
     +'<div class="r"><div><label>'+L('exp')+'</label><input type="date" id="scE" value="'+esc(scan.exp)+'"></div><div><label>'+L('qty')+'</label><div class="st"><button class="btn" id="scMi">−</button><input id="scQ" inputmode="numeric" value="'+scan.q+'"><button class="btn" id="scPl">+</button></div></div></div>'
     +'<div class="r"><div><label>'+L('price')+'</label><input id="scPr" inputmode="decimal" value="'+mstr(it.price)+'"></div><div><label>&nbsp;</label>'+(scan.step==='date'?ph():'')+'</div></div>'
     +'<div class="btns"><button class="btn p big" id="scNx">'+(scan.step==='date'?L('noDate')+' · ':'')+L('next')+'</button></div>';
    $('#scN').oninput=function(e){ it.name=e.target.value.trim(); touch(it); };
    $('#scPr').oninput=function(e){ it.price=money(e.target.value); touch(it); };
    $('#scE').onchange=function(e){ setExp(e.target.value); if(e.target.value&&scan.step==='date'){ scan.step='done'; panel(); } };
    $('#scQ').oninput=function(e){ setQ(e.target.value); };
    $('#scMi').onclick=function(){ setQ(scan.q-1); $('#scQ').value=scan.q; }; $('#scPl').onclick=function(){ setQ(scan.q+1); $('#scQ').value=scan.q; };
    $('#scNx').onclick=nextItem;
  }
  var i=$('#scI'); if(i) i.onchange=function(){ var f=i.files[0]; i.value=''; if(f) still(f); };
}
function ph(){ return '<label class="btn" style="margin:0;color:var(--ink)">'+L('photo')+'<input type="file" id="scI" accept="image/*" capture="environment" hidden></label>'; }
async function still(file){ var me=scan, im=new Image(), u=URL.createObjectURL(file); me.busy=1; head('⏳ …');
  try{ await new Promise(function(a,b){im.onload=a;im.onerror=b;im.src=u;}); var k=Math.min(1,1600/Math.max(im.width,im.height)), c=document.createElement('canvas'); c.width=im.width*k; c.height=im.height*k; c.getContext('2d',{willReadFrequently:true}).drawImage(im,0,0,c.width,c.height);
    if(me.step==='bar'){ var code=await readBar(c); if(me.stop) return; if(code) onCode(code,c); else toast(L('nothing')); }
    if(!me.stop&&me.step==='date'){ var e=''; for(var m=0;m<3&&!e;m++) e=await readDate(im,0,0,im.width,im.height,m); if(me.stop) return; if(e) onDate(e); else toast(L('nothing')); }
  }catch(e){ if(!me.stop) toast(L('nothing')); } finally{ URL.revokeObjectURL(u); me.busy=0; if(scan===me) head(); } }

renderNav(); if(view==='stock'||view==='dash') render();
})();
