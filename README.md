# ContralControl — App Móvil 📱

Aplicación React Native (Expo SDK 51) para el Sistema de Control de Contratistas de Entidades Públicas Colombianas.

[![Made with Expo](https://img.shields.io/badge/Made%20with-Expo-000020.svg?logo=expo)](https://expo.dev)
[![Supabase](https://img.shields.io/badge/Backend-Supabase-3ECF8E.svg?logo=supabase)](https://supabase.com)

## Pantallas

| Pantalla | Descripción |
|----------|-------------|
| 🔐 **Login** | Autenticación con Supabase Auth, credenciales demo |
| 📊 **Dashboard** | KPIs en tiempo real, contratos recientes, alertas |
| 📋 **Contratos** | Lista con scroll infinito, filtros por semáforo, búsqueda |
| 📄 **Detalle** | Info completa del contrato + documentos |
| 🔔 **Alertas** | Feed con prioridad, marcar leída, notificaciones push |
| 📁 **Documentos** | Filtros por estado de vencimiento |
| 👤 **Perfil** | Info del usuario, roles, logout |

## Roles soportados
- **Administrador** — acceso completo
- **Supervisor** — sus contratos asignados
- **Auditor** — solo lectura
- **Contratista** — sus propios expedientes

## Instalación rápida

```bash
# Clonar
git clone https://github.com/felgarsi1987/ContractorCO-Mobile.git
cd ContractorCO-Mobile

# Instalar dependencias
npm install

# Correr en desarrollo
npx expo start

# Escanear con Expo Go en Android/iOS
```

## Build para distribución

```bash
# Instalar EAS CLI
npm install -g eas-cli

# Login en Expo
eas login

# Build APK (Android)
eas build --platform android --profile preview

# Build IPA (iOS)
eas build --platform ios --profile preview
```

## Variables de entorno

Las credenciales de Supabase ya están incluidas en `src/services/supabase.js` para el entorno de demo.

Para producción, crear `app.config.js` con:
```js
export default {
  ...require('./app.json').expo,
  extra: {
    supabaseUrl: process.env.SUPABASE_URL,
    supabaseAnonKey: process.env.SUPABASE_ANON_KEY,
  }
};
```

## Estructura del proyecto

```
ContractorCO-Mobile/
├── App.js                        # Entry point
├── app.json                      # Configuración Expo
├── eas.json                      # Configuración EAS Build
├── src/
│   ├── navigation/
│   │   ├── AuthNavigator.js      # Stack: Login
│   │   └── AppNavigator.js       # BottomTabs + Stack
│   ├── screens/
│   │   ├── auth/LoginScreen.js
│   │   ├── dashboard/DashboardScreen.js
│   │   ├── contratos/ContratosScreen.js
│   │   ├── contratos/ContratoDetalle.js
│   │   ├── alertas/AlertasScreen.js
│   │   ├── documentos/DocumentosScreen.js
│   │   └── perfil/PerfilScreen.js
│   ├── components/
│   │   ├── ui/StatusBadge.js     # Semáforo vigente/proximo/vencido
│   │   ├── ui/KpiCard.js         # Tarjeta de métrica
│   │   └── layout/ScreenHeader.js
│   ├── hooks/useAuth.js          # Context de autenticación
│   ├── services/
│   │   ├── supabase.js           # Cliente Supabase con SecureStore
│   │   └── db.js                 # Capa de datos
│   └── utils/theme.js            # Design tokens
└── assets/                       # Iconos y splash
```

## Portal Web

El portal web complementario está en:
👉 [github.com/felgarsi1987/ContractorCO](https://github.com/felgarsi1987/ContractorCO)

---
**ContralControl** · Colombia 🇨🇴 · 2025
