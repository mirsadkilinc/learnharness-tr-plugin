# LearnHarness Türkçe Dil Paketi (`tr-language-pack`)

[LearnHarness](https://github.com/amosblomqvist/learnharness) masaüstü uygulaması için topluluk tarafından geliştirilen **Türkçe dil paketi eklentisi** (`v0.9.x` uyumlu).

> **English summary:** Community Turkish language pack plugin for LearnHarness (`apiVersion: 1`). Translates the UI at the DOM layer with content protection, injects Turkish teaching instructions into `teacher`, `prober`, and `practice` agents, and includes a built-in untranslated-string coverage reporter.

## Özellikler
- **Arayüz Türkçeleştirme:** Menüler, ayarlar, butonlar, araç ipuçları, konuşma alanı yer tutucuları ve dinamik sayı/zaman ifadelerini DOM katmanında Türkçeye çevirir.
- **Türkçe Öğretim Talimatı:** `teacher`, `prober` ve `practice` ajanlarına Türkçe ders anlatımı, seviye tespiti, quiz ve bilgi grafiği kuralı enjekte eder.
- **İçerik Koruması:** Sohbet mesajlarına, kod bloklarına, LaTeX formüllerine, kullanıcı girdilerine ve PDF içeriğine dokunmaz.
- **Tek Tıkla Geçiş:** Kenar çubuğundaki **Türkçe / English** eylemiyle anında dil değiştirir; eklenti kapatıldığında orijinal İngilizceye döner.
- **Kapsama Raporu:** Çevrilmemiş İngilizce arayüz metinlerini toplayıp tek tıkla JSON olarak dışa aktarır.

---

## Kurulum

### Yöntem 1: Hazır Sürüm (ZIP) ile Kurulum (Önerilen)
1. **Releases** sayfasından son `tr-language-pack-vX.Y.Z.zip` dosyasını indirin.
2. ZIP içeriğini LearnHarness eklentiler klasöründe `tr-language-pack` adıyla açın (klasörün içinde `dist/manifest.json` bulunmalı):
   - **Windows:** `%APPDATA%\LearnHarness\data\plugins\tr-language-pack\dist\`
   - **macOS:** `~/Library/Application Support/LearnHarness/data/plugins/tr-language-pack/dist/`
   - **Linux:** `~/.config/LearnHarness/data/plugins/tr-language-pack/dist/`
3. LearnHarness'ı kapatıp yeniden açın (veya **Settings → Community Plugins** içinden yenile butonuna basın).
4. **Türkçe Dil Paketi** eklentisini etkinleştirin.

### Yöntem 2: Kaynaktan Kurulum
```bash
git clone https://github.com/mirsadkilinc/learnharness-tr-plugin.git
cd learnharness-tr-plugin
npm install
npm run install:local
```
Ardından LearnHarness'ı yeniden başlatıp **Settings → Community Plugins** altından **Türkçe Dil Paketi** eklentisini etkinleştirin.

---

## Katkıda Bulunma (Eksik Çeviriler)
1. Uygulama içinde **Türkçe Dil Durumu** görünümünü açın.
2. **Eksikleri JSON İndir** butonuna basarak çevrilmemiş arayüz metinlerini dışa aktarın.
3. Eksik metinleri `src/dictionary.core.ts`, `src/dictionary.settings.ts` veya `src/dictionary.plugins.ts` içine ekleyip Pull Request / Issue açın.

## Geliştirme ve Test
```bash
npm run typecheck
npm test
npm run build
npm run pack:release
```

## Lisans
[MIT](LICENSE)
