# Mom's Photo Studio

**Offline AI: 257 MB one-time download / オフラインAI：初回のみ 257 MB ダウンロード**

A simple, free photo editor for the phone. No ads, no login.

Live: https://gutsmcd-cmd.github.io/moms-photo-studio/

Fix (crop, turn, brighter/darker, color filters, red eyes, remove things, blur background, sharper), Add (words, shapes, another picture with cut-out), Style (paint my photo in a style), Done (save, share, print).

Remove things (LaMa), Sharper (Real-ESRGAN) and cut-outs (RMBG-1.4) run on the phone (LaMa 208 MB, RMBG-1.4 44 MB, Real-ESRGAN 4.9 MB; each tool downloads only its own model, 257 MB for all three). "Paint my photo in a style" tries free Hugging Face Spaces (FLUX.1 Kontext, then Qwen Image Edit); if they are busy, a simple painter on the phone is offered instead.

## Offline AI download / オフラインAIのダウンロード

Tap **Download offline AI** once (Wi-Fi recommended). The model files come from this same site, in small parts that are each checked (SHA-256). If the connection drops it retries by itself and continues where it left off, even after closing the app. When the card says **Ready**, the AI works with no internet, in the browser, the installed app (PWA) and the Android app alike.

「オフラインAIをダウンロード」を一度押すだけ（Wi-Fi推奨）。モデルはこのサイトから小分けで届き、1つずつ検査（SHA-256）します。途中で切れても自動で再試行し、アプリを閉じても続きから再開。「準備完了」と出たら、ブラウザ・ホーム画面アプリ・Androidアプリのどれでもネットなしで使えます。
