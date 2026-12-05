/* Sonne Buchhaltung – iOS-Schicht (nur in der App-Store-Version geladen)
   App-Store-Regeln, die hier umgesetzt werden:
   - 3.1.1  Lizenzkauf nur über Apple (In-App-Kauf, einmalig, PRODUCT_ID)
   - 3.1.1  Zeitlich begrenzte Testphase nur über einen kostenlosen In-App-Artikel
            (Non-Consumable, Preisstufe 0, Name „7-Day Trial“, TRIAL_ID)
   - 3.1.1  „Käufe wiederherstellen“
   - 3.1.1/3.1.3  Keine Hinweise auf andere Kaufwege (Polar, WhatsApp-Kauf);
            ein auf anderer Plattform gekaufter Code bleibt nutzbar (3.1.3(b))
   - 5.1.1  Link zur Datenschutzerklärung in der App
   - 5.1.2  Einwilligung vor dem Senden eines Belegfotos an die KI
   Die Web-Version (app.html) bleibt unverändert. */
(function(){
  var PRODUCT_ID = 'com.sonneapps.buchhaltung.license';
  var TRIAL_ID = 'com.sonneapps.buchhaltung.trial7';
  var TRIAL_DAYS = 7;
  var OWN_KEY = 'sonne-iap-owned';
  var TRIAL_KEY = 'sonne-iap-trial-start';
  var PRIVACY_URL = 'https://rr5436619-gif.github.io/sonne-buchhaltung/avv.html';

  /* Texte der iOS-Schicht */
  var L = {
    ar:{restore:'استعادة المشتريات',restoring:'جارٍ الاستعادة…',done:'تم تفعيل الترخيص. شكراً لك!',none:'لم يتم العثور على مشتريات سابقة.',err:'تعذّر إتمام الشراء. حاول مرة أخرى.',wait:'جارٍ الاتصال بـ App Store…',ai:'لقراءة الفاتورة تلقائياً تُرسل صورتها إلى خدمة ذكاء اصطناعي خارجية (Anthropic Claude) عبر خادمنا، ولا تُستخدم لأي غرض آخر. هل توافق؟',
        trialBtn:'ابدأ التجربة المجانية (7 أيام)',trialInfo:'جرّب كل الميزات مجاناً لمدة 7 أيام، بلا دفع وبلا تجديد تلقائي. بعدها يمكنك شراء الترخيص مرة واحدة.',trialOn:'بدأت التجربة المجانية لمدة 7 أيام.',trialAvail:'تجربة مجانية متاحة',buy:'اشترِ الترخيص',ended:'انتهت التجربة المجانية. بياناتك محفوظة ويمكنك عرضها وتصديرها. لمتابعة الإدخال اشترِ الترخيص.',privacy:'سياسة الخصوصية'},
    de:{restore:'Käufe wiederherstellen',restoring:'Wird wiederhergestellt…',done:'Lizenz aktiviert. Vielen Dank!',none:'Keine früheren Käufe gefunden.',err:'Kauf nicht abgeschlossen. Bitte erneut versuchen.',wait:'Verbindung zum App Store…',ai:'Zum automatischen Auslesen wird das Belegfoto über unseren Server an einen externen KI-Dienst (Anthropic Claude) gesendet und für nichts anderes verwendet. Einverstanden?',
        trialBtn:'7 Tage kostenlos testen',trialInfo:'Alle Funktionen 7 Tage kostenlos testen – ohne Zahlung und ohne automatische Verlängerung. Danach können Sie die Lizenz einmalig kaufen.',trialOn:'Die 7-tägige kostenlose Testphase hat begonnen.',trialAvail:'Kostenlose Testphase verfügbar',buy:'Lizenz kaufen',ended:'Die kostenlose Testphase ist beendet. Ihre Daten bleiben erhalten und können angesehen und exportiert werden. Zum Weiterbuchen die Lizenz kaufen.',privacy:'Datenschutzerklärung'},
    en:{restore:'Restore purchases',restoring:'Restoring…',done:'License activated. Thank you!',none:'No previous purchases found.',err:'Purchase not completed. Please try again.',wait:'Connecting to the App Store…',ai:'To read the receipt automatically, its photo is sent via our server to an external AI service (Anthropic Claude) and used for nothing else. Do you agree?',
        trialBtn:'Start 7-day free trial',trialInfo:'Try all features free for 7 days – no payment and no automatic renewal. Afterwards you can buy the license once.',trialOn:'Your 7-day free trial has started.',trialAvail:'Free trial available',buy:'Buy license',ended:'Your free trial has ended. Your data is kept and can be viewed and exported. Buy the license to continue recording.',privacy:'Privacy policy'},
    es:{restore:'Restaurar compras',restoring:'Restaurando…',done:'Licencia activada. ¡Gracias!',none:'No se encontraron compras anteriores.',err:'La compra no se completó. Inténtalo de nuevo.',wait:'Conectando con el App Store…',ai:'Para leer el recibo automáticamente, su foto se envía a través de nuestro servidor a un servicio de IA externo (Anthropic Claude) y no se usa para nada más. ¿Aceptas?',
        trialBtn:'Probar gratis 7 días',trialInfo:'Prueba todas las funciones gratis durante 7 días, sin pago y sin renovación automática. Después puedes comprar la licencia una sola vez.',trialOn:'Ha comenzado tu prueba gratuita de 7 días.',trialAvail:'Prueba gratuita disponible',buy:'Comprar licencia',ended:'La prueba gratuita ha terminado. Tus datos se conservan y puedes verlos y exportarlos. Compra la licencia para seguir registrando.',privacy:'Política de privacidad'},
    tr:{restore:'Satın alımları geri yükle',restoring:'Geri yükleniyor…',done:'Lisans etkinleştirildi. Teşekkürler!',none:'Önceki satın alım bulunamadı.',err:'Satın alma tamamlanmadı. Lütfen tekrar deneyin.',wait:'App Store’a bağlanılıyor…',ai:'Fişi otomatik okumak için fotoğrafı sunucumuz üzerinden harici bir yapay zekâ hizmetine (Anthropic Claude) gönderilir ve başka amaçla kullanılmaz. Kabul ediyor musunuz?',
        trialBtn:'7 gün ücretsiz dene',trialInfo:'Tüm özellikleri 7 gün ücretsiz deneyin – ödeme yok, otomatik yenileme yok. Sonra lisansı bir kez satın alabilirsiniz.',trialOn:'7 günlük ücretsiz deneme başladı.',trialAvail:'Ücretsiz deneme mevcut',buy:'Lisans satın al',ended:'Ücretsiz deneme sona erdi. Verileriniz korunur, görüntülenebilir ve dışa aktarılabilir. Devam etmek için lisansı satın alın.',privacy:'Gizlilik politikası'},
    fa:{restore:'بازیابی خریدها',restoring:'در حال بازیابی…',done:'مجوز فعال شد. سپاس!',none:'خرید قبلی پیدا نشد.',err:'خرید انجام نشد. دوباره تلاش کنید.',wait:'در حال اتصال به App Store…',ai:'برای خواندن خودکار فاکتور، عکس آن از طریق سرور ما به یک سرویس هوش مصنوعی خارجی (Anthropic Claude) فرستاده می‌شود و برای کار دیگری استفاده نمی‌شود. موافقید؟',
        trialBtn:'شروع آزمایش رایگان ۷ روزه',trialInfo:'همه امکانات را ۷ روز رایگان امتحان کنید، بدون پرداخت و بدون تمدید خودکار. پس از آن می‌توانید مجوز را یک بار بخرید.',trialOn:'آزمایش رایگان ۷ روزه شروع شد.',trialAvail:'آزمایش رایگان در دسترس است',buy:'خرید مجوز',ended:'آزمایش رایگان تمام شد. داده‌های شما حفظ می‌شوند و قابل مشاهده و خروجی گرفتن هستند. برای ادامه ثبت، مجوز را بخرید.',privacy:'سیاست حفظ حریم خصوصی'},
    ps:{restore:'پېرودونه بېرته راوړئ',restoring:'بېرته راوړل کېږي…',done:'جواز فعال شو. مننه!',none:'مخکینی پېرود ونه موندل شو.',err:'پېرود بشپړ نه شو. بیا هڅه وکړئ.',wait:'App Store سره نښلول کېږي…',ai:'د بل د اوتومات لوستلو لپاره یې انځور زموږ د سرور له لارې یو بهرني AI خدمت (Anthropic Claude) ته لیږل کېږي او بل کار ته نه کارول کېږي. موافق یاست؟',
        trialBtn:'۷ ورځې وړیا ازموینه پیل کړئ',trialInfo:'ټول امکانات ۷ ورځې وړیا وازمویئ، پرته له تادیې او پرته له اوتومات تمدید. وروسته کولای شئ جواز یو ځل واخلئ.',trialOn:'د ۷ ورځو وړیا ازموینه پیل شوه.',trialAvail:'وړیا ازموینه شته',buy:'جواز واخلئ',ended:'وړیا ازموینه پای ته ورسېده. معلومات مو خوندي دي او لیدل او صادرېدای شي. د دوام لپاره جواز واخلئ.',privacy:'د محرمیت تګلاره'},
    hi:{restore:'खरीदारी बहाल करें',restoring:'बहाल हो रहा है…',done:'लाइसेंस सक्रिय हुआ। धन्यवाद!',none:'कोई पिछली खरीदारी नहीं मिली।',err:'खरीदारी पूरी नहीं हुई। फिर कोशिश करें।',wait:'App Store से जुड़ रहे हैं…',ai:'रसीद अपने-आप पढ़ने के लिए उसकी फ़ोटो हमारे सर्वर के ज़रिए एक बाहरी AI सेवा (Anthropic Claude) को भेजी जाती है और किसी और काम में नहीं ली जाती। क्या आप सहमत हैं?',
        trialBtn:'7 दिन का मुफ़्त ट्रायल शुरू करें',trialInfo:'सभी सुविधाएँ 7 दिन मुफ़्त आज़माएँ – कोई भुगतान नहीं, कोई अपने-आप नवीनीकरण नहीं। उसके बाद आप लाइसेंस एक बार खरीद सकते हैं।',trialOn:'आपका 7 दिन का मुफ़्त ट्रायल शुरू हो गया।',trialAvail:'मुफ़्त ट्रायल उपलब्ध',buy:'लाइसेंस खरीदें',ended:'मुफ़्त ट्रायल समाप्त हो गया। आपका डेटा सुरक्षित है और देखा व निर्यात किया जा सकता है। जारी रखने के लिए लाइसेंस खरीदें।',privacy:'गोपनीयता नीति'},
    vi:{restore:'Khôi phục giao dịch mua',restoring:'Đang khôi phục…',done:'Đã kích hoạt bản quyền. Cảm ơn bạn!',none:'Không tìm thấy giao dịch mua trước đó.',err:'Chưa mua được. Vui lòng thử lại.',wait:'Đang kết nối App Store…',ai:'Để đọc hóa đơn tự động, ảnh sẽ được gửi qua máy chủ của chúng tôi tới dịch vụ AI bên ngoài (Anthropic Claude) và không dùng vào việc khác. Bạn đồng ý chứ?',
        trialBtn:'Dùng thử miễn phí 7 ngày',trialInfo:'Dùng thử mọi tính năng miễn phí 7 ngày – không thanh toán, không tự động gia hạn. Sau đó bạn có thể mua bản quyền một lần.',trialOn:'Đã bắt đầu 7 ngày dùng thử miễn phí.',trialAvail:'Có bản dùng thử miễn phí',buy:'Mua bản quyền',ended:'Thời gian dùng thử miễn phí đã kết thúc. Dữ liệu vẫn được giữ, xem và xuất được. Hãy mua bản quyền để tiếp tục ghi.',privacy:'Chính sách quyền riêng tư'}
  };
  function lang(){ return (typeof LANG!=='undefined'&&LANG)||'ar'; }
  function tx(k){ return (L[lang()]||L.en)[k]; }
  function say(m){ try{ toast(m); }catch(e){ alert(m); } }
  function rerender(){ try{ render(); }catch(e){} }
  function h(s){ return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];}); }

  /* App-Texte ersetzen, die auf andere Kaufwege (Polar/WhatsApp) oder den Browser verweisen */
  var O = {
    codeInfo:{ar:'هل اشتريت الترخيص سابقاً على منصة أخرى؟ أدخل الكود هنا.',de:'Lizenz bereits auf einer anderen Plattform gekauft? Code hier eingeben.',en:'Already bought a license on another platform? Enter your code here.',es:'¿Ya compraste una licencia en otra plataforma? Introduce tu código aquí.',tr:'Lisansı başka bir platformda mı aldınız? Kodu buraya girin.',fa:'قبلاً مجوز را در پلتفرم دیگری خریده‌اید؟ کد را اینجا وارد کنید.',ps:'مخکې مو جواز په بل پلاتفورم اخیستی؟ کوډ دلته ولیکئ.',hi:'क्या आपने लाइसेंस किसी दूसरे प्लेटफ़ॉर्म पर खरीदा है? कोड यहाँ डालें।',vi:'Đã mua bản quyền trên nền tảng khác? Nhập mã tại đây.'},
    trialOver:{ar:'لتسجيل القيود ابدأ التجربة المجانية (7 أيام) أو اشترِ الترخيص. بياناتك الحالية تبقى متاحة للعرض والتصدير.',de:'Um Buchungen zu erfassen, starten Sie die kostenlose 7-Tage-Testphase oder kaufen Sie die Lizenz. Vorhandene Daten bleiben sichtbar und exportierbar.',en:'To record entries, start the free 7-day trial or buy the license. Your existing data stays viewable and exportable.',es:'Para registrar asientos, inicia la prueba gratuita de 7 días o compra la licencia. Tus datos siguen visibles y exportables.',tr:'Kayıt girmek için 7 günlük ücretsiz denemeyi başlatın veya lisansı satın alın. Mevcut verileriniz görüntülenebilir ve dışa aktarılabilir.',fa:'برای ثبت اسناد، آزمایش رایگان ۷ روزه را شروع کنید یا مجوز را بخرید. داده‌های فعلی قابل مشاهده و خروجی گرفتن هستند.',ps:'د ثبتونو لپاره د ۷ ورځو وړیا ازموینه پیل کړئ یا جواز واخلئ. اوسني معلومات مو د لیدو او صادرولو وړ پاتې کېږي.',hi:'प्रविष्टियाँ दर्ज करने के लिए 7 दिन का मुफ़्त ट्रायल शुरू करें या लाइसेंस खरीदें। मौजूदा डेटा देखा और निर्यात किया जा सकता है।',vi:'Để ghi bút toán, hãy bắt đầu 7 ngày dùng thử miễn phí hoặc mua bản quyền. Dữ liệu hiện có vẫn xem và xuất được.'},
    actOff:{ar:'التفعيل غير متاح حالياً. تواصل مع الدعم.',de:'Aktivierung derzeit nicht möglich. Bitte den Support kontaktieren.',en:'Activation is not available right now. Please contact support.',es:'La activación no está disponible ahora. Contacta con soporte.',tr:'Etkinleştirme şu anda mümkün değil. Lütfen destekle iletişime geçin.',fa:'فعال‌سازی فعلاً ممکن نیست. با پشتیبانی تماس بگیرید.',ps:'فعالول اوس شوني نه دي. له ملاتړ سره اړیکه ونیسئ.',hi:'सक्रियण अभी उपलब्ध नहीं है। सहायता से संपर्क करें।',vi:'Hiện chưa thể kích hoạt. Vui lòng liên hệ hỗ trợ.'},
    licRevoked:{ar:'تم إيقاف هذا الترخيص. تواصل مع الدعم.',de:'Diese Lizenz wurde deaktiviert. Bitte den Support kontaktieren.',en:'This license has been deactivated. Please contact support.',es:'Esta licencia fue desactivada. Contacta con soporte.',tr:'Bu lisans devre dışı bırakıldı. Lütfen destekle iletişime geçin.',fa:'این مجوز غیرفعال شده است. با پشتیبانی تماس بگیرید.',ps:'دا جواز غیرفعال شوی. له ملاتړ سره اړیکه ونیسئ.',hi:'यह लाइसेंस निष्क्रिय कर दिया गया है। सहायता से संपर्क करें।',vi:'Bản quyền này đã bị vô hiệu. Vui lòng liên hệ hỗ trợ.'},
    storageNote:{ar:'تُحفظ البيانات على هذا الجهاز فقط. اعمل نسخة احتياطية بانتظام (الإعدادات ← النسخ الاحتياطي).',de:'Die Daten werden nur auf diesem Gerät gespeichert. Bitte regelmäßig sichern (Einstellungen → Datensicherung).',en:'Data is stored on this device only. Please make regular backups (Settings → Backup).',es:'Los datos se guardan solo en este dispositivo. Haz copias de seguridad con regularidad (Ajustes → Copia de seguridad).',tr:'Veriler yalnızca bu cihazda saklanır. Düzenli yedek alın (Ayarlar → Yedekleme).',fa:'داده‌ها فقط روی این دستگاه ذخیره می‌شوند. مرتب نسخه پشتیبان بگیرید (تنظیمات ← پشتیبان).',ps:'معلومات یوازې په دې وسیله کې ساتل کېږي. منظم بیک اپ واخلئ (تنظیمات ← بیک اپ).',hi:'डेटा केवल इसी डिवाइस पर रहता है। नियमित बैकअप लें (सेटिंग्स → बैकअप)।',vi:'Dữ liệu chỉ lưu trên thiết bị này. Hãy sao lưu thường xuyên (Cài đặt → Sao lưu).'}
  };
  O.errTrial = O.trialOver; O.syncTrial = O.storageNote;
  try{
    Object.keys(O).forEach(function(k){
      var v=O[k];
      if(typeof T!=='undefined'){ T[k]=[v.ar, v.de]; }
      if(typeof TR!=='undefined'){ ['en','es','tr','fa','ps','hi','vi'].forEach(function(l){ if(TR[l]) TR[l][k]=v[l]; }); }
    });
  }catch(e){}

  /* ---- Lizenzstatus ---- */
  try{ if(localStorage.getItem(OWN_KEY)==='1') window.SONNE_IAP=true; }catch(e){}
  function setOwned(v){ window.SONNE_IAP=!!v; try{ localStorage.setItem(OWN_KEY, v?'1':'0'); }catch(e){} rerender(); }

  /* ---- Testphase (nur nach dem kostenlosen Apple-Artikel TRIAL_ID) ---- */
  function trialStartIso(){ try{ return localStorage.getItem(TRIAL_KEY)||''; }catch(e){ return ''; } }
  function setTrialStart(d){
    var cur=trialStartIso(), iso=(d instanceof Date && !isNaN(d)) ? d.toISOString() : new Date().toISOString();
    if(iso>new Date().toISOString()) iso=new Date().toISOString();
    if(cur && cur<=iso) return false;
    try{ localStorage.setItem(TRIAL_KEY, iso); }catch(e){} return !cur;
  }
  window.trialLeft = function(){
    var s=trialStartIso(); if(!s) return 0;
    return Math.max(0, TRIAL_DAYS - Math.floor((Date.now()-new Date(s).getTime())/86400000));
  };
  function isLicensed(){ try{ return licensed(); }catch(e){ return window.SONNE_IAP===true; } }

  /* Banner (Dashboard und Lizenz-Karte): nur Apple-Kauf, keine anderen Kaufwege */
  window.trialBanner = function(){
    if(isLicensed()) return '';
    var started=!!trialStartIso(), n=window.trialLeft(), p=product(PRODUCT_ID);
    var price=(p && p.pricing && p.pricing.price) ? ' – '+p.pricing.price : '';
    var buyB='<button class="btn p" type="button" onclick="sonneIos.buy()">'+h(tx('buy')+price)+'</button>';
    var trialB=started ? '' : '<button class="btn" type="button" onclick="sonneIos.trial()">'+h(tx('trialBtn'))+'</button>';
    var restB='<button class="btn" type="button" onclick="sonneIos.restore()">'+h(tx('restore'))+'</button>';
    var btns='<div class="btns" style="margin-top:10px">'+trialB+buyB+restB+'</div>';
    var msg;
    if(!started) msg=tx('trialInfo');
    else if(n>0) msg=(function(){ try{ return t('licTrial').replace('{n}',n); }catch(e){ return ''; } })();
    else msg=tx('ended');
    var style=(started && n<=0) ? ' style="border-color:#c0392b;background:#fdecea"' : '';
    return '<div class="note"'+style+'>'+h(msg)+btns+'</div>';
  };

  /* ---- Apple In-App-Kauf ---- */
  var store=null, ready=false, restoring=false, pending=null;
  function product(id){ return store && store.get(id); }
  function onFinished(tr){
    (tr.products||[]).forEach(function(p){
      if(p.id===PRODUCT_ID){ var was=window.SONNE_IAP; setOwned(true); if(!was) say(tx('done')); }
      if(p.id===TRIAL_ID){ var first=setTrialStart(tr.purchaseDate); if(first && pending===TRIAL_ID) say(tx('trialOn')); rerender(); }
    });
    pending=null;
  }
  function init(){
    if(!window.CdvPurchase){ return; }
    var C=window.CdvPurchase; store=C.store;
    store.register([
      {id:PRODUCT_ID, type:C.ProductType.NON_CONSUMABLE, platform:C.Platform.APPLE_APPSTORE},
      {id:TRIAL_ID, type:C.ProductType.NON_CONSUMABLE, platform:C.Platform.APPLE_APPSTORE}
    ]);
    store.when()
      .approved(function(t){ return t.verify(); })
      .verified(function(r){ return r.finish(); })
      .finished(onFinished)
      .productUpdated(function(p){
        if(p.id===PRODUCT_ID && p.owned && !window.SONNE_IAP) setOwned(true);
        if(p.id===TRIAL_ID && p.owned && !trialStartIso()){ setTrialStart(new Date()); rerender(); }
        if(p.id===PRODUCT_ID) rerender();
      });
    store.error(function(e){ pending=null; if(e && e.code!==C.ErrorCode.PAYMENT_CANCELLED) say(tx('err')); });
    store.initialize([C.Platform.APPLE_APPSTORE]).then(function(){ ready=true; var p=product(PRODUCT_ID); if(p&&p.owned) setOwned(true); else rerender(); });
  }
  function order(id){
    if(!store||!ready){ say(tx('wait')); return; }
    var p=product(id), o=p&&p.getOffer(); if(!o){ say(tx('err')); return; }
    pending=id;
    store.order(o).then(function(err){ if(err){ pending=null; if(err.code!==window.CdvPurchase.ErrorCode.PAYMENT_CANCELLED) say(tx('err')); } });
  }
  function buy(){ order(PRODUCT_ID); }
  function trial(){ if(trialStartIso()){ rerender(); return; } order(TRIAL_ID); }
  function restore(){
    if(!store||!ready){ say(tx('wait')); return; }
    if(restoring) return; restoring=true; say(tx('restoring'));
    store.restorePurchases().then(function(){
      restoring=false;
      var p=product(PRODUCT_ID), tp=product(TRIAL_ID);
      if(tp&&tp.owned&&!trialStartIso()) setTrialStart(new Date());
      if(p&&p.owned){ setOwned(true); say(tx('done')); }
      else if(!window.SONNE_IAP){ rerender(); say(tx('none')); }
    });
  }
  window.sonneIos = {buy:buy, trial:trial, restore:restore};

  /* Kauf-Links (Polar / WhatsApp-Kauf) → Apple-Kauf; externe Kauf-Links sind in der iOS-App nicht erlaubt */
  document.addEventListener('click', function(ev){
    var a=ev.target && ev.target.closest && ev.target.closest('a[href]'); if(!a) return;
    var href=a.getAttribute('href')||'';
    if(/polar\.sh/.test(href) || (/wa\.me/.test(href) && /Lizenz kaufen/.test(decodeURIComponent(href)))){ ev.preventDefault(); ev.stopPropagation(); buy(); }
  }, true);

  /* Lizenz-Karte: Knopf „Käufe wiederherstellen“ + Datenschutz-Link; Kopfzeile ohne „0 Tage“ vor dem Teststart */
  function decorate(){
    var card=document.getElementById('licCard');
    if(card && !card.querySelector('.ios-extra')){
      var d=document.createElement('div'); d.className='ios-extra'; d.style.marginTop='10px';
      if(isLicensed()){
        var b=document.createElement('button'); b.className='btn'; b.type='button'; b.textContent=tx('restore'); b.onclick=restore; d.appendChild(b);
      }
      var a=document.createElement('a'); a.href=PRIVACY_URL; a.target='_blank'; a.rel='noopener'; a.textContent=tx('privacy');
      a.style.display='inline-block'; a.style.margin='0 12px';
      d.appendChild(a); card.appendChild(d);
    }
    var ls=document.getElementById('licState');
    if(ls && !isLicensed() && !trialStartIso()){
      var want='<span class="tag sun">'+h(tx('trialAvail'))+'</span>';
      if(ls.innerHTML!==want) ls.innerHTML=want;
    }
  }
  new MutationObserver(decorate).observe(document.body,{childList:true,subtree:true});

  /* Einwilligung vor KI-Belegerfassung */
  if(typeof window.scanInvoice==='function'){
    var orig=window.scanInvoice;
    window.scanInvoice=function(){
      var ok=false; try{ ok=localStorage.getItem('sonne-ai-consent')==='1'; }catch(e){}
      if(!ok){ if(!confirm(tx('ai'))) return; try{ localStorage.setItem('sonne-ai-consent','1'); }catch(e){} }
      return orig.apply(this, arguments);
    };
  }

  if(window.CdvPurchase) init(); else document.addEventListener('deviceready', init, false);
  rerender();
})();
