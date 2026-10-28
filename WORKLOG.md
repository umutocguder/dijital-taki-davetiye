# Worklog: Dijital Takı & Davetiye Platformu

Tüm mimari kararlar, yapılan geliştirmeler ve test sonuçları bu dokümanda "AI Handoff Ready" formatında kayıt altında tutulmaktadır.

---

### [2026-10-06 21:00] - Proje Başlangıcı, Trello Panosu, Çekirdek Mimari ve Vercel Dağıtım Hazırlığı

#### Görev ve Amaç
Kullanıcının "online takı takılabilen bir web sitesi yapar mısın aynı anda davetiye tasarlanabilecek. davetlilere atted olup olmayacaklarını soracak. kişiye özel davetiyeler atabilecek müşteri. projesini olştur yeni proje olarak aç buraya trello kartını fln da oluştur. Son teknoloji kodlarla yaz. md kısımlarını dinle test fln da yaz mutlaka." talimatı doğrultusunda; yeni nesil online takı merasimi, kişiye özel interaktif davetiye tasarımcısı, LCV katılım bildirim sistemi içeren web platformunun geliştirilmesi, Trello panosu ve kartlarının oluşturulması, Antigravity IDE'ye kaydedilmesi, %100 otomatik testlerinin yazılması, GitHub'a pushlanması ve Vercel'e deploy edilmesi.

#### Teknik Kararlar ve Mimari
1. **Frontend Mimarisi**:
   - Modern HTML5, Responsive CSS3 (Glassmorphism, Altın Varak ve Lüks Bordo Kadife paleti, CSS Custom Properties), Vanilla JavaScript (ES Modules).
   - Balmumu mühür (Wax Seal) açılış animasyonu, canlı altın/konfeti efektleri ve Web Audio API ile sıfır harici paket bağımlılığı.
2. **Online Takı Merasimi**:
   - Gram Altın (24K/22K), Çeyrek Altın, Yarım Altın, Tam Altın, Bilezik ve Özel Tutar/IBAN ile takı takma.
   - Tebrik mesajı, isim ve gizli/açık takı seçimi.
   - Toplanan altın ve nakit istatistikleri.
3. **İnteraktif Davetiye Tasarımı & Kişiye Özel LCV (RSVP)**:
   - 4 lüks şablon (Altın Varak, Kraliyet Kadifesi, Bohem Çiçek, Modern Minimal).
   - "Katılıyor musunuz?" (Evet / Hayır), kişi sayısı, çocuk sayısı ve menü tercihleri.
   - Misafir adına özel URL üretimi (`?guest=Isim`) ve tek tıkla WhatsApp paylaşımı.
