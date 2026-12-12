# Herramientas locales

Binarios que no van en git. Se instalan aquí cuando se necesiten:

- `rhubarb/` — Rhubarb Lip Sync **v1.14.0** (formas de boca desde el audio). https://github.com/DanielSWolf/rhubarb-lip-sync/releases
  Para reinstalar: bajar `Rhubarb-Lip-Sync-1.14.0-Windows.zip` y copiar el contenido de la carpeta del zip aquí (debe quedar `herramientas/rhubarb/rhubarb.exe`).
  Lo usan `scripts/boca.mjs` y `scripts/voces.mjs`, con `-r phonetic` (el reconocedor por defecto solo entiende inglés). Necesita `ffmpeg` en el PATH para convertir mp3 → wav.
- `piper/` — Piper TTS (voz local gratis), solo si no usamos ElevenLabs.
