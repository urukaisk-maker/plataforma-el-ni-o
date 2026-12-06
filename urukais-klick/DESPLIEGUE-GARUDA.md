# 🐧 Urukais KLick en Garuda Linux — descarga y despliegue

> Guía para descargar, instalar y desplegar **Urukais KLick** en un PC con **Garuda Linux** (base Arch). Hay 3 caminos: **A)** descarga directa con script automático (recomendado), **B)** clonación manual con Git, **C)** despliegue público en GitHub Pages.

---

## A) Descarga directa + script automático ⭐

1. Descarga **`urukais-klick-garuda.zip`** (o `.tar.gz`) desde GitHub / el archivo adjunto y descomprímelo:

   ```bash
   unzip urukais-klick-garuda.zip      # o: tar -xzf urukais-klick-garuda.tar.gz
   cd urukais-klick
   ```

2. Dale permiso y ejecútalo:

   ```bash
   chmod +x instalar-garuda.sh
   ./instalar-garuda.sh
   ```

   El script hace todo solo:
   - 📦 Instala `git`, `nodejs`, `npm`, `base-devel` y `python` con `pacman`
   - 📦 Ejecuta `npm install` (incluye `sharp` para el optimizador por terminal)
   - 🖥️ Crea el acceso directo «⚡ Urukais KLick» en el menú de aplicaciones
   - 🌐 Arranca la web en **http://localhost:3000** y abre el navegador

3. Opciones útiles:

   ```bash
   ./instalar-garuda.sh --servicio   # servicio systemd: arranca solo al iniciar Garuda
   ./instalar-garuda.sh --no-abrir   # instalar sin abrir el navegador
   ```

   Con `--servicio` lo controlas con:
   `systemctl --user status|stop|restart urukais-klick`

## B) Instalación manual con Git (sin descargar el zip)

Garuda ya trae `git` y Node/npm en los repos oficiales:

```bash
# 1. Dependencias del sistema (Node 18+ requerido)
sudo pacman -Syu --needed git nodejs npm base-devel python

# 2. Clonar tu repositorio (rama de Urukais KLick)
git clone -b arena/58e00e2e-plataforma-el-ni-o https://github.com/urukaisk-maker/plataforma-el-ni-o.git
cd plataforma-el-ni-o/urukais-klick

# 3. Dependencias del proyecto (sharp incluido)
npm install

# 4. Desplegar en local — elige una:
npm start                                          # serve en :3000
python3 -m http.server 3000 --bind 0.0.0.0         # sin descargar nada extra
```

Abre **http://localhost:3000**. Desde otros dispositivos de tu red local: `http://<IP-de-tu-Garuda>:3000` (la IP sale con `hostname -I`).

> 🔥 **Firewall:** si no accedes desde la red local, abre el puerto (según tu firewall):
> `sudo ufw allow 3000/tcp` · o · `sudo firewall-cmd --permanent --add-port=3000/tcp && sudo firewall-cmd --reload`

## C) Despliegue público en GitHub Pages 🌍

Para que la web tenga URL pública (`https://urukaisk-maker.github.io/...`):

1. Haz una **Pull Request** de la rama `arena/58e00e2e-plataforma-el-ni-o` a `main` y mergeala (o sube la carpeta `urukais-klick/` a la raíz de `main`).
2. Copia el workflow a la raíz del repo: `.github/workflows/deploy.yml` (ya viene preparado en `urukais-klick/.github/workflows/`).
3. En GitHub: **Settings → Pages → Source → GitHub Actions**.
4. Haz `git push` a `main` y sigue el despliegue en la pestaña **Actions** 🚀.

Alternativa rápida sin GitHub: entra en **netlify.com → Drop**, arrastra la carpeta `urukais-klick` y tendrás URL pública en segundos.

---

## 🧩 Probar los módulos por terminal (en Garuda)

```bash
node scripts/scaffold.js landing mi-proyecto
node scripts/audit.js mi-proyecto --out informe
node scripts/optimize-images.js assets/img dist/img
node scripts/component.js TarjetaProducto
node scripts/md-to-html.js contenido dist
node scripts/monitor.js sites/sites.json
node scripts/report.js informe/informe.json informe-cliente.html
```

Para las alertas Slack del monitor: `SLACK_WEBHOOK_URL="https://hooks.slack.com/…" node scripts/monitor.js sites/sites.json`

## 🛠️ Solución de problemas

| Problema | Solución |
|---|---|
| `pacman` falla / claves GPG | `sudo pacman -Sy archlinux-keyring && sudo pacman -Syu` y reintenta |
| `sharp` no compila | Instala `base-devel python` (el script lo hace) y repite `npm install` |
| Puerto 3000 ocupado | Cambia el puerto: `python3 -m http.server 5173 --bind 0.0.0.0` |
| No abre el navegador | Abre tú mismo http://localhost:3000 |
| `xdg-open` no funciona | Sirve con `npm start` y entra manualmente en la URL |
| Monitor dice «Sin acceso CORS» en la web | Normal en algunos sitios: usa `node scripts/monitor.js sites/sites.json` |

---

⚡ **Urukais KLick** · Manuel Casimiro Carrasco · Garuda Linux 🐧
