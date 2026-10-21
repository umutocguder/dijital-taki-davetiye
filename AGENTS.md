# 11wedding — Proje Standartları ve Mimari Kuralları

Bu doküman, `11wedding` (`dijital-taki-davetiye`) projesinin mimarisini, teknoloji yığınını, derleme/çalıştırma komutlarını ve yapay zeka modelleri için bağlayıcı geliştirme kurallarını belirler.

---

## 1. Proje Özeti ve Amacı
- **Proje Adı**: 11wedding — Yeni Nesil Lüks Dijital Takı & İnteraktif Davetiye Platformu (`dijital-taki-davetiye`)
- **Amaç**: Düğün, nişan, kına ve sünnet gibi özel etkinlikler için:
  1. **Online Takı Merasimi**: Fiziksel düğüne gelemeyen veya nakit taşımak istemeyen davetliler için sanal takı sandığı (Gram, Çeyrek, Yarım, Tam Altın, Bilezik ve FAST/IBAN/Kart ile hediye gönderme).
  2. **İnteraktif Davetiye Tasarımcısı**: Canlı şablon seçimi, altın varaklı/kadife zeminler, balmumu mühür açılışı animasyonu ve etkinlik detayları.
  3. **LCV / Katılım Durumu Takibi**: "Katılıyor musunuz?" anketi, kişi sayısı, çocuk sayısı ve menü tercihleri ile gerçek zamanlı LCV yönetimi.
  4. **Kişiye Özel Davetiye & WhatsApp Paylaşımı**: Misafir adına özel oluşturulmuş benzersiz bağlantılar ve tek tıkla mesaj şablonu.
- **Canlı Dağıtım**: Vercel (`https://dijital-taki-davetiye.vercel.app`)
- **Telif & Mülkiyet**: 11Hopem Proprietary License.

---

## 2. Teknoloji Yığını ve Standartlar
- **Frontend**: Modern HTML5, Modern CSS3 (Glassmorphism, CSS Custom Properties, Responsive Layout), Vanilla JavaScript (ES Modules, Canvas Altın Konfeti Motoru, Web Audio Tınıları).
- **Test Çatısı**: Node.js yerel test koşucusu (`node --test 'tests/**/*.test.js'`).
- **Otonom Yedekleme**: Madde 17 standardında `src/backupService.js` ile SHA-256 sağlama toplamlı self-backing sistemi.
- **Dağıtım**: Vercel Static Web Hosting & GitHub CI/CD.

---

## 3. Bağlayıcı Kurallar
1. **Kod Dili**: Kaynak kodları, değişken isimleri, fonksiyonlar, metotlar ve testler **HER ZAMAN İNGİLİZCE** yazılır.
2. **Kullanıcı Arayüzü**: Türk geleneklerine ve düğün/takı kültürüne uygun şık ve nezih Türkçe dilinde sunulur.
3. **11hopem İmzası**: Tüm kaynak kod dosyalarında `Created by 11Hopem` telif başlığı ve UI footer alanı yer alır.
4. **Zorunlu Marka Kimliği & Logo**: Özgün düğün yüzüğü & altın sikke temalı vektörel logo (`assets/logo.svg`, `public/favicon.svg`, `public/favicon.ico`).
5. **Kapsamlı SEO & Favicon**: Chrome ve mobil sekmelerinde özgün logo görünür; Open Graph, Twitter Card, Schema.org Event/Service JSON-LD yapısal verisi, `sitemap.xml` ve `robots.txt` eksiksizdir.
6. **Otonom Veri Yedekleme (Madde 17)**: `prebuild` ve `pretest` kancaları ile takı kayıtları, davetiyeler ve LCV verileri anlık olarak yedeklenir ve SHA-256 denetim günlüğü tutulur.
7. **%100 Test Başarısı**: Testler %100 geçmeden commit ve push yapılmaz.

---

## Git Branch Model — `master` = production, `dev` = UAT  (MANDATORY)

Set by Umut on 2026-10-15. **This overrides any earlier branch or tagging
instruction in this file**, including "auto-bump and tag on every push".

| Branch | Meaning | Rule |
|---|---|---|
| `master` | **Production** — what is live / shipped right now | Never commit directly. Only released code is merged in. |
| `dev` | **UAT** — where development happens; always ahead of or equal to `master` | All work lands here. |

The branch name `main` is not used.

**The agent manages branch switching, commits, merges and tags itself — it does
not ask Umut which branch to work on.**

1. A code change is requested → if on `master`, **switch to `dev` immediately**.
   The change and the commit go to `dev`.
2. Builds and packages are produced from `dev`.
3. The moment it goes live — App Store approval, Vercel production, delivery to
   the client — merge `dev` into `master`.
4. Tag on `master`: `v<version>` (e.g. `v1.0`, `v1.1`). **A tag is only ever
   created for a version that actually shipped.** Never tag on every push.
5. Development continues on `dev`. After the merge, `dev` and `master` are equal.

If a merge conflict appears, stop and tell Umut — do not resolve it alone.

Full rule: `/Users/umut/ai-context/kurallar/git-dal-modeli-master-dev.md`
