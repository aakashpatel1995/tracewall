# Tracewall gizlilik politikası

Son güncelleme: 27 Aralık 2026

Tracewall hiçbir veriyi toplamaz, iletmez, satmaz veya paylaşmaz. Sunucusu, analitiği ve hesabı yoktur. Sakladığı her şey, cihazınızdaki tarayıcınızda kalır.

Bu politika, Chrome ve Firefox (bilgisayarlarda ve Android'de) dahil olmak üzere Tracewall'un çalıştığı tüm tarayıcılar için geçerlidir. Chrome yazan yerlerde Firefox da aynı şekilde çalışır.

## Cihazınızda neler saklanır

- **Engelleme geçmişi.** Engellenen her istek için: saat, bulunduğunuz site ve engellenen alan adı. Tam adresler saklanmaz. Geçmiş 90 gün tutulur ve geçmiş sayfasındaki **Geçmişi temizle** ile istediğiniz zaman silebilirsiniz. Bu yalnızca Tracewall'un tuttuklarını siler; tarayıcınızın kendi geçmişine asla dokunmaz.
- **Toplamlar.** Her alan adının kaç kez engellendiği ve tasarruf edilen verinin tahmini. Ayrıca reklamı kaldırılan YouTube videosu, kapatılan Twitch reklam arası ve durdurulan dolandırıcılık sitesi sayısı: yalnızca sayılar, hangi video, yayın ya da site olduğu asla tutulmaz.
- **Aylık özetler.** Bir ay bittiğinde, yıllık özet için o ayın kısa bir özeti saklanır: kaç isteğin engellendiği, bunların hangi takip şirketlerine ve kategorilere ait olduğu, haftanın hangi günlerinde ve hangi saatlerde olduğu. Bu özetlerde site, sayfa veya adres bulunmaz. **Geçmişi temizle** bunları da siler.
- **Rozetler.** Ulaştığınız rozet seviyeleri ve ne zaman. **Geçmişi temizle**, **Rozetleri ve sayaçları da sıfırla** işaretlenmedikçe bunları ve yukarıdaki YouTube, Twitch ve dolandırıcı site sayaçlarını korur.
- **Yedekler, yalnızca siz alırsanız.** Geçmiş sayfasındaki **Yedek kaydet**, geçmişinizi, aylık özetleri, toplamları ve rozetleri bilgisayarınızda bir dosyaya yazar. Tracewall bu dosyayı hiçbir yere göndermez; nereye gideceğine siz karar verirsiniz. Dosya geçmişinizdeki siteleri listeler, bu yüzden onu kimseyle paylaşmayın. **Yedeği geri yükle** böyle bir dosyayı geri okur; ayarlarınızı asla değiştirmez.
- **Ayarlarınız.** Engellemeden muaf tuttuğunuz siteler ve sayfalar, gizlemeyi seçtiğiniz öğeler ve hangi korumaların açık olduğu.

Gizli sekmeler hiçbir zaman geçmişe yazılmaz. Geçmiş sayfasındaki **Geçmişi sakla** anahtarıyla geçmiş kaydını istediğiniz zaman durdurabilirsiniz. Uzantıyı kaldırmak bu verilerin tümünü siler.

## Cihazınızdan neler çıkar

Hiçbir şey, **YouTube videolarında sponsorları atla** özelliğini açmadığınız sürece. Bunun dışında Tracewall kendi adına hiçbir ağ isteği yapmaz. Filtre kuralları ve takip şirketleri listesi uzantıyla birlikte gelir ve yalnızca normal uzantı güncellemeleriyle güncellenir.

Tracewall'u yüklediğinizde açılan karşılama sayfası uzantının bir parçasıdır ve internetten hiçbir şey yüklemez. Tracewall'u kaldırdığınızda tarayıcınız, Tracewall'un web sitesinde (tracewall.azee.ca) neyin ters gittiğini soran bir veda sayfası açar. Bu sayfanın adresinde yalnızca diliniz bulunur; sizinle veya gezintinizle ilgili hiçbir şey yoktur. Web sitesinde analitik ve çerez yoktur; her web sitesi gibi, barındırıcısı (GitHub Pages) IP adresinizi görür.

**YouTube videolarında sponsorları atla** varsayılan olarak kapalıdır. Açtığınızda Tracewall, açtığınız her YouTube videosunun sponsor bölümlerini topluluk veritabanı [SponsorBlock](https://sponsor.ajay.app/)'tan ister. Videonun kimliğini göndermez: yalnızca kimliğin SHA-256 karmasının ilk 5 karakterini gönderir; bu karakterler birçok videoda ortaktır ve doğru video, gelen yanıttan cihazınızda seçilir. İstekte çerez ve yönlendiren (referrer) bilgisi bulunmaz. Her web sitesi gibi SponsorBlock sunucusu (ve kullandığı Cloudflare) IP adresinizi görür; [SponsorBlock gizlilik politikasına](https://gist.github.com/ajayyy/aa9f8ded2b573d4f73a3ffa0ef74f796) bakın. Yanıt bir saat boyunca yalnızca bellekte tutulur. Atlanan bölümlerin sayısı cihazınızda kalır.

**Global Privacy Control** açıkken (varsayılan), Chrome zaten yaptığı isteklere `Sec-GPC: 1` sinyalini ekler; bu sinyal her siteden verilerinizi satmamasını veya paylaşmamasını ister. Sinyal herkes için aynıdır ve sizinle ilgili hiçbir bilgi taşımaz. Ayarlar sayfasından kapatabilirsiniz.

**Parmak izini fark et** açıkken (varsayılan), Tracewall sayfalarda cihazınızı çerez olmadan tanımaya çalışan komut dosyalarını izler. Siteyi ve komut dosyasının adresini cihazınızdaki geçmişe kaydeder, geçmişin geri kalanı gibi 90 gün tutar ve hiçbir yere göndermez. Sayfanın gördüğü şeyi değiştirmez. **Parmak izi komut dosyalarını otomatik engelle** açıkken (varsayılan), yakalanan ve bilinen bir takip şirketine veya parmak izi sağlayıcısına ait olan bir komut dosyası bundan sonra her sitede engellenir; engellenen komut dosyalarının listesi cihazınızda kalır.

**Çerez bildirimlerini reddet** açıkken (varsayılan), Tracewall bir sitenin çerez onay bildiriminde sizin yerinize "Tümünü reddet"e tıklar. Bu, elle de verebileceğiniz cevabın aynısıdır: site reddinizi normalde nasıl saklıyorsa öyle saklar. Tracewall yalnızca sekme açık kaldığı sürece o sayfada bir bildirimin reddedildiğine dair bir not ve reddedilen bildirimlerin toplam sayısını cihazınızda tutar. İkisi de cihazınızdan çıkmaz.

**Dolandırıcılık siteleri için uyar** açıkken (varsayılan), Tracewall bilinen dolandırıcılık, kimlik avı ve kötü amaçlı yazılım sitelerinin sayfalarını yüklenmeden durdurur ve yerine bir uyarı gösterir. Bu sitelerin listeleri eklentiyle birlikte gelir; yani kontrol cihazınızda yapılır ve çevrimiçi hiçbir şey sorgulanmaz. Uyarının siteyi adıyla gösterebilmesi için her sekmenin açmakta olduğu adres tarayıcının oturum belleğinde tutulur: sekme başına bir tane, bir sonrakiyle değiştirilir ve sekme ya da tarayıcı kapanınca silinir. **Yine de devam et**, tarayıcı yeniden başlatılana kadar o siteye izin verir. **Bu site güvenli mi? Bize bildirin**, yalnızca sitenin adını içeren, önceden doldurulmuş bir GitHub kaydı açar; siz göndermedikçe hiçbir şey gönderilmez.

## İzinler

İsteğe bağlı **bildirim** izni yalnızca ayarlar sayfasında **Haftalık özet** özelliğini açarsanız istenir. Tracewall bu durumda haftada bir kez, önceki haftaya ait kendi rakamlarınızla, cihazınızda hazırlanan bir bildirim gösterir ve özelliği kapattığınızda izni geri bırakır.

İsteğe bağlı **gizlilik** izni yalnızca ayarlar sayfasındaki Chrome gizlilik ayarlarından birini açarsanız istenir (WebRTC IP sızıntıları, üçüncü taraf çerezleri, bağlantı tıklama pingleri, sayfa ön yükleme). Tracewall bu izni yalnızca bu ayarları değiştirmek için kullanır ve bunları kapattığınızda veya Tracewall'u kapattığınızda kontrolü Chrome'a geri verir.


Tracewall'un reklam ve takip isteklerini engelleyebilmesi, reklam kutularını gizleyebilmesi ve neyi engellediğini kaydedebilmesi için ziyaret ettiğiniz sitelere erişmesi gerekir. Bu erişim yalnızca bu amaçlarla, cihazınızda kullanılır.

## Limited Use

Tracewall'un Chrome API'lerinden aldığı bilgileri kullanması, Limited Use gereksinimleri dahil olmak üzere [Chrome Web Store User Data Policy](https://developer.chrome.com/docs/webstore/program-policies/user-data-faq)'ye uygundur. Gezinti etkinliği yalnızca yukarıda açıklanan engelleme ve geçmiş özelliklerini sağlamak için kullanılır, hiç kimseye aktarılmaz (sponsor atlamayı açtığınızda, yukarıda açıklanan YouTube video kimliği karma ön eki dışında), sizden başka hiçbir insan tarafından okunmaz ve asla satılmaz veya reklam için kullanılmaz.

## Kaynak kodu

Tracewall, GPL-3.0 lisansıyla açık kaynaktır. Tam olarak ne yaptığını proje deposunda okuyabilirsiniz.

## İletişim

Sorular veya endişeler için: proje deposunda bir issue açın.
