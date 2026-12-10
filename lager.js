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
      lots:n.lots.filter(function(l){return l&&l.q>0&&/^(\d{4}-\d{2}-\d{2})?$/.test(l.exp);}).map(function(l){return {exp:l.exp,q:Math.floor(+l.q)};})}; if(n.del) c.del=1; if(Array.isArray(n.al)) c.al=n.al.filter(function(x){return typeof x==='string';}).slice(-15);
    var i=items.findIndex(function(x){return x.id===c.id;}); if(i<0) i=items.findIndex(function(x){return c.code&&!c.del&&!x.del&&x.code===c.code;});
    if(i<0){ items.push(c); ch=true; } else if(c.u>(items[i].u||0)){ items[i]=c; ch=true; } });
  if(ch){ write(); if(view==='stock'&&!scan) render(); } }
window.Lager={ data:function(){return items;}, merge:function(a,b){ merge(a); mergeReps(b); }, log:function(){return reps;}, clear:function(){ items=[]; reps=[]; write(); writeReps(); try{localStorage.removeItem(DKEY);}catch(e){} },
  /* für die Server-Sicherung: nie so groß, dass die Buchungs-Sicherung gefährdet wird */
  teamSnap:function(){ return live().slice(0,2500).map(function(i){ return {id:i.id,n:i.name,c:i.code,q:qty(i),e:firstExp(i)}; }); },
  teamApply:function(o){ var it=items.find(function(x){return x.id===o.id&&!x.del;}), d=Math.round(+o.d); if(!it||!d||Math.abs(d)>9999) return; if(d>0) addLot(it,/^\d{4}-\d{2}-\d{2}$/.test(o.e)?o.e:'',d); else { var left=-d; fefo(it).forEach(function(l){ var x=Math.min(left,l.q); if(x>0){ l.q-=x; left-=x; } }); scanCount(it.id,-d-left); } touch(it); if(view==='stock'&&!scan&&!$('#modal').classList.contains('on')) render(); },
  forSync:function(){ return JSON.stringify(items).length+JSON.stringify(reps).length<300000?items:undefined; },
  note:function(){ var a=0,b=0; live().forEach(function(i){ var s=status(i); if(s==='expd') a++; if(s==='soon') b++; }); return a||b?'<div class="note '+(a?'bad':'')+'" style="cursor:pointer" onclick="Lager.go()">📦 '+L('dash').replace('{a}',a).replace('{b}',b)+'</div>':''; },
  go:function(){ view='stock'; try{history.replaceState(null,'','#stock');}catch(e){} render(); } };