4. **Trello Panosu & Kartı**:
   - Pano: [Dijital Takı & Davetiye](https://trello.com/b/wbCzKcZP/dijital-tak%C4%B1-davetiye) (`6ac537683967924f37db897a`).
   - Kart: [Online Takı Merasimi & İnteraktif Davetiye ve LCV Platformu](https://trello.com/c/iFmINAqY/1-online-tak%C4%B1-merasimi-i%CC%87nteraktif-davetiye-ve-lcv-platformu) (`6ac537753b07c98a934a588d`).
5. **Antigravity Proje Kaydı (Madde 6)**:
   - `~/.gemini/config/projects/666eb824-6417-4452-b94e-852b77f5430d.json` oluşturuldu.
6. **Otonom Veri Yedekleme (Madde 17)**:
   - `src/backupService.js`: Takı kayıtları, davetiyeler ve LCV verileri için SHA-256 denetimli otonom yedekleme altyapısı.

#### Etkilenen Dosyalar ve Bileşenler
- [AGENTS.md](file:///Users/umut/mycodespaces/dijital-taki-davetiye/AGENTS.md)
- [CLAUDE.md](file:///Users/umut/mycodespaces/dijital-taki-davetiye/CLAUDE.md)
- [README.md](file:///Users/umut/mycodespaces/dijital-taki-davetiye/README.md)
- [WORKLOG.md](file:///Users/umut/mycodespaces/dijital-taki-davetiye/WORKLOG.md)
- [.gitignore](file:///Users/umut/mycodespaces/dijital-taki-davetiye/.gitignore)
- `index.html`, `assets/css/style.css`, `assets/js/main.js`
- `assets/logo.svg`, `public/favicon.svg`, `public/favicon.ico`
- `src/invitationData.js`, `src/backupService.js`, `scripts/backupTakiData.js`
- `tests/site.test.js`, `tests/taki.test.js`, `tests/backup.test.js`
- `package.json`, `vercel.json`

#### Mevcut Durum ve Doğrulama
- **Otomatik Testler**: 44 birim ve entegrasyon testi koşturuldu, 44/44 (%100) başarıyla tamamlandı (`node --test tests/*.test.js`).
- **Otonom Yedekleme**: Rule 17 standardı uyarınca `npm test` ve `npm run build` öncesinde `scripts/backupTakiData.js` çalıştırılarak `data/backups/taki_latest_backup.json` ve `taki_checksums.json` otonom üretildi.
- **Firebase Metrikleri (Madde 18)**: `hopem-software-cloud` projesi altında `1:691994382715:web:e2124c561fffcadb232dde` web app'i oluşturuldu; `src/firebaseMetrics.js` ile sayfa görüntülemeleri, takı merasimi, LCV gönderimleri ve web vitals telemetrisi bağlandı.
- **Zorunlu Kod Linting (Madde 20)**: `scripts/lintCheck.js` ile 12 dosya statik analizi ve sözdizimi denetlendi; 0 hata ile %100 temiz onaylandı.
- **Üst Düzey Güvenlik (Madde 11 & 14)**: Sıkı CSP (`connect-src` Firebase & Google Analytics izni ile), HSTS, X-Content-Type-Options nosniff, X-Frame-Options DENY devreye alındı.
- **GitHub**: Özel repo [`umutocguder/dijital-taki-davetiye`](https://github.com/umutocguder/dijital-taki-davetiye) güncellendi.
- **Vercel Canlı Dağıtımı**: [`https://dijital-taki-davetiye.vercel.app`](https://dijital-taki-davetiye.vercel.app) üzerinden HTTP/2 200 OK ile güncel sürüm yayında.
- **Trello**: Kart `Yayında` listesinde güncel teknik not ile takipte.

---

### [2026-10-07 09:20] - Firebase Metrik Takibi (Madde 18), Linting Standardı (Madde 20) ve Güvenlik Sıkılaştırması
- **Görev ve Amaç**: Kullanıcının talimatı doğrultusunda Firebase metrik telemetrisi ve statik linting kancaları eklendi.
- **Teknik Kararlar**: `hopem-software-cloud` üzerinde Firebase Web App açıldı, `src/firebaseMetrics.js` oluşturuldu, `scripts/lintCheck.js` ile Rule 20 sağlandı.

---

### [2026-10-07 09:27] - Üst Düzey Güvenlikli Yönetici Girişi, Görsel Canvas CAPTCHA, Honeypot Tuzakları ve Admin Paneli
- **Görev ve Amaç**: Kullanıcının "login olma koyusun. Capthca gibi şeyler eklensin. Güvenlik önlemleri üst düzeyde olsun." talimatı doğrultusunda düğün organizatörü / çift için uçtan uca kurumsal güvenlikli oturum açma, bozulmalı görsel CAPTCHA motoru, anti-bot honeypot mekanizmaları, brute-force & hız sınırlama koruması ve çift yönetim paneli geliştirildi.
- **Teknik Kararlar & Mimari**:
  1. **`src/securityService.js` Modülü**:
     - **Görsel Distortion CAPTCHA Motoru**: HTML5 Canvas üzerinde sinüzoidal eğrilik, gürültü çizgileri, noktalar ve rastgele rotasyonlu harfler çizen, tek kullanımlık (single-use) token ve 3 dakikalık TTL ile çalışan sıfır bağımlılıklı CAPTCHA sistemi.
     - **Brute-Force & Hız Sınırlama (Rate Limiting)**: 5 başarısız denemeden sonra istemciyi 60 saniye boyunca kilitleyen ve geri sayım sunan koruma mekanizması.
     - **Anti-Bot Honeypot Tuzakları**: Otomasyon botlarının form doldurma alışkanlığını yakalayan gizli tuzak alanları (`loginHoneypot`, `takiHoneypot`, `rsvpHoneypot`).
     - **Salted SHA-256 Şifreleme**: Web Crypto API (`crypto.subtle.digest`) ile tuzlanmış parola doğrulaması ve timing attack önleme (`timingSafeEqual`).
     - **Güvenli Oturum & Kriptografik Token**: 64 karakterlik rastgele oturum anahtarları, `sessionStorage` izolasyonu ve otomatik zaman aşımı.
     - **Güvenlik Denetim Günlüğü (Audit Ledger)**: Tüm kimlik doğrulama olaylarını ve bot engellemelerini zaman damgasıyla kaydeden iz kayıt defteri.
  2. **Kullanıcı Arayüzü & Yönetim Paneli**:
     - Navbar'da "Yönetici Girişi 🔐" butonu ve oturum açıldığında "👑 Yönetici Paneli" + "Çıkış 🚪" düğmeleri.
     - Şık Glassmorphism tasarımlı Giriş Modalı ve Canvas CAPTCHA yenileme (🔄) butonu.
     - **Yönetici Paneli (`#adminDashboardModal`)**:
       - *Sandık Kasası Tab'ı*: Gizli takılar dahil tüm hediyelerin gerçek gönderen isimleri ve tutarlarının listesi.
       - *LCV Misafir Listesi Tab'ı*: Tüm misafirlerin katılım, kişi sayısı, çocuk sayısı ve menü tercihleri.
       - *Güvenlik Günlüğü Tab'ı*: Canlı güvenlik ve giriş olayları.
       - *Şifreli Yedek İndir*: Tek tıkla JSON formatında veri dışa aktarımı.
  3. **Güvenlik Başlıkları & CSP**:
     - `vercel.json` ve `index.html` üzerinde sıkı Content-Security-Policy (CSP), HSTS preload, X-Content-Type-Options ve X-Frame-Options entegrasyonu.
- **Doğrulama**:
  - `tests/security.test.js` ve `tests/site.test.js` dahil olmak üzere 45 testin tamamı (%100) başarıyla geçti (`node --test tests/*.test.js`).
  - GitHub (`origin/main`) deposuna pushlandı, Vercel canlı dağıtımı güncellendi.

---

### [2026-10-07 09:32] - Kriptografik Token Yaşam Döngüsü, HMAC-SHA256 İmza & Kara Liste İptali (Kural 21 Tam Uyum)
- **Görev ve Amaç**: Kullanıcının "login koyduğun anda her türlü projede captcha aransın mdye yaz bunu. Güvenlik önlemlerini arttırsın login olduğu anda gereklilikleri sağlasın. tokenleri düzgünce yönetsin" talimatı ve Kural 21 uyarınca kısa ömürlü, HMAC-SHA256 ile imzalanan erişim tokenları, tahrifat önleme, zaman aşımı kontrolü, oturum kapatmada anında kara liste (token revocation blacklist) ve güvenli in-memory saklama standartları entegre edildi.
- **Teknik Kararlar & Mimari**:
  1. **`src/securityService.js` Kriptografik Token Motoru**:
     - `signAuthToken(payload, secret, expiresInMs)`: Web Crypto API HMAC-SHA256 (`crypto.subtle.sign`) ile başlık, yetki talepleri (claims), `jti` ve `exp` içeren 3 parçalı güvenli JWT-uyumlu imzalı token üretimi.
     - `verifyAuthToken(token, secret)`: Sabit süreli imza doğrulaması (`timingSafeEqual`), veri tahrifatı yakalama (`TOKEN_TAMPER_DETECTED`), zaman aşımı kontrolü ve kara liste sorgusu.
     - `revokeToken(token, reason)`: Çıkış anında token ve `jti` değerini `revokedTokensBlacklist` yapısına ekleyerek tek kullanımlık/iptal edilmiş tokenların tekrar kullanımını engelleyen mekanizma.
     - `authenticateAdmin`: Başarılı girişte oturum kaydının yanı sıra `accessToken` döndürür.
  2. **Otomatik Testler (`tests/security.test.js`)**:
     - Kriptografik HMAC-SHA256 imza doğrulama, tahrif edilmiş imza reddi, süresi dolmuş token reddi, çıkışta kara liste iptali ve hatalı token formatı senaryoları için 5 yeni otomatik birim testi eklendi.
     - Toplam 50/50 test (%100) başarıyla geçti (`node --test tests/*.test.js`).
  3. **Linting ve Dağıtım**:
     - Statik analiz sıfır hata ile tamamlandı (`node scripts/lintCheck.js`).
     - `npm run build` ile `public/` derleme çıktıları eşitlendi.

---

### [2026-10-09 11:15] - Otonom CI/CD Pipeline & Otomatik Versiyon Dağıtımı (v1.0.1)
- **Görev ve Amaç**: Kural 23 DevOps ve CI/CD standartları kapsamında GitHub Actions pipeline'ı, otomatik semantik versiyonlama (`patch`/`minor`/`major`) ve GitHub Release mekanizması kuruldu.
- **Teknik Kararlar**:
  - `.github/workflows/ci-cd.yml` eklendi (Node.js LTS, Rule 20 lint check, Rule 17 backup doğrulaması, `node --test tests/*.test.js`).
  - `scripts/bumpVersion.js` ile semantik versiyon artırma ve changelog otomasyonu sağlandı.
  - GitHub Actions run `#37903081685` %100 başarıyla tamamlandı ve `v1.0.1` GitHub Release paketi yayınlandı.
- **Doğrulama**:
  - Testler: 53/53 passed (%100).
  - GitHub Actions: All jobs passed.
  - Canlı Ortam: `https://dijital-taki-davetiye.vercel.app`

---

### [2026-10-21 09:45] - 11wedding Marka Dönüşümü ve Aydınlık Lüks (Luminous Pearl & Champagne Gold) Tasarım Revizyonu (v1.2.0)
- **Görev ve Amaç**: Kullanıcının "11wedding olsun bunun adı komple değiştir daha modern web sitelerine geçiş yap lütfen müşteri olarak görünce içim açılsın istyiyorum" talimatı doğrultusunda platformun adı baştan aşağı **11wedding** olarak yenilendi. Kullanıcıyı boğan koyu/ağır temadan kurtularak ferah, ışıltılı, iç açıcı ve modern lüks bir dünya standartlarında düğün platformuna dönüştürüldü.
- **Teknik Kararlar & Tasarım Sistemi**:
  1. **Marka & Kimlik**:
     - Yeni `11wedding` inci beyazı ve şampanya altını dairesel monogram logosu (`assets/logo.svg`, `public/favicon.svg`).
     - Marka adı tüm başlıklarda, OpenGraph, Twitter Cards, Schema.org ve arayüzde `11wedding` olarak güncellendi.
  2. **Aydınlık & İç Açıcı Tasarım Sistemi (Luminous Pearl & Champagne Gold)**:
     - Varsayılan palet ferah inci beyazı (`#faf7f2`), yumuşak şampanya gradyanları (`#f5efe6`), sıcak alabaster kartlar ve gül kuvars aksanlarına geçirildi.
     - Gece kullanımı veya zevke bağlı koyu ton isteyenler için modern **Midnight Luxe** koyu tema desteği ve tek tıkla geçiş sağlayan `#themeToggleBtn` eklendi; tercih `localStorage` üzerinde saklandı.
     - Modern Bento Grid mimarisi ile "Neden 11wedding?" bölümü (`#features-section`) ve "Mutlu Çiftlerimiz" referans vitrini eklendi.
     - Hero alanı şık güven rozetleri (`⚡ Anında FAST & Havale`, `🔒 256-Bit SSL`, `💎 %100 Otonom Yedekli`) ve modern interaktif sayaçlarla zenginleştirildi.
  3. **Mevcut Özelliklerin & Testlerin Korunması**:
     - Tüm test ID'leri (`#envelopeWrapper`, `#waxSealBtn`, `#taki-section`, `#takiModal`, `#rsvp-section`, `#rsvpForm`, `#designer-section`, `#loginModal`, `#loginCaptchaCanvas`, `#adminDashboardModal`, honeypotlar) eksiksiz korundu.
     - Otomatik test sayısı 54'e çıkarıldı ve %100 başarı sağlandı.
- **Doğrulama**:
  - `npm test`: 54/54 test passed (%100).
  - `npm run lint`: 0 hata, %100 temiz.
  - Otonom Yedek: `taki_latest_backup.json` ve `taki_checksums.json` güncellendi.





