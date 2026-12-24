# OmniBox Studio 1.1.0 — Düzeltilmiş & Görsel Olarak Güçlendirilmiş Sürüm

## Kurulum ve Çalıştırma
1. Bu arşivi mevcut `OmniBoxStudio` klasörünüzün üzerine açın (veya temiz bir klasöre çıkarın).
2. Bağımlılıklar kurulu değilse:
   ```bat
   pip install -r requirements.txt
   ```
3. Başlatmak için:
   - `OmniBox_Baslat.bat` dosyasına çift tıklayın veya `python launcher.py` çalıştırın.

## Çözülen Kritik Hatalar
- **inspector.py (satır 941 & 1400)**: `IndentationError: unexpected indent`, erken `_finalize()` çağrısı ve `el if` sözdizimi + `NameError` hatası düzeltildi; `.apk/.aab` desteği `retarget_inspection` ve `_detect_engine` içine temizce entegre edildi.
- **index.html**: 7 kez tekrarlanan `tailEl` / `dsb` tanımlarının yol açtığı ölümcül `Uncaught SyntaxError: Identifier 'tailEl' has already been declared` hatası, 7 kez tekrarlanan `local-android` DOM blokları ve eksik `checkAndroidTools()`, `launchAndroidApk()`, `openDetectedLocalUrl()` JS fonksiyonları tamamlandı.
- **app.py**: 7 kez kopyalanmış `/api/android/tools` ve `/api/session/{session_id}/android-launch` rotaları teke indirildi; yerel web sunucuları için `/api/open-loopback-webapp` eklendi; `Downloads/Desktop` kök klasörlerinin tümünü tarama/kopyalama hatası engellendi; `.svg` XSS önlemi alındı.
- **sandbox_manager.py**: `psutil.Process` önbelleklemesi ile gerçek CPU% ölçümü düzeltildi; Python süreçleri için `PYTHONUNBUFFERED=1` ve `PYTHONIOENCODING=utf-8` eklendi; paylaşılan kullanıcı klasörlerinde `_sync_game_saves` koruması eklendi.
- **launcher.py**: Port 8080 başka bir uygulama tarafından doluysa boş porta otomatik geçiş ve dosya kilidi sızıntısı giderildi.
