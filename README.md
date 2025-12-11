# 🥒 Jersey Pickles - Marquetas v2.0

Sistema de gestión de eventos rediseñado con mejor UX/UI para Jersey Pickles.

## ✨ Novedades v2.0

- 🎨 **Diseño completamente nuevo** - Más moderno y fácil de usar
- 📱 **Mobile-first** - Navegación inferior, botones grandes, FAB
- 🧙 **Wizard de creación** - Crear eventos paso a paso
- ✅ **Documentos con toggle** - Un click para marcar enviado
- 🚐 **Vista de estacionamiento** - Vans con colores por estado
- ⚡ **Acciones rápidas** - Dashboard con accesos directos
- 🎯 **Menos clicks** - Todo más accesible

## 🚀 Deploy en Vercel

```bash
# 1. Descomprimir y entrar
unzip jersey-events-frontend-v2.zip
cd jersey-events-frontend-v2

# 2. Subir a GitHub
git init
git add .
git commit -m "Frontend v2.0"
git remote add origin https://github.com/jerseypickles/jerseypickles-marquetas.git
git push -u origin main --force

# 3. En Vercel
# - Import del repo
# - Environment Variables:
#   VITE_API_URL = https://jersey-events-api-b7d02c5c7c8b.herokuapp.com
# - Deploy
```

## 📱 Screenshots

| Dashboard | Eventos | Crear Evento |
|-----------|---------|--------------|
| Cards de acciones rápidas | Lista agrupada por fecha | Wizard paso a paso |
| Stats visuales | Filtros por tipo | Selección de tipo visual |
| Eventos del día | Badges de estado | Tents con iconos |

## 🔐 Login

```
Email: admin@jerseypickles.com
Password: jerseypickles1515
```

## 📁 Estructura

```
src/
├── components/
│   └── Layout.jsx        # Nav inferior + sidebar desktop
├── context/
│   └── AuthContext.jsx   # Auth state
├── pages/
│   ├── Login.jsx         # Login mejorado
│   ├── Dashboard.jsx     # Acciones rápidas + stats
│   ├── Events.jsx        # Lista con filtros
│   ├── EventWizard.jsx   # ⭐ Crear en 4 pasos
│   ├── EventDetail.jsx   # Toggle docs + asignación
│   ├── Calendar.jsx      # Calendario compacto
│   ├── Staff.jsx         # Cards de personal
│   └── Vehicles.jsx      # ⭐ Vista estacionamiento
├── services/
│   └── api.js
├── App.jsx
├── main.jsx
└── index.css             # Tailwind + componentes
```

## 🛠️ Tech Stack

- React 18 + Vite
- Tailwind CSS (custom components)
- React Router 6
- Axios
- date-fns
- Lucide Icons

---

Made with 🥒 by Jersey Pickles