addEventListener('storage',function(e){ if(e.key===LKEY) loadReps(); if(e.key===SKEY&&!scan){ load(); if(view==='stock') render(); } });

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
  var sv=r2(a.reduce(function(x,i){return x+qty(i)*(i.buy||0);},0));
  var f=[['',L('prods'),a.length],['expd',L('expd'),n('expd')],['soon',L('soon'),n('soon')],['low',L('low'),a.filter(isLow).length]];
  return '<style>.lg-r{display:grid;gap:8px}.lg-r .btn{margin:0;text-align:center;padding:14px;font-size:16px;font-weight:600;color:var(--ink)}.lg-b{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:14px}.lg-b .btn{padding:16px 8px;font-size:17px;font-weight:700}.lg-i{display:flex;align-items:center;gap:12px;padding:11px 4px;border-bottom:1px solid var(--line);cursor:pointer}.lg-n{flex:1;min-width:0}.lg-n b{display:block;overflow-wrap:anywhere}.lg-n small{color:var(--muted)}.lg-m{display:flex;flex-direction:column;align-items:flex-end;gap:3px;font-size:13px}.lg-q{font-size:20px;font-weight:700;min-width:42px;text-align:center}</style>'
  +'<div class="lg-b"><button class="btn p" id="lgAdd">'+L('add')+'</button><button class="btn" id="lgOut">'+L('out')+'</button><button class="btn" id="lgRep" style="grid-column:1/-1">'+L('rep')+'</button></div>'
  +(sv>0?'<p style="margin:0 0 10px">'+L('stVal')+': <b>'+eur(sv)+'</b></p>':'')+'<div class="tabs">'+f.map(function(x){return '<button data-lf="'+x[0]+'" class="'+(filt===x[0]?'on':'')+'">'+x[1]+' <span class="num">'+x[2]+'</span></button>';}).join('')+'</div>'
  +'<div class="card"><input id="lgQ" value="'+esc(q)+'" placeholder="'+esc(t('search'))+'" style="margin-bottom:8px"><div id="lgL">'+list()+'</div></div>'
  +'<div class="btns"><button class="btn" id="lgMan">✍️ '+L('manual')+'</button><button class="btn" id="lgCsv">⬇ '+L('csv')+'</button></div>'
  +'<p class="sub">'+L('tse')+'<br>'+L('off')+' <a href="https://world.openfoodfacts.org" target="_blank" rel="noopener">Open Food Facts</a> (ODbL).</p>';
};
function listClicks(){ document.querySelectorAll('#lgL .lg-i').forEach(function(e){ e.onclick=function(){ edit(items.find(function(i){return i.id===e.dataset.id;})); }; }); }
bind.stock=function(){
  $('#lgAdd').onclick=function(){ if(!canWrite()) return toast(t('errTrial')); openScan('in'); };
  $('#lgOut').onclick=function(){ if(!canWrite()) return toast(t('errTrial')); openScan('out'); };
  $('#lgRep').onclick=openRep;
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
  eat(new RegExp('(?:^|\\D)(20\\d\\d)'+sp+'(\\d{1,2})'+sp+'(\\d{1,2})(?!\\d)','g'),function(_,y,m,d){ok(+y,+m,+d);});
  eat(new RegExp('(?:^|\\D)(\\d{1,2})'+sp+'(\\d{1,2})'+sp+'(20\\d\\d)(?!\\d)','g'),function(_,d,m,y){ok(+y,+m,+d);});
  eat(/(?:^|\D)(\d{1,2})\s*[.\/\-]\s*(\d{1,2})\s*[.\/\-]\s*(\d\d)(?!\d)/g,function(_,d,m,y){ok(+y,+m,+d);});
  eat(/(?:^|\D)(\d{1,2})?[ .\/-]*(JAN|FEB|MAR|MRZ|APR|MAY|MAI|JUN|JUL|AUG|SEP|OCT|OKT|NOV|DEC|DEZ)[A-Z]*[ .\/-]*(20\d\d|\d\d)(?!\d)/g,function(_,d,m,y){ok(+y,MON[m],+(d||0));});
  eat(/(?:^|\D)(0?[1-9]|1[0-2])\s*[.\/\-]\s*(20\d\d)(?!\d)/g,function(_,m,y){ok(+y,+m,0);});
  if(!out.length) eat(/(?:MHD|EXP|BIS|BEST|BEFORE|END)[^#\d]{0,12}(0[1-9]|1[0-2])\s*[.\/\-]\s*(\d\d)(?!\d)/g,function(_,m,y){ok(+y,+m,0);});
  return out.sort().pop()||'';
}
function prep(src,sx,sy,sw,sh,mode){ var W=mode%3===2?760:1100, k=W/sw, c=document.createElement('canvas'); c.width=W; c.height=Math.round(sh*k); var g=c.getContext('2d',{willReadFrequently:true}); if(mode%3===1) g.filter='blur(2px)'; g.drawImage(src,sx,sy,sw,sh,0,0,c.width,c.height);
  var im=g.getImageData(0,0,c.width,c.height), d=im.data, n=d.length, hist=new Uint32Array(256), i, y; for(i=0;i<n;i+=4){ y=(d[i]*77+d[i+1]*150+d[i+2]*29)>>8; d[i]=y; hist[y]++; }
  var tot=n/4, lo=0, hi=255, a=0; while(lo<254&&(a+=hist[lo])<tot*.01) lo++; a=0; while(hi>lo+1&&(a+=hist[hi])<tot*.01) hi--;
  a=0; var med=0; while((a+=hist[med])<tot/2) med++; var inv=med<(lo+hi)/2; /* helle Schrift auf dunklem Grund */
  for(i=0;i<n;i+=4){ y=Math.max(0,Math.min(255,(d[i]-lo)*255/(hi-lo))); if(inv) y=255-y; d[i]=d[i+1]=d[i+2]=y; } g.putImageData(im,0,0); return c; }
async function readDate(src,sx,sy,sw,sh,mode){ var w=await ocr(), r=await w.recognize(prep(src,sx,sy,sw,sh,mode)); return parseExp(r.data.text); }
Lager.parseExp=parseExp; Lager._t={fromText:function(x){return fromText(x);},fromRows:function(x){return fromRows(x);},meta:function(x){return meta(x);},score:function(a,b){return score(norm(a),norm(b));}};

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
  var l=it.lots.find(function(x){return x.exp===firstExp(it);}), exp=l.exp; l.q--; touch(it); scanCount(it.id,1); beep(); var old=exp&&exp<localDay();
  outMsg((old?L('soldExp')+' ('+dDe(exp)+')\n':'✓ ')+(it.name||code)+'\n'+L('sold').replace('{n}',qty(it)),function(){ addLot(it,exp,1); touch(it); scanCount(it.id,-1); outMsg('↩ '+(it.name||code)+': '+qty(it)); },old); }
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

/* ---------- Kassenbericht: Verkäufe vom Bestand abziehen (Foto, Datei, App-Rechnung, Hand) ---------- */
Object.assign(X,{
 rep:['🧾 تقرير مبيعات الكاشير','🧾 Kassenbericht einlesen','🧾 Read till sales report','🧾 Leer informe de caja','🧾 Kasa satış raporunu oku','🧾 خواندن گزارش فروش صندوق','🧾 د صندوق د پلور راپور لوستل','🧾 कैश बिक्री रिपोर्ट पढ़ें','🧾 Đọc báo cáo bán hàng'],
 rHint:['يقرأ البرنامج المنتجات المباعة وكمياتها، ثم تراجعها أنت وتُخصم من المخزون. اختر تقريراً فيه أسماء المنتجات أو الباركود والكميات (Artikelbericht).','Die App liest verkaufte Artikel und Mengen. Sie prüfen, dann wird abgebucht. Nötig ist ein Bericht mit Artikeln und Mengen (Artikelbericht).','The app reads sold items and quantities; you check, then stock is reduced. Use a report listing items and quantities (Artikelbericht).','La app lee artículos y cantidades vendidas; tú revisas y se descuenta. Usa un informe con artículos y cantidades (Artikelbericht).','Uygulama satılan ürün ve adetleri okur; siz kontrol edersiniz, sonra stoktan düşülür. Ürün ve adet içeren rapor gerekir (Artikelbericht).','برنامه محصولات فروخته‌شده و تعداد را می‌خواند؛ شما بررسی می‌کنید و از انبار کم می‌شود. گزارشی با نام محصول و تعداد لازم است (Artikelbericht).','پروګرام پلورل شوي محصولات او شمېر لولي؛ تاسو یې ګورئ، بیا له ګودامه کمېږي. داسې راپور پکار دی چې محصول او شمېر ولري (Artikelbericht).','ऐप बिके उत्पाद और मात्रा पढ़ता है; आप जाँचें, फिर स्टॉक घटता है। उत्पाद और मात्रा वाली रिपोर्ट चाहिए (Artikelbericht).','Ứng dụng đọc sản phẩm và số lượng đã bán; bạn kiểm tra rồi trừ kho. Cần báo cáo có tên hàng và số lượng (Artikelbericht).'],
 rCam:['📷 صوّر التقرير','📷 Bericht fotografieren','📷 Photograph report','📷 Fotografiar informe','📷 Raporu fotoğrafla','📷 عکس از گزارش','📷 د راپور عکس','📷 रिपोर्ट की फ़ोटो','📷 Chụp báo cáo'],
 rFile:['📁 ملف (صورة، PDF، Excel، CSV)','📁 Datei (Bild, PDF, Excel, CSV)','📁 File (image, PDF, Excel, CSV)','📁 Archivo (imagen, PDF, Excel, CSV)','📁 Dosya (resim, PDF, Excel, CSV)','📁 فایل (عکس، PDF، Excel، CSV)','📁 فایل (عکس، PDF، Excel، CSV)','📁 फ़ाइल (चित्र, PDF, Excel, CSV)','📁 Tệp (ảnh, PDF, Excel, CSV)'],
 rMan:['✍️ يدوياً','✍️ Von Hand','✍️ By hand','✍️ A mano','✍️ Elle','✍️ دستی','✍️ په لاس','✍️ हाथ से','✍️ Thủ công'],
 rInv:['🧾 من فواتير البرنامج','🧾 Aus App-Rechnungen','🧾 From app invoices','🧾 De facturas de la app','🧾 Uygulama faturalarından','🧾 از فاکتورهای برنامه','🧾 د پروګرام له بلونو','🧾 ऐप के बिलों से','🧾 Từ hóa đơn trong app'],
 rRead:['⏳ أقرأ التقرير…','⏳ Bericht wird gelesen…','⏳ Reading the report…','⏳ Leyendo el informe…','⏳ Rapor okunuyor…','⏳ در حال خواندن گزارش…','⏳ راپور لوستل کېږي…','⏳ रिपोर्ट पढ़ी जा रही है…','⏳ Đang đọc báo cáo…'],
 rNone:['لم أجد منتجات وكميات. صوّر التقرير أقرب وبإضاءة جيدة، أو أدخلها يدوياً.','Keine Artikel gefunden. Bitte näher und heller fotografieren oder von Hand eingeben.','No items found. Photograph closer with good light, or enter by hand.','No se encontraron artículos. Fotografía más cerca o introdúcelos a mano.','Ürün bulunamadı. Daha yakından ve aydınlık çekin veya elle girin.','محصولی یافت نشد. نزدیک‌تر و با نور بهتر عکس بگیرید یا دستی وارد کنید.','محصول ونه موندل شو. نږدې او په ښه رڼا کې عکس واخلئ یا په لاس یې ولیکئ.','कोई उत्पाद नहीं मिला। पास से, अच्छी रोशनी में फ़ोटो लें या हाथ से भरें।','Không tìm thấy hàng. Chụp gần và sáng hơn, hoặc nhập tay.'],
 rBad:['لا أستطيع قراءة هذا الملف. احفظه بصيغة xlsx أو CSV أو PDF.','Datei nicht lesbar. Bitte als xlsx, CSV oder PDF speichern.','Cannot read this file. Save it as xlsx, CSV or PDF.','No se puede leer. Guárdalo como xlsx, CSV o PDF.','Dosya okunamadı. xlsx, CSV veya PDF olarak kaydedin.','فایل خوانده نشد. با xlsx، CSV یا PDF ذخیره کنید.','فایل ونه لوستل شو. د xlsx، CSV یا PDF په بڼه یې خوندي کړئ.','फ़ाइल नहीं पढ़ी गई। xlsx, CSV या PDF में सहेजें।','Không đọc được tệp. Hãy lưu dạng xlsx, CSV hoặc PDF.'],
 rDate:['تاريخ البيع','Verkaufsdatum','Sales date','Fecha de venta','Satış tarihi','تاریخ فروش','د پلور نېټه','बिक्री तिथि','Ngày bán'],
 rNo:['رقم التقرير (Z-Nr)','Berichts-/Z-Nr.','Report no. (Z)','N.º de informe (Z)','Rapor no (Z)','شماره گزارش (Z)','د راپور شمېره (Z)','रिपोर्ट नं. (Z)','Số báo cáo (Z)'],
 rPick:['اختر المنتج','Produkt wählen','Choose product','Elegir producto','Ürün seç','انتخاب محصول','محصول وټاکئ','उत्पाद चुनें','Chọn sản phẩm'],
 rAdd:['+ سطر','+ Zeile','+ Line','+ Línea','+ Satır','+ سطر','+ کرښه','+ पंक्ति','+ Dòng'],
 rUnk:['{n} سطر بلا منتج معروف. لن يُخصم حتى تختار المنتج.','{n} Zeilen ohne Produkt – werden nicht abgebucht, bis Sie eines wählen.','{n} lines without a product – not deducted until you choose one.','{n} líneas sin producto: no se descuentan hasta elegirlo.','{n} satırın ürünü belli değil – seçene kadar düşülmez.','{n} سطر بدون محصول؛ تا انتخاب نکنید کم نمی‌شود.','{n} کرښې پرته له محصوله؛ تر ټاکلو نه کمېږي.','{n} पंक्तियाँ बिना उत्पाद – चुनने तक नहीं घटेंगी।','{n} dòng chưa rõ sản phẩm – chưa trừ cho đến khi bạn chọn.'],
 rHave:['المتوفر {n} فقط','Nur {n} vorhanden','Only {n} in stock','Solo hay {n}','Yalnız {n} var','فقط {n} موجود است','یوازې {n} شته','केवल {n} उपलब्ध','Chỉ còn {n}'],
 rSure:['تأكد من المنتج والكمية','Produkt und Menge prüfen','Check product and quantity','Comprobar producto y cantidad','Ürün ve adedi kontrol edin','محصول و تعداد را بررسی کنید','محصول او شمېر وګورئ','उत्पाद और मात्रा जाँचें','Kiểm tra sản phẩm và số lượng'],
 rDo:['اخصم {n} قطعة من المخزون','{n} Stück abbuchen','Deduct {n} items','Descontar {n} unidades','{n} adedi stoktan düş','کم کردن {n} عدد از انبار','{n} دانې له ګودامه کمې کړئ','स्टॉक से {n} घटाएँ','Trừ {n} khỏi kho'],
 rVal:['قيمتها بسعر الشراء','Wert zum Einkaufspreis','Value at cost','Valor a coste','Maliyet değeri','ارزش به قیمت خرید','ارزښت په پېر بیه','खरीद मूल्य','Giá vốn'],
 rDone:['✓ خُصمت {n} قطعة','✓ {n} Stück abgebucht','✓ {n} deducted','✓ {n} descontadas','✓ {n} adet düşüldü','✓ {n} عدد کم شد','✓ {n} دانې کمې شوې','✓ {n} घटाए गए','✓ Đã trừ {n}'],
 rLog:['آخر التقارير','Letzte Berichte','Recent reports','Últimos informes','Son raporlar','آخرین گزارش‌ها','وروستي راپورونه','हाल की रिपोर्टें','Báo cáo gần đây'],
 rUndone:['أُلغي','Rückgängig gemacht','Undone','Deshecho','Geri alındı','لغو شد','لغوه شو','रद्द','Đã hoàn tác'],
 rUndoQ:['إلغاء هذا التقرير وإعادة الكميات إلى المخزون؟','Bericht rückgängig machen und Mengen zurückbuchen?','Undo this report and return quantities?','¿Deshacer y devolver las cantidades?','Rapor geri alınsın, adetler stoğa dönsün mü?','گزارش لغو و تعداد به انبار برگردد؟','راپور لغوه او شمېر بېرته ګودام ته؟','रिपोर्ट रद्द कर मात्रा लौटाएँ?','Hoàn tác và trả lại số lượng?'],
 rNoBook:['هذا ينقص المخزون فقط. سجّل مبلغ المبيعات في «المساعد المحاسبي ← مبيعات اليوم».','Ändert nur den Bestand. Den Umsatz buchen Sie unter „Assistent → Tageseinnahmen“.','Changes stock only. Record the takings under “Assistant → Daily takings”.','Solo cambia el stock. Registra los ingresos en “Assistant → Daily takings”.','Yalnız stoğu değiştirir. Ciroyu “Asistan → Günlük satış”ta kaydedin.','فقط موجودی را تغییر می‌دهد. مبلغ فروش را جداگانه ثبت کنید.','یوازې ګودام بدلوي. د پلور مبلغ جلا ثبت کړئ.','केवल स्टॉक बदलता है। बिक्री राशि अलग दर्ज करें।','Chỉ đổi tồn kho. Doanh thu ghi ở “Trợ lý → Doanh thu ngày”.'],
 dT:['⚠️ انتبه: قد تكون العملية مكررة','⚠️ Achtung: möglicherweise doppelt','⚠️ Warning: possible duplicate','⚠️ Atención: posible duplicado','⚠️ Dikkat: tekrar olabilir','⚠️ توجه: احتمال تکرار','⚠️ پام: ښايي تکرار وي','⚠️ ध्यान दें: दोहराव हो सकता है','⚠️ Chú ý: có thể bị trùng'],
 dFile:['هذا الملف نفسه خُصم من قبل: {d}','Genau diese Datei wurde schon abgebucht: {d}','This exact file was already deducted: {d}','Este mismo archivo ya se descontó: {d}','Bu dosya zaten düşüldü: {d}','همین فایل قبلاً کم شده: {d}','همدا فایل مخکې کم شوی: {d}','यही फ़ाइल पहले घट चुकी है: {d}','Tệp này đã được trừ: {d}'],
 dNo:['التقرير رقم {x} خُصم من قبل: {d}','Bericht Nr. {x} wurde schon abgebucht: {d}','Report no. {x} was already deducted: {d}','El informe n.º {x} ya se descontó: {d}','{x} no\'lu rapor zaten düşüldü: {d}','گزارش شماره {x} قبلاً کم شده: {d}','راپور {x} مخکې کم شوی: {d}','रिपोर्ट {x} पहले घट चुकी है: {d}','Báo cáo số {x} đã được trừ: {d}'],
 dSame:['تقرير بنفس المنتجات والكميات خُصم من قبل: {d}','Bericht mit gleichen Artikeln und Mengen wurde schon abgebucht: {d}','A report with the same items was already deducted: {d}','Ya se descontó un informe con los mismos artículos: {d}','Aynı ürünlü rapor zaten düşüldü: {d}','گزارشی با همین محصولات قبلاً کم شده: {d}','د همدې محصولاتو راپور مخکې کم شوی: {d}','इन्हीं उत्पादों की रिपोर्ट घट चुकी है: {d}','Báo cáo cùng sản phẩm đã được trừ: {d}'],
 dDay:['سجّلت تقريراً آخر لنفس اليوم: {d}','Für diesen Tag gibt es schon einen Bericht: {d}','There is already a report for this day: {d}','Ya hay un informe de ese día: {d}','Bu gün için zaten rapor var: {d}','برای این روز گزارش دیگری هست: {d}','د دې ورځې بل راپور شته: {d}','इस दिन की रिपोर्ट पहले से है: {d}','Đã có báo cáo cho ngày này: {d}'],
 dScan:['خصمت {n} قطعة من هذه المنتجات بالكاميرا في نفس اليوم. قد تُخصم مرتين.','{n} Stück dieser Artikel wurden am selben Tag schon per Kamera ausgebucht.','{n} of these items were already scanned out that day.','{n} unidades ya se descontaron ese día con la cámara.','Bu ürünlerden {n} adet o gün kamerayla düşüldü.','{n} عدد از این‌ها همان روز با دوربین کم شده.','{n} دانې په همدې ورځ د کامرې له لارې کمې شوې.','इनमें से {n} उसी दिन कैमरे से घटाए गए थे।','{n} món này đã được quét trừ trong ngày.'],
 dLine:['منتج مكرر في هذا التقرير: {x}. سيُجمع. تأكد أن الصور لا تتداخل.','Mehrfach im Bericht: {x}. Wird addiert – prüfen, ob sich Fotos überlappen.','Repeated in this report: {x}. Quantities are added – check photos do not overlap.','Repetido: {x}. Se sumará; comprueba que las fotos no se solapen.','Raporda tekrar: {x}. Toplanır – fotoğraflar çakışmasın.','تکراری در گزارش: {x}. جمع می‌شود؛ عکس‌ها هم‌پوشانی نداشته باشند.','په راپور کې تکرار: {x}. جمع کېږي.','रिपोर्ट में दोहराव: {x}. जोड़ा जाएगा।','Lặp trong báo cáo: {x}. Sẽ cộng dồn – kiểm tra ảnh chồng nhau.'],
 dOk:['راجعت الأمر، وهذه عملية جديدة. اخصم رغم التنبيه.','Geprüft – das ist ein neuer Vorgang. Trotzdem abbuchen.','I checked – this is new. Deduct anyway.','Revisado: es nuevo. Descontar igualmente.','Kontrol ettim – bu yeni. Yine de düş.','بررسی کردم؛ عملیات جدید است. کم شود.','ومې کتل؛ دا نوې ده. کم یې کړئ.','जाँच लिया – यह नया है। फिर भी घटाएँ।','Đã kiểm tra – đây là lần mới. Vẫn trừ.'],
 stVal:['قيمة المخزون بسعر الشراء','Warenwert zu Einkaufspreisen','Stock value at cost','Valor del stock a coste','Maliyetle stok değeri','ارزش انبار به قیمت خرید','د ګودام ارزښت','स्टॉक मूल्य (खरीद)','Giá trị kho (giá vốn)']
});
var LKEY='sonne-lager-rep-v1', DKEY='sonne-lager-scan-v1', reps=[];
function loadReps(){ try{ var p=JSON.parse(localStorage.getItem(LKEY)||'[]'); reps=Array.isArray(p)?p:[]; }catch(e){ reps=[]; } } loadReps();
function writeReps(){ reps.sort(function(a,b){return a.ts-b.ts;}); reps=reps.slice(-300); try{ localStorage.setItem(LKEY,JSON.stringify(reps)); return true; }catch(e){ toast(L('full')); return false; } }
function mergeReps(arr){ if(!Array.isArray(arr)) return; var ch=0; arr.forEach(function(r){ if(!r||typeof r.id!=='string'||!Array.isArray(r.lines)) return; var m=reps.find(function(x){return x.id===r.id;}); if(!m){ reps.push({id:r.id.slice(0,40),ts:+r.ts||0,date:String(r.date||'').slice(0,10),no:String(r.no||'').slice(0,20),hash:String(r.hash||'').slice(0,80),src:String(r.src||''),n:+r.n||0,undone:r.undone?1:0,lines:r.lines.map(function(l){return {id:String(l.id),name:String(l.name||''),q:+l.q||0,lots:(Array.isArray(l.lots)?l.lots:[]).map(function(z){return [String(z[0]||''),+z[1]||0];})};})}); ch=1; } else if(r.undone&&!m.undone){ m.undone=1; ch=1; } }); if(ch) writeReps(); }
function scanCount(id,d){ try{ var o=JSON.parse(localStorage.getItem(DKEY)||'{}'), k=localDay(); if(d){ o[k]=o[k]||{}; o[k][id]=Math.max(0,(o[k][id]||0)+d); Object.keys(o).sort().slice(0,-40).forEach(function(x){delete o[x];}); localStorage.setItem(DKEY,JSON.stringify(o)); } return o; }catch(e){ return {}; } }

/* Zeilen erkennen */
var SKIPW=/^(summe|gesamt|total|zwischensumme|netto|brutto|kassenbon|m[wu]{1,3}st|ust|steuer|umsatz|bar\b|ec\b|karte|kartenzahlung|girocard|visa|mastercard|gegeben|r[uü]ckgeld|rueckgeld|zahlung|datum|uhrzeit|zeit|kasse\b|kassier|bediener|filiale|bericht|artikelbericht|warengruppe|tagesbericht|z-?bon|z-?bericht|z-?nr|bon-?nr|beleg|rechnung|tse|signatur|transaktion|seriennr|tel\b|telefon|www|str\b|seite|pos\b|menge|anzahl|artikel\b|bezeichnung|rabatt|pfand|leergut|trinkgeld|vielen dank|danke|st\.?-?nr|steuernr|ust-?id|kunden|posten|storno\b|anfangsbestand|endbestand|entnahme|einlage)/i;
function eanOk(c){ if(!/^\d{8}$|^\d{12,13}$/.test(c)) return false; var d=c.split('').map(Number), k=d.pop(), s=0; d.reverse().forEach(function(x,i){ s+=x*(i%2?1:3); }); return (10-s%10)%10===k; }
var UNIT='(?:l|lt|ltr|liter|ml|cl|g|gr|kg|mg|cm|mm|m|%|er|w|v)';
function pLine(raw){
  var s=String(raw).replace(/[|_;\t]+/g,' ').replace(/\s+/g,' ').trim(), code='', q=null, price=false, m;
  if(s.length<2) return null;
  s=s.replace(/\b0,(20|25|33|50|75)[1I](?![\w,.])/g,'0,$1l').replace(/\d{1,2}\.\d{1,2}\.\d{2,4}|\d{4}-\d{2}-\d{2}|\b\d{1,2}:\d{2}(:\d{2})?\b/g,' ').trim();
  if(SKIPW.test(s.replace(/^[^A-Za-zÄÖÜäöü؀-ۿ]+/,''))) return null;
  s=s.replace(/\d{8,13}/g,function(c){ if(!code&&eanOk(c)){ code=normCode(c); return ' '; } return c; }).trim();
  if((m=/^(-?\d{1,4})\s*(?:x|×|\*)\s*(?=[^\d]|\d)/i.exec(s))&&!new RegExp('^\\d+\\s*x\\s*\\d+[.,]?\\d*\\s*'+UNIT+'\\b','i').test(s)){ q=+m[1]; s=s.slice(m[0].length); }
  else if((m=/(?:^|\s)(-?\d{1,4})(?:[.,]0{1,3})?\s*(?:stk|stck|stück|stueck|st|pcs|قطعة|قطع|adet)\.?(?=\s|$|[x×*@])\s*(?:[x×*@à](?=\s|\d))?/i.exec(s))){ q=+m[1]; s=s.replace(m[0],' '); }
  else if((m=/(?:^|\s)(-?\d{1,4})\s*[x×*]\s*(?=\d{1,5}[.,]\d{2}(?!\d))/i.exec(s))){ q=+m[1]; s=s.replace(m[0],' '); }
  else if((m=/(?:^|\s)(-?\d{1,4})[.,]0{3}(?!\d)/.exec(s))){ q=+m[1]; s=s.replace(m[0],' '); }
  else if((m=/(?:^|\s)(-?\d{1,3}[.,]\d{3})\s*(?:kg)?(?!\d)/.exec(s))){ q=parseFloat(m[1].replace(',','.')); s=s.replace(m[0],' '); }
  s=s.replace(new RegExp('(^|\\s)-?\\d{1,5}[.,]\\d{2}(?![\\d])(\\s*(?:€|EUR))?(?!\\s*'+UNIT+'\\b)(\\s+[AB12](?=\\s|$))?','gi'),function(){ price=true; return ' '; }).replace(/€|EUR\b/gi,' ').replace(/\s+/g,' ').trim();
  var tk=s.split(' ').filter(Boolean), isI=function(x){return /^-?\d{1,4}$/.test(x);}, isU=function(x){return x&&new RegExp('^'+UNIT+'\\.?$','i').test(x);};
  if(q===null&&tk.length){ if(isI(tk[tk.length-1])&&tk.length>1){ q=+tk.pop(); } else if(isI(tk[0])&&!isU(tk[1])&&tk.length>1&&(price||code)&&+tk[0]<=999&&tk[0][0]!=='0'){ q=+tk.shift(); } }
  while(tk.length>1&&/^\d{1,6}$/.test(tk[0])&&!isU(tk[1])) tk.shift();
  var name=tk.join(' ').replace(/^[^\p{L}\d]+|[^\p{L}\d%)]+$/gu,'').trim(), let3=(name.match(/\p{L}/gu)||[]).length>=3;
  if(!let3&&!code) return q!==null?{only:q}:null;
  if(q===null&&!price&&!code) return null;
  return {t:let3?name:code,code:code,q:q===null?1:q,guess:q===null}; }
