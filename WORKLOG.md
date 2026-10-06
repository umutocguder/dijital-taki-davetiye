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

#### Sıradaki Adımlar
1. Varlıkların, logo ve faviconların üretilmesi.
2. Davetiye stüdyosu, takı sandığı ve LCV motorunun kodlanması.
3. Otomatik testlerin çalıştırılması (%100 Başarı).
4. GitHub Private repo oluşturulması ve kodların pushlanması.
5. Vercel prod dağıtımının yapılması ve Trello kartının `Yayında` listesine taşınması.
