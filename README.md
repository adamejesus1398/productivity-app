# Sistema de Productividad Extrema - PWA

Una aplicación web progresiva (PWA) completa con 3 sistemas integrados de productividad.

## 🚀 Características

### 3 Planes Integrados

1. **🔄 REINICIO 30 DÍAS** - Productividad Extrema
   - Timeline diario con horarios específicos
   - Rutina mínima obligatoria (ejercicio, comidas, foco, sueño)
   - Bloques de formación progresivos
   - Tareas del hogar diarias
   - Seguimiento de progreso

2. **💰 ROADMAP FANTASMA** - Ingresos Automatizados
   - 4 bloques de construcción (30 días)
   - Tareas críticas que desbloquean días
   - Sistema de repetición si no completas tareas críticas
   - Herramientas y recursos sugeridos
   - Objetivos y resultados esperados claros

3. **🚫 ESCAPE DIGITAL** - Desintoxicación Digital
   - 3 fases de desintoxicación (30 días)
   - Regla del 100% de cumplimiento obligatorio
   - Apps prohibidas y límites de uso
   - Acciones productivas de reemplazo
   - Progreso semanal visual

### Funcionalidades PWA

✅ **Instalable** - Añade la app a tu pantalla de inicio  
✅ **Offline** - Funciona sin conexión a internet  
✅ **Persistencia** - Guarda tu progreso automáticamente  
✅ **Responsive** - Optimizada para móvil y desktop  
✅ **Rápida** - Carga instantánea con service worker

## 📱 Instalación

### En Móvil (iPhone/Android)

1. Abre la app en tu navegador móvil
2. Toca el banner "📱 INSTALAR EN PANTALLA DE INICIO"
3. O usa el menú del navegador:
   - **iPhone**: Safari → Compartir → Añadir a pantalla de inicio
   - **Android**: Chrome → Menú (⋮) → Añadir a pantalla de inicio

### En Desktop (Chrome/Edge)

1. Abre la app en Chrome o Edge
2. Busca el ícono de instalación en la barra de direcciones
3. O ve a Menú → Instalar aplicación

## 🎯 Cómo Usar

### Inicio Rápido

1. **Abre la app** - Verás el dashboard con estadísticas generales
2. **Selecciona un plan** - Toca uno de los 3 botones de navegación
3. **Completa tareas** - Marca las casillas según avances
4. **Progreso automático** - Tu progreso se guarda automáticamente

### Sistema de Progreso

- **Reinicio 30 Días**: Completa 80% del timeline + rutina mínima para avanzar
- **Roadmap Fantasma**: Completa todas las tareas críticas para desbloquear el siguiente día
- **Escape Digital**: Completa 100% de las acciones o el día se marca como fallido

### Estadísticas

- **Días Totales**: Suma de días completados en los 3 planes
- **Racha Actual**: Mayor racha consecutiva entre los 3 planes
- **Progreso**: Porcentaje total de completado (90 días en total)

## 🛠️ Desarrollo Local

### Requisitos

- Navegador web moderno (Chrome, Firefox, Safari, Edge)
- Servidor HTTP local (para probar PWA)

### Ejecutar Localmente

1. **Clona o descarga** el proyecto

2. **Inicia un servidor local**:
   ```bash
   # Con Python 3
   python -m http.server 8000
   
   # Con Node.js (npx)
   npx -y http-server -p 8000
   
   # Con PHP
   php -S localhost:8000
   ```

3. **Abre en el navegador**:
   ```
   http://localhost:8000
   ```

4. **Prueba la instalación PWA** en Chrome/Edge

## 📂 Estructura del Proyecto

```
productivity-app/
├── index.html           # Interfaz principal
├── app.js              # Lógica de la aplicación
├── manifest.json       # Configuración PWA
├── service-worker.js   # Cache offline
├── icons/              # Iconos de la app
│   ├── icon-152x152.png
│   ├── icon-180x180.png
│   ├── icon-192x192.png
│   └── icon-512x512.png
└── README.md           # Este archivo
```

## 💾 Almacenamiento de Datos

La app usa `localStorage` para guardar:
- Progreso de cada día en los 3 planes
- Estado de checkboxes y tareas
- Rachas y estadísticas
- Fechas de última actividad

**Nota**: Los datos se guardan localmente en tu navegador. No se sincronizan entre dispositivos.

## 🎨 Personalización

### Colores

Edita las variables CSS en `index.html`:

```css
:root {
    --primary-color: #d4af37;    /* Reinicio (dorado) */
    --secondary-color: #4caf50;  /* Roadmap (verde) */
    --tertiary-color: #ff5722;   /* Escape (rojo) */
}
```

### Datos

Los datos de los 30 días están en `app.js`:
- `Reinicio30DiasData` - Timeline, ejercicios, formación
- `RoadmapFantasmaData` - Tareas, objetivos, herramientas
- `EscapeDigitalData` - Acciones, apps prohibidas

## 🐛 Solución de Problemas

### La app no se instala
- Asegúrate de estar usando HTTPS o localhost
- Verifica que el navegador soporte PWA
- Limpia la caché y recarga

### El progreso no se guarda
- Verifica que localStorage esté habilitado
- No uses modo incógnito/privado
- Revisa la consola del navegador (F12)

### La app no funciona offline
- Instala la app primero
- Espera a que se cargue completamente una vez
- Verifica que el service worker esté registrado (DevTools → Application)

## 📄 Licencia

Este proyecto es de código abierto y está disponible para uso personal.

## 🙏 Créditos

Desarrollado con:
- HTML5, CSS3, JavaScript vanilla
- PWA APIs (Service Worker, Web App Manifest)
- LocalStorage API

---

**¡Empieza tu transformación hoy! 🚀**