function fromText(txt){ var o=[]; String(txt).split(/\r?\n/).forEach(function(l){ var r=pLine(l); if(!r) return; if(r.only!==undefined){ var p=o[o.length-1]; if(p&&p.guess){ p.q=r.only; p.guess=false; } return; } o.push(r); }); return o; }
function fromRows(rows){ var hq=/^(menge|anzahl|st(ü|ue|u)ck(zahl)?|stk|qty|quantity|verkauft.*|verkaufte menge|absatz|الكمية|كمية|adet|miktar|số lượng|cantidad)\b/i, hn=/(bezeichnung|artikelname|artikeltext|produkt|^artikel$|^name$|^item|product|المنتج|منتج|الصنف|المادة|ürün|sản phẩm|producto)/i, hc=/(ean|gtin|barcode|باركود|barkod|^plu$)/i;
  for(var i=0;i<Math.min(15,rows.length);i++){ var r=rows[i].map(function(x){return String(x==null?'':x).trim();}), a=r.findIndex(function(x){return hq.test(x);}), b=r.findIndex(function(x){return hn.test(x);}), c=r.findIndex(function(x){return hc.test(x);});
    if(a>=0&&(b>=0||c>=0)) return rows.slice(i+1).map(function(w){ var n=b>=0?String(w[b]==null?'':w[b]).trim():'', cd=c>=0?String(w[c]==null?'':w[c]).replace(/\D/g,''):'', q=typeof w[a]==='number'?w[a]:parseNum(w[a]); cd=eanOk(cd)?normCode(cd):''; if((!n&&!cd)||!isFinite(q)||!q||SKIPW.test(n)) return null; return {t:n||cd,code:cd,q:q}; }).filter(Boolean); }
  return fromText(rows.map(function(r){return r.join('  ');}).join('\n')); }
