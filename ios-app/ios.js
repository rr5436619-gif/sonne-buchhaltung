/* Sonne Buchhaltung – iOS-Schicht (nur in der App-Store-Version geladen)
   - Kauf der Lizenz über Apple (In-App-Kauf, einmalig, Produkt PRODUCT_ID)
   - "Käufe wiederherstellen" (Pflicht bei Apple)
   - Einwilligung vor dem Senden eines Belegfotos an die KI (Apple-Richtlinie 5.1.2)
   Der Aktivierungscode (Kauf auf anderen Plattformen) bleibt nutzbar. */
(function(){
  var PRODUCT_ID = 'com.sonneapps.buchhaltung.license';
  var OWN_KEY = 'sonne-iap-owned';
  var L = {
    ar:{restore:'استعادة المشتريات',restoring:'جارٍ الاستعادة…',done:'تم تفعيل الترخيص. شكراً لك!',none:'لم يتم العثور على مشتريات سابقة.',err:'تعذّر إتمام الشراء. حاول مرة أخرى.',wait:'جارٍ الاتصال بـ App Store…',ai:'لقراءة الفاتورة تلقائياً تُرسل صورتها إلى خدمة ذكاء اصطناعي خارجية (Anthropic Claude) عبر خادمنا، ولا تُستخدم لأي غرض آخر. هل توافق؟'},
    de:{restore:'Käufe wiederherstellen',restoring:'Wird wiederhergestellt…',done:'Lizenz aktiviert. Vielen Dank!',none:'Keine früheren Käufe gefunden.',err:'Kauf nicht abgeschlossen. Bitte erneut versuchen.',wait:'Verbindung zum App Store…',ai:'Zum automatischen Auslesen wird das Belegfoto über unseren Server an einen externen KI-Dienst (Anthropic Claude) gesendet und für nichts anderes verwendet. Einverstanden?'},
    en:{restore:'Restore purchases',restoring:'Restoring…',done:'License activated. Thank you!',none:'No previous purchases found.',err:'Purchase not completed. Please try again.',wait:'Connecting to the App Store…',ai:'To read the receipt automatically, its photo is sent via our server to an external AI service (Anthropic Claude) and used for nothing else. Do you agree?'},
    es:{restore:'Restaurar compras',restoring:'Restaurando…',done:'Licencia activada. ¡Gracias!',none:'No se encontraron compras anteriores.',err:'La compra no se completó. Inténtalo de nuevo.',wait:'Conectando con el App Store…',ai:'Para leer el recibo automáticamente, su foto se envía a través de nuestro servidor a un servicio de IA externo (Anthropic Claude) y no se usa para nada más. ¿Aceptas?'},
    tr:{restore:'Satın alımları geri yükle',restoring:'Geri yükleniyor…',done:'Lisans etkinleştirildi. Teşekkürler!',none:'Önceki satın alım bulunamadı.',err:'Satın alma tamamlanmadı. Lütfen tekrar deneyin.',wait:'App Store’a bağlanılıyor…',ai:'Fişi otomatik okumak için fotoğrafı sunucumuz üzerinden harici bir yapay zekâ hizmetine (Anthropic Claude) gönderilir ve başka amaçla kullanılmaz. Kabul ediyor musunuz?'},
    fa:{restore:'بازیابی خریدها',restoring:'در حال بازیابی…',done:'مجوز فعال شد. سپاس!',none:'خرید قبلی پیدا نشد.',err:'خرید انجام نشد. دوباره تلاش کنید.',wait:'در حال اتصال به App Store…',ai:'برای خواندن خودکار فاکتور، عکس آن از طریق سرور ما به یک سرویس هوش مصنوعی خارجی (Anthropic Claude) فرستاده می‌شود و برای کار دیگری استفاده نمی‌شود. موافقید؟'},
    ps:{restore:'پېرودونه بېرته راوړئ',restoring:'بېرته راوړل کېږي…',done:'جواز فعال شو. مننه!',none:'مخکینی پېرود ونه موندل شو.',err:'پېرود بشپړ نه شو. بیا هڅه وکړئ.',wait:'App Store سره نښلول کېږي…',ai:'د بل د اوتومات لوستلو لپاره یې انځور زموږ د سرور له لارې یو بهرني AI خدمت (Anthropic Claude) ته لیږل کېږي او بل کار ته نه کارول کېږي. موافق یاست؟'},
    hi:{restore:'खरीदारी बहाल करें',restoring:'बहाल हो रहा है…',done:'लाइसेंस सक्रिय हुआ। धन्यवाद!',none:'कोई पिछली खरीदारी नहीं मिली।',err:'खरीदारी पूरी नहीं हुई। फिर कोशिश करें।',wait:'App Store से जुड़ रहे हैं…',ai:'रसीद अपने-आप पढ़ने के लिए उसकी फ़ोटो हमारे सर्वर के ज़रिए एक बाहरी AI सेवा (Anthropic Claude) को भेजी जाती है और किसी और काम में नहीं ली जाती। क्या आप सहमत हैं?'},
    vi:{restore:'Khôi phục giao dịch mua',restoring:'Đang khôi phục…',done:'Đã kích hoạt bản quyền. Cảm ơn bạn!',none:'Không tìm thấy giao dịch mua trước đó.',err:'Chưa mua được. Vui lòng thử lại.',wait:'Đang kết nối App Store…',ai:'Để đọc hóa đơn tự động, ảnh sẽ được gửi qua máy chủ của chúng tôi tới dịch vụ AI bên ngoài (Anthropic Claude) và không dùng vào việc khác. Bạn đồng ý chứ?'}
  };
  function tx(k){ var l=(typeof LANG!=='undefined'&&LANG)||'ar'; return (L[l]||L.ar)[k]; }
  function say(m){ try{ toast(m); }catch(e){ alert(m); } }
  function rerender(){ try{ render(); }catch(e){} }

  try{ if(localStorage.getItem(OWN_KEY)==='1') window.SONNE_IAP=true; }catch(e){}
  function setOwned(v){ window.SONNE_IAP=!!v; try{ localStorage.setItem(OWN_KEY, v?'1':'0'); }catch(e){} rerender(); }

  var store=null, ready=false, restoring=false;
  function product(){ return store && store.get(PRODUCT_ID); }
  function init(){
    if(!window.CdvPurchase){ return; }
    var C=window.CdvPurchase; store=C.store;
    store.register([{id:PRODUCT_ID, type:C.ProductType.NON_CONSUMABLE, platform:C.Platform.APPLE_APPSTORE}]);
    store.when()
      .approved(function(t){ return t.verify(); })
      .verified(function(r){ return r.finish(); })
      .finished(function(t){ if(t.products.some(function(p){return p.id===PRODUCT_ID;})){ var was=window.SONNE_IAP; setOwned(true); if(!was) say(tx('done')); } })
      .productUpdated(function(p){ if(p.id===PRODUCT_ID && p.owned) setOwned(true); });
    store.error(function(e){ if(e && e.code!==C.ErrorCode.PAYMENT_CANCELLED) say(tx('err')); });
    store.initialize([C.Platform.APPLE_APPSTORE]).then(function(){ ready=true; var p=product(); if(p&&p.owned) setOwned(true); });
  }
  function buy(){
    if(!store||!ready){ say(tx('wait')); return; }
    var p=product(), o=p&&p.getOffer(); if(!o){ say(tx('err')); return; }
    store.order(o).then(function(err){ if(err && err.code!==window.CdvPurchase.ErrorCode.PAYMENT_CANCELLED) say(tx('err')); });
  }
  function restore(){
    if(!store||!ready){ say(tx('wait')); return; }
    if(restoring) return; restoring=true; say(tx('restoring'));
    store.restorePurchases().then(function(){ restoring=false; var p=product(); if(p&&p.owned){ setOwned(true); say(tx('done')); } else if(!window.SONNE_IAP) say(tx('none')); });
  }

  /* Kauf-Links (Polar / WhatsApp-Kauf) → Apple-Kauf; externe Kauf-Links sind in der iOS-App nicht erlaubt */
  document.addEventListener('click', function(ev){
    var a=ev.target && ev.target.closest && ev.target.closest('a[href]'); if(!a) return;
    var h=a.getAttribute('href')||'';
    if(/buy\.polar\.sh/.test(h) || (/wa\.me/.test(h) && /Lizenz kaufen/.test(decodeURIComponent(h)))){ ev.preventDefault(); ev.stopPropagation(); buy(); }
  }, true);

  /* Knopf "Käufe wiederherstellen" in der Lizenz-Karte */
  function addRestore(){
    var card=document.getElementById('licCard'); if(!card || card.querySelector('.ios-restore')) return;
    var b=document.createElement('button'); b.className='btn ios-restore'; b.type='button'; b.style.marginTop='10px';
    b.textContent=tx('restore'); b.onclick=restore; card.appendChild(b);
  }
  new MutationObserver(addRestore).observe(document.body,{childList:true,subtree:true});

  /* Einwilligung vor KI-Belegerfassung */
  if(typeof window.scanInvoice==='function'){
    var orig=window.scanInvoice;
    window.scanInvoice=function(f){
      var ok=false; try{ ok=localStorage.getItem('sonne-ai-consent')==='1'; }catch(e){}
      if(!ok){ if(!confirm(tx('ai'))) return; try{ localStorage.setItem('sonne-ai-consent','1'); }catch(e){} }
      return orig.apply(this, arguments);
    };
  }

  if(window.CdvPurchase) init(); else document.addEventListener('deviceready', init, false);
  rerender();
})();