function meta(txt){ var o={date:'',no:''}, m, re=/(\d{1,2})\.(\d{1,2})\.(20\d\d|\d\d)(?!\d)/g, td=localDay(); while((m=re.exec(txt))){ var y=+m[3]<100?2000+ +m[3]:+m[3], d=y+'-'+m[2].padStart(2,'0')+'-'+m[1].padStart(2,'0'); if(+m[2]>=1&&+m[2]<=12&&+m[1]>=1&&+m[1]<=31&&d<=td&&d>=localDay(-400)&&d>o.date) o.date=d; }
  if(!o.date&&(m=/(20\d\d)-(\d\d)-(\d\d)/.exec(txt))&&m[0]<=td) o.date=m[0];
  if((m=/(?:\bZ-?\s?(?:Nr|Bon|Bericht|Abschlag|Z(?:ä|a|ae)hler)?|Bericht(?:s)?-?\s?(?:Nr|Nummer)|Bon-?\s?Nr|Beleg-?\s?Nr|Rechnungs?-?\s?(?:Nr|Nummer)|Abschluss-?\s?Nr)\s*\.?\s*(?:Nr\.?)?\s*[:#]?\s*(\d{1,10})\b(?![.,]\d)/i.exec(txt))&&+m[1]) o.no=m[1].replace(/^0+/,''); return o; }

/* Dateien lesen */
async function sha(bufs){ var n=bufs.reduce(function(a,b){return a+b.byteLength;},0), u=new Uint8Array(n), o=0; bufs.forEach(function(b){ u.set(new Uint8Array(b),o); o+=b.byteLength; }); var d=await crypto.subtle.digest('SHA-256',u); return [...new Uint8Array(d)].map(function(x){return x.toString(16).padStart(2,'0');}).join(''); }
function docPrep(src,w,h){ var W=Math.max(1000,Math.min(1900,w<1000?w*2:w)), k=W/w, H=Math.min(6000,Math.round(h*k)), c=document.createElement('canvas'), g=c.getContext('2d',{willReadFrequently:true}); c.width=W; c.height=H; g.drawImage(src,0,0,W,H);
  var s=document.createElement('canvas'), sw=Math.max(8,Math.round(W/40)), sh=Math.max(8,Math.round(H/40)); s.width=sw; s.height=sh; s.getContext('2d').drawImage(c,0,0,sw,sh);
  var b=document.createElement('canvas'); b.width=W; b.height=H; var bg=b.getContext('2d',{willReadFrequently:true}); bg.imageSmoothingEnabled=true; bg.drawImage(s,0,0,W,H);
  var I=g.getImageData(0,0,W,H), B=bg.getImageData(0,0,W,H).data, d=I.data; for(var i=0;i<d.length;i+=4){ var y=(d[i]*77+d[i+1]*150+d[i+2]*29)>>8, z=(B[i]*77+B[i+1]*150+B[i+2]*29)>>8, v=Math.min(255,y/Math.max(30,z)*215); d[i]=d[i+1]=d[i+2]=v; } g.putImageData(I,0,0); return c; }
var rw=null; async function ocrDoc(cv){ if(!rw){ await js(BASE+'tesseract.min.js'); rw=await Tesseract.createWorker('eng',1,{workerPath:BASE+'worker.min.js',corePath:BASE+'tesseract-core-simd-lstm.wasm.js',langPath:BASE.replace(/\/$/,''),workerBlobURL:false,gzip:true}); await rw.setParameters({tessedit_pageseg_mode:'4',preserve_interword_spaces:'1'}); } return (await rw.recognize(cv)).data.text; }
function ocrEnd(){ var w=rw; rw=null; if(w) w.terminate().catch(function(){}); }
async function imgText(blob){ var u=URL.createObjectURL(blob), im=new Image(); try{ await new Promise(function(a,b){im.onload=a;im.onerror=b;im.src=u;}); return await ocrDoc(docPrep(im,im.naturalWidth,im.naturalHeight)); } finally{ URL.revokeObjectURL(u); } }
async function pdfText(buf){ var P=await import(BASE+'pdf.min.js'); P.GlobalWorkerOptions.workerSrc=BASE+'pdf.worker.min.js'; var doc=await P.getDocument({data:new Uint8Array(buf.slice(0)),isEvalSupported:false}).promise, out='';
  for(var i=1;i<=Math.min(20,doc.numPages);i++){ var pg=await doc.getPage(i), tc=await pg.getTextContent(), ls=[]; tc.items.forEach(function(x){ if(!x.str.trim()) return; var y=x.transform[5], l=ls.find(function(z){return Math.abs(z.y-y)<3;}); if(!l) ls.push(l={y:y,w:[]}); l.w.push([x.transform[4],x.str]); });
    var tx=ls.sort(function(a,b){return b.y-a.y;}).map(function(l){return l.w.sort(function(a,b){return a[0]-b[0];}).map(function(w){return w[1];}).join('  ');}).join('\n');
    if(tx.replace(/\s/g,'').length<30){ var vp=pg.getViewport({scale:2.2}), c=document.createElement('canvas'); c.width=vp.width; c.height=vp.height; await pg.render({canvasContext:c.getContext('2d'),viewport:vp}).promise; tx=await ocrDoc(docPrep(c,c.width,c.height)); } out+=tx+'\n'; }
  doc.destroy(); return out; }
async function unzip(buf,want){ var dv=new DataView(buf), n=buf.byteLength, e=n-22; while(e>=0&&dv.getUint32(e,true)!==0x06054b50) e--; if(e<0) throw new Error('zip'); var cnt=dv.getUint16(e+10,true), p=dv.getUint32(e+16,true), td=new TextDecoder(), out={};
  for(var i=0;i<cnt;i++){ var me=dv.getUint16(p+10,true), cs=dv.getUint32(p+20,true), nl=dv.getUint16(p+28,true), xl=dv.getUint16(p+30,true), cl=dv.getUint16(p+32,true), lo=dv.getUint32(p+42,true), nm=td.decode(new Uint8Array(buf,p+46,nl)); if(want.test(nm)){ var st=lo+30+dv.getUint16(lo+26,true)+dv.getUint16(lo+28,true), u8=new Uint8Array(buf,st,cs); if(me===8) u8=new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()); out[nm]=td.decode(u8); } p+=46+nl+xl+cl; } return out; }
async function xlsxRows(buf){ var f=await unzip(buf,/^xl\/(sharedStrings\.xml|worksheets\/sheet\d+\.xml)$/), X1=function(s){return new DOMParser().parseFromString(s,'application/xml');}, el=function(n,t){return [...n.getElementsByTagNameNS('*',t)];}, ss=f['xl/sharedStrings.xml']?el(X1(f['xl/sharedStrings.xml']),'si').map(function(x){return el(x,'t').map(function(t){return t.textContent;}).join('');}):[], rows=[];
  Object.keys(f).filter(function(k){return /sheet\d+/.test(k);}).sort(function(a,b){return +a.match(/\d+/)-+b.match(/\d+/);}).slice(0,1).forEach(function(k){ el(X1(f[k]),'row').forEach(function(r){ var o=[]; el(r,'c').forEach(function(c){ var m=/^([A-Z]+)/.exec(c.getAttribute('r')||''), i=m?m[1].split('').reduce(function(a,ch){return a*26+ch.charCodeAt(0)-64;},0)-1:o.length, v=el(c,'v')[0], ty=c.getAttribute('t'); while(o.length<i) o.push(''); o[i]=ty==='s'?ss[+v.textContent]:ty==='inlineStr'?el(c,'t').map(function(t){return t.textContent;}).join(''):v?(isNaN(+v.textContent)?v.textContent:+v.textContent):''; }); rows.push(o); }); }); return rows; }
async function readRep(files){ var bufs=[], lines=[], txt=''; for(var i=0;i<files.length;i++){ var f=files[i], nm=(f.name||'').toLowerCase(), ty=f.type||'', buf=await f.arrayBuffer(); bufs.push(buf);
    if(/^image\//.test(ty)||/\.(jpe?g|png|webp|heic)$/.test(nm)){ var a=await imgText(f); txt+=a+'\n'; lines=lines.concat(fromText(a)); }
    else if(ty==='application/pdf'||/\.pdf$/.test(nm)){ var b=await pdfText(buf); txt+=b+'\n'; lines=lines.concat(fromText(b)); }
    else if(/\.xlsx$/.test(nm)){ var r=await xlsxRows(buf); txt+=r.slice(0,20).map(function(x){return x.join(' ');}).join('\n')+'\n'; lines=lines.concat(fromRows(r)); }
    else if(/\.(csv|txt|tsv)$/.test(nm)||/^text\//.test(ty)){ var s=new TextDecoder('utf-8').decode(buf); if(s.includes('�')) s=new TextDecoder('windows-1252').decode(buf); txt+=s.slice(0,3000)+'\n'; var rows=parseCsvText(s); lines=lines.concat(rows.some(function(x){return x.length>1;})?fromRows(rows):fromText(s)); }
    else throw new Error('type'); }
  return {lines:lines,meta:meta(txt),hash:await sha(bufs)}; }

/* Zuordnung zu Produkten */
function norm(s){ return String(s||'').toLowerCase().replace(/ä/g,'a').replace(/ö/g,'o').replace(/ü/g,'u').replace(/ß/g,'ss').replace(/,/g,'.').replace(/[^\p{L}\p{N}. ]/gu,' ').replace(/\s+/g,' ').trim(); }
function sizeOf(s){ var m=/(\d+(?:\.\d+)?)\s*(l|ltr|liter|ml|cl|g|gr|kg|غ|كغ|ل|مل)(?![\p{L}])/u.exec(s); if(!m) return 0; var v=+m[1], u=m[2]; return /^(l|ltr|liter|kg|ل|كغ)$/.test(u)?v*1000:u==='cl'?v*10:v; }
function dice(a,b){ a=a.replace(/ /g,''); b=b.replace(/ /g,''); if(a===b) return 1; if(a.length<2||b.length<2) return 0; var m={}, n=0; for(var i=0;i<a.length-1;i++){ var k=a.substr(i,2); m[k]=(m[k]||0)+1; } for(i=0;i<b.length-1;i++){ k=b.substr(i,2); if(m[k]>0){ m[k]--; n++; } } return 2*n/(a.length+b.length-2); }
function score(a,b){ if(!a||!b) return 0; var s=dice(a,b), x=a.split(' '), y=b.split(' '), sh=x.length<=y.length?x:y, lg=sh===x?y:x; if(sh.join('').length>=5&&sh.every(function(t){return lg.includes(t);})) s=Math.max(s,.82); var p=sizeOf(a), q=sizeOf(b); if(p&&q&&Math.abs(p-q)>1) s=Math.min(s,s>=.75?.65:.5); return s; }
function match(l){ if(l.code){ var c=byCode(l.code); if(c) return {it:c,sc:1}; } var n=norm(l.t), best=null, sc=0, sec=0; live().forEach(function(i){ var s=Math.max(score(n,norm(i.name)),...(i.al||[]).map(function(a){return a===n?1:score(n,a)*.98;})); if(s>sc){ sec=sc; sc=s; best=i; } else if(s>sec) sec=s; }); if(!best||sc<.62) return {it:null,sc:0}; if(sc<1&&sc-sec<.06) sc=Math.min(sc,.7+.1*(sc>=.82)); return {it:best,sc:sc}; }

/* Ansicht */
var CSS1=document.createElement('style'); CSS1.textContent='body:has(#modal.on) .fab{display:none}.rp{display:flex;align-items:center;gap:8px;padding:8px;border:1px solid var(--line);border-inline-start:5px solid var(--ok);border-radius:10px;margin-bottom:7px}.rp.sun{border-inline-start-color:var(--sun)}.rp.bad{border-inline-start-color:var(--bad)}.rp.off{opacity:.55}.rp>input[type=checkbox]{width:22px;height:22px;flex:none}.rp .rn{flex:1;min-width:0}.rp small{display:block;color:var(--muted);overflow-wrap:anywhere}.rp .rn button{all:unset;cursor:pointer;font-weight:600;overflow-wrap:anywhere}.rp em{display:block;font-style:normal;font-size:12.5px;color:var(--sun-d)}.rp>input.num{width:64px;flex:none;text-align:center;font-size:16px}#vG:disabled{opacity:.45;cursor:not-allowed}#rpk{position:fixed;inset:0;z-index:80;background:rgba(15,20,35,.5);display:flex;align-items:flex-start;justify-content:center;padding:30px 14px}#rpk>div{background:#fff;border-radius:14px;padding:14px;width:100%;max-width:480px;max-height:84vh;display:flex;flex-direction:column;gap:10px}#rpL{overflow:auto;flex:1}#rpL button{all:unset;box-sizing:border-box;cursor:pointer;display:flex;justify-content:space-between;gap:10px;width:100%;padding:12px 6px;border-bottom:1px solid var(--line)}#rpQ{font-size:16px}'; document.head.appendChild(CSS1);
var R=null;
function openRep(){ if(!canWrite()) return toast(t('errTrial')); R=null;
  var lg=reps.slice(-12).reverse();
  modal('<h2>'+L('rep')+'</h2><p class="sub">'+L('rHint')+'</p><div class="lg-r"><label class="btn p">'+L('rCam')+'<input type="file" id="rC" accept="image/*" capture="environment" hidden></label><label class="btn">'+L('rFile')+'<input type="file" id="rF" accept="image/*,.pdf,.csv,.txt,.tsv,.xlsx,application/pdf,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" multiple hidden></label><button class="btn" id="rM">'+L('rMan')+'</button>'+(S.invoices.some(function(i){return !i.cancelled;})?'<button class="btn" id="rI">'+L('rInv')+'</button>':'')+'</div><div id="rB"></div>'+(lg.length?'<h2 style="margin-top:18px">'+L('rLog')+'</h2>'+lg.map(function(r){return '<div class="lg-i" style="cursor:default"><div class="lg-n"><b class="num">'+dDe(r.date)+(r.no?' · '+esc(r.no):'')+'</b><small>'+esc(new Date(r.ts).toLocaleString('de-DE').slice(0,-3))+'</small></div><span class="num">−'+(+r.n)+'</span>'+(r.undone?'<span class="tag">'+L('rUndone')+'</span>':'<button class="btn s" data-ru="'+esc(r.id)+'">↩ '+L('undo')+'</button>')+'</div>';}).join(''):'')+'<div class="btns" style="margin-top:14px"><button class="btn" onclick="closeModal()">'+t('close')+'</button></div>');
  var go=async function(e){ var fs=[...e.target.files]; e.target.value=''; if(!fs.length) return; var bx=$('#rB'); bx.innerHTML='<div class="note" style="margin-top:12px">'+L('rRead')+'</div>'; document.querySelectorAll('.lg-r>*').forEach(function(x){x.classList.add('busy');});
    try{ var d=await readRep(fs); ocrEnd(); if(!document.body.contains(bx)) return; if(!d.lines.length) throw new Error('none'); start(d.lines,d.meta,d.hash,'f'); }
    catch(x){ ocrEnd(); if(document.body.contains(bx)){ bx.innerHTML='<div class="note bad" style="margin-top:12px">'+L(x.message==='none'?'rNone':'rBad')+'</div>'; document.querySelectorAll('.lg-r>*').forEach(function(y){y.classList.remove('busy');}); } } };
  $('#rC').onchange=go; $('#rF').onchange=go; $('#rM').onclick=function(){ start([],{},'','m'); };
  if($('#rI')) $('#rI').onclick=function(){ modal('<h2>'+L('rInv')+'</h2>'+S.invoices.filter(function(i){return !i.cancelled;}).slice(-25).reverse().map(function(i){ var done=reps.some(function(r){return !r.undone&&r.hash==='inv:'+i.id;}); return '<div class="lg-i" data-ri="'+esc(i.id)+'"><div class="lg-n"><b class="mono">'+esc(i.no)+'</b><small>'+esc(i.customer)+'</small></div><span class="num">'+dDe(i.date)+'</span>'+(done?'<span class="tag ok">✓</span>':'')+'</div>'; }).join('')+'<div class="btns" style="margin-top:12px"><button class="btn" id="rBk">'+t('cancel')+'</button></div>'); $('#rBk').onclick=openRep; document.querySelectorAll('[data-ri]').forEach(function(b){ b.onclick=function(){ var i=S.invoices.find(function(x){return x.id===b.dataset.ri;}); start(i.items.map(function(x){return {t:x.d,code:'',q:+x.q};}),{date:i.date,no:i.no},'inv:'+i.id,'i'); }; }); };
  document.querySelectorAll('[data-ru]').forEach(function(b){ b.onclick=function(){ var r=reps.find(function(x){return x.id===b.dataset.ru;}); if(!r||r.undone) return; confirmBox(L('rUndoQ'),function(){ r.lines.forEach(function(l){ var it=items.find(function(x){return x.id===l.id&&!x.del;}); if(it){ l.lots.forEach(function(z){ addLot(it,z[0],z[1]); }); it.u=Date.now(); } }); r.undone=1; write(); writeReps(); schedulePush(); render(); toast(L('rUndone')); }); }; });
}
function start(lines,m,hash,src){ R={src:src,hash:hash||'',date:m.date||localDay(),no:m.no||'',lines:lines.map(function(l){ var x=match(l), int=Math.round(l.q)===l.q; return {t:l.t,q:l.q,id:x.it?x.it.id:'',sc:x.sc,on:!!x.it&&x.sc>=.68&&int&&l.q!==0&&!(l.guess&&/^x\s/i.test(l.t)),dec:!int,guess:!!l.guess}; }),ok:false}; if(src==='m') R.lines=[{t:'',q:1,id:'',sc:1,on:true}]; review(); if(src==='m') pick(0); }
function totals(){ var m={}; R.lines.forEach(function(l){ if(l.on&&l.id) m[l.id]=(m[l.id]||0)+Math.round(+l.q||0); }); Object.keys(m).forEach(function(k){ if(m[k]<=0) delete m[k]; }); return m; }
function dups(m){ var o=[], ks=Object.keys(m), when=function(r){return dDe(r.date)+(r.no?' · '+r.no:'');};
  reps.filter(function(r){return !r.undone;}).forEach(function(r){ var rm={}; r.lines.forEach(function(l){rm[l.id]=(rm[l.id]||0)+l.q;}); var rk=Object.keys(rm), eq=ks.filter(function(k){return rm[k]===m[k];}).length, all=Math.max(ks.length,rk.length), gap=Math.abs(new Date(r.date)-new Date(R.date))/864e5;
    if(R.hash&&r.hash===R.hash) o.push([3,L('dFile').replace('{d}',when(r))]);
    else if(R.no&&r.no===R.no&&r.date.slice(0,4)===R.date.slice(0,4)&&(r.src==='i')===(R.src==='i')) o.push([3,L('dNo').replace('{x}',R.no).replace('{d}',when(r))]);
    else if(all&&((eq===all&&(gap===0||(ks.length>=3&&gap<=7)))||(gap===0&&ks.length>=3&&eq/all>=.6))) o.push([3,L('dSame').replace('{d}',when(r))]);
    else if(gap===0&&ks.length) o.push([1,L('dDay').replace('{d}',when(r))]); });
  var sc=scanCount()[R.date]||{}, n=ks.reduce(function(s,k){return s+(sc[k]||0);},0); if(n) o.push([1,L('dScan').replace('{n}',n)]);
  var c={}; R.lines.forEach(function(l){ if(l.on&&l.id) c[l.id]=(c[l.id]||0)+1; }); var rep=Object.keys(c).filter(function(k){return c[k]>1;}).map(function(k){var i=items.find(function(x){return x.id===k;});return i?i.name||i.code:'';}); if(rep.length) o.push([1,L('dLine').replace('{x}',rep.slice(0,4).join('، '))]);
  var seen={}; return o.filter(function(x){ if(seen[x[1]]) return false; return seen[x[1]]=1; }).sort(function(a,b){return b[0]-a[0];}).slice(0,4); }
function review(){ modal('<h2>'+L('rep')+'</h2><div class="grid g2"><div><label>'+L('rDate')+'</label><input type="date" id="vD" value="'+esc(R.date)+'" max="'+localDay()+'"></div><div><label>'+L('rNo')+'</label><input id="vN" maxlength="20" value="'+esc(R.no)+'"></div></div><div id="vW" style="margin-top:12px"></div><div id="vL"></div><button class="btn s" id="vA">'+L('rAdd')+'</button><div id="vF" style="margin-top:14px"></div>');
  $('#vD').onchange=function(e){ R.date=e.target.value||localDay(); R.ok=false; foot(); }; $('#vN').oninput=function(e){ R.no=e.target.value.trim(); R.ok=false; foot(); }; $('#vA').onclick=function(){ R.lines.push({t:'',q:1,id:'',sc:1,on:true}); rows(); pick(R.lines.length-1); }; rows(); }
function rows(){ $('#vL').innerHTML=R.lines.map(function(l,i){ var it=items.find(function(x){return x.id===l.id;}), cl=!l.id?'bad':l.sc<.85||l.guess?'sun':'ok'; return '<div class="rp '+cl+(l.on?'':' off')+'"><input type="checkbox" data-ro="'+i+'"'+(l.on?' checked':'')+' aria-label="✓"><div class="rn">'+(l.t?'<small>'+esc(l.t)+(l.dec?' · '+String(l.q).replace('.',','):'')+'</small>':'')+'<button data-rp="'+i+'">'+(it?esc(it.name||it.code):'❓ '+L('rPick'))+' ▾</button><em data-rh="'+i+'"></em></div><input class="num" data-rq="'+i+'" inputmode="numeric" value="'+(l.dec?Math.round(l.q):l.q)+'"><button class="btn s" data-rx="'+i+'" aria-label="×">×</button></div>'; }).join('');
  document.querySelectorAll('[data-ro]').forEach(function(e){ e.onchange=function(){ R.lines[e.dataset.ro].on=e.checked; R.ok=false; e.closest('.rp').classList.toggle('off',!e.checked); foot(); }; });
  document.querySelectorAll('[data-rq]').forEach(function(e){ e.oninput=function(){ var l=R.lines[e.dataset.rq]; l.q=Math.round(parseNum(e.value)||0); l.dec=false; l.guess=false; R.ok=false; foot(); }; });
  document.querySelectorAll('[data-rp]').forEach(function(e){ e.onclick=function(){ pick(+e.dataset.rp); }; });
  document.querySelectorAll('[data-rx]').forEach(function(e){ e.onclick=function(){ R.lines.splice(+e.dataset.rx,1); R.ok=false; rows(); }; });
  foot(); }
function foot(){ var m=totals(), ks=Object.keys(m), n=0, val=0, d=dups(m), hard=d.some(function(x){return x[0]===3;}), unk=R.lines.filter(function(l){return !l.id&&(l.t||l.on);}).length;
  ks.forEach(function(k){ var it=items.find(function(x){return x.id===k;}), a=Math.min(qty(it),m[k]); n+=a; val+=a*(it.buy||0); });
  R.lines.forEach(function(l,i){ var e=document.querySelector('[data-rh="'+i+'"]'), it=items.find(function(x){return x.id===l.id;}); if(e) e.textContent=it&&l.on&&m[l.id]>qty(it)?'⚠️ '+L('rHave').replace('{n}',qty(it)):it&&(l.sc<.85||l.guess)?L('rSure'):''; });
  $('#vW').innerHTML=(d.length?'<div class="note '+(hard?'bad':'')+'" role="alert" style="font-size:15px"><b>'+L('dT')+'</b>'+d.map(function(x){return '<br>• '+esc(x[1]);}).join('')+(hard?'<label style="display:flex;gap:8px;margin:8px 0 0;font-size:14px;color:inherit;cursor:pointer"><input type="checkbox" id="vK" style="width:auto"'+(R.ok?' checked':'')+'>'+L('dOk')+'</label>':'')+'</div>':'')+(unk&&R.src!=='m'?'<div class="note">'+L('rUnk').replace('{n}',unk)+'</div>':'');
  if(d.length&&!R.warned){ R.warned=1; beep(); try{ navigator.vibrate&&navigator.vibrate([150,80,150]); }catch(e){} }
  $('#vF').innerHTML='<p class="sub">'+(val?L('rVal')+': <b>'+eur(r2(val))+'</b><br>':'')+L('rNoBook')+'</p><div class="btns"><button class="btn p" id="vG" style="font-size:16px;padding:12px 18px"'+(!n||(hard&&!R.ok)?' disabled':'')+'>'+L('rDo').replace('{n}',n)+'</button><button class="btn" id="vC">'+t('cancel')+'</button></div>';
  var k=$('#vK'); if(k) k.onchange=function(){ R.ok=k.checked; foot(); }; $('#vC').onclick=openRep; $('#vG').onclick=deduct; }
function pick(i){ var p=document.createElement('div'); p.id='rpk'; p.innerHTML='<div><input id="rpQ" placeholder="'+esc(t('search'))+'"><div id="rpL"></div><button class="btn" id="rpX">'+t('cancel')+'</button></div>'; document.body.appendChild(p); var n=norm(R.lines[i].t);
  var dr=function(){ var q1=norm($('#rpQ').value), l=live().map(function(x){return [x,q1?((norm(x.name)+' '+x.code).includes(q1)?2:score(q1,norm(x.name))):score(n,norm(x.name))];}).filter(function(x){return !q1||x[1]>.45;}).sort(function(a,b){return b[1]-a[1]||a[0].name.localeCompare(b[0].name);}).slice(0,60); $('#rpL').innerHTML=l.map(function(x){return '<button data-rs="'+esc(x[0].id)+'"><b>'+esc(x[0].name||x[0].code)+'</b><span class="num">'+qty(x[0])+'</span></button>';}).join('')||'<p class="sub">'+t('noData')+'</p>'; document.querySelectorAll('[data-rs]').forEach(function(b){ b.onclick=function(){ var ln=R.lines[i]; ln.id=b.dataset.rs; ln.sc=1; ln.on=true; ln.pick=1; R.ok=false; p.remove(); rows(); }; }); };
  $('#rpQ').oninput=dr; $('#rpX').onclick=function(){ p.remove(); }; p.onclick=function(e){ if(e.target===p) p.remove(); }; dr(); }
function deduct(){ if(!R||R.busy||!canWrite()) return; loadReps(); var m=totals(), d=dups(m); if(d.some(function(x){return x[0]===3;})&&!R.ok) return foot(); R.busy=1;
  var out=[], n=0; Object.keys(m).forEach(function(k){ var it=items.find(function(x){return x.id===k&&!x.del;}); if(!it) return; var left=m[k], lots=[]; fefo(it).forEach(function(l){ if(left<=0||l.q<=0) return; var x=Math.min(left,l.q); l.q-=x; left-=x; lots.push([l.exp,x]); }); var got=m[k]-left; if(!got) return; n+=got; it.lots=it.lots.filter(function(l){return l.q>0;}); it.u=Date.now(); out.push({id:k,name:it.name||it.code,q:m[k],lots:lots}); });
  R.lines.forEach(function(l){ if(!l.on||!l.id||!l.t||!m[l.id]) return; var it=items.find(function(x){return x.id===l.id;}), a=norm(l.t); if(it&&a.length>2&&a!==norm(it.name)&&!/^\d+$/.test(a)){ items.forEach(function(x){ if(x!==it&&x.al&&x.al.includes(a)){ x.al=x.al.filter(function(y){return y!==a;}); x.u=Date.now(); } }); it.al=(it.al||[]).filter(function(y){return y!==a;}).concat(a).slice(-15); } });
  if(!n){ R.busy=0; return; }
  reps.push({id:uid(),ts:Date.now(),date:R.date,no:R.no,hash:R.hash,src:R.src,n:n,lines:out}); var ok=write(), ok2=writeReps(); if(!ok||!ok2){ load(); loadReps(); R.busy=0; return; } schedulePush(); R=null; closeModal(); render(); toast(L('rDone').replace('{n}',n)); }

renderNav(); if(view==='stock'||view==='dash') render();
})();
