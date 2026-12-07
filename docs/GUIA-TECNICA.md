# Guía Técnica del Proyecto

## Visualización 3D de CRYSTALS-Kyber-512

---

## Propósito de Este Documento

Este documento proporciona la información técnica necesaria para instalar, configurar y desarrollar el proyecto de visualización de CRYSTALS-Kyber-512. Para comprender los fundamentos conceptuales del algoritmo y su contexto criptográfico, consulte el documento [README.md](README.md). Para los detalles matemáticos formales, consulte [FUNDAMENTO-MATEMATICO.md](FUNDAMENTO-MATEMATICO.md).

---

## 1. Requisitos del Sistema

### 1.1 Software Requerido

| Componente | Versión Mínima | Recomendada |
|------------|----------------|-------------|
| Node.js | 22.22.3 en la serie 22, 24.15.0 en la serie 24 o 26.0.0 en la serie 26 | Serie 26, como en Docker |
| Bun | 1.4.2 | 1.4.2, como en Docker |

### 1.2 Navegador Web

La aplicación requiere un navegador moderno con soporte para:

- WebGL 2.0
- ECMAScript 2022
- CSS Grid y Flexbox

Consulta el [conjunto de navegadores compatibles con Angular 22](https://angular.dev/reference/versions#browser-support). El laboratorio requiere que WebGL 2 esté disponible en el dispositivo.

### 1.3 Hardware Recomendado

Para una experiencia óptima de visualización 3D:

- Procesador: 4 núcleos, 2.0 GHz o superior
- Memoria RAM: 8 GB mínimo
- GPU: Compatible con WebGL 2.0 (integrada o dedicada)
- Resolución de pantalla: 1920×1080 o superior

---

## 2. Instalación

### 2.1 Clonar el Repositorio

Obtenga una copia del código fuente desde el sistema de control de versiones:

```bash
git clone https://github.com/ramiro-zein/kyber-512-lattice-visualizer.git
cd kyber-512-lattice-visualizer
```

### 2.2 Instalar Dependencias

Instala las versiones registradas en `bun.lock`, igual que en Docker:

```bash
bun install --frozen-lockfile
```



### 2.3 Verificar la Instalación

Ejecute el servidor de desarrollo para confirmar que la instalación se completó correctamente:

```bash
bun run start
```

Si la instalación fue exitosa, verá un mensaje indicando que el servidor está activo en `http://localhost:4200/`.

---

## 4. Estructura del Proyecto

### 4.1 Árbol de Directorios

```
modelo-cifrado/
├── src/
│   ├── app/
│   │   ├── core/
│   │   │   ├── models/
│   │   │   │   └── kyber.types.ts
│   │   │   └── services/
│   │   │       ├── kyber-crypto.service.ts
│   │   │       └── three-visualization.service.ts
│   │   ├── components/
│   │   │   └── kyber-visualization/
│   │   │       ├── math-analysis-panel.component.ts
│   │   │       └── educational-panel.component.ts
│   │   ├── app.ts
│   │   ├── app.html
│   │   └── app.scss
│   ├── assets/
│   ├── environments/
│   ├── index.html
│   ├── main.ts
│   └── styles.scss
├── docs/
│   ├── README.md
│   ├── GUIA-TECNICA.md
│   ├── FUNDAMENTO-MATEMATICO.md
│   └── VISUALIZACION-3D-CRYSTALS-KYBER.md
├── angular.json
├── package.json
├── tsconfig.json
└── tailwind.config.js
```

### 4.2 Descripción de Directorios

| Directorio | Contenido |
|------------|-----------|
| `src/app/core/models/` | Definiciones de tipos TypeScript para estructuras matemáticas (polinomios, vectores, matrices) y estados criptográficos |
| `src/app/core/services/` | Servicios Angular que encapsulan la lógica criptográfica y de visualización |
| `src/app/components/` | Componentes de interfaz de usuario (paneles de análisis, controles) |
| `src/assets/` | Recursos estáticos (imágenes, fuentes) |
| `docs/` | Documentación del proyecto |

### 4.3 Archivos Principales

| Archivo | Responsabilidad |
|---------|-----------------|
| `kyber.types.ts` | Clase `Poly` (polinomios), tipos para estado criptográfico, interfaces de eventos |
| `kyber-crypto.service.ts` | Implementación de algoritmos Kyber (KeyGen, Encaps, Decaps) |
| `three-visualization.service.ts` | Motor de renderizado 3D, gestión de escena, animaciones |
| `app.ts` | Componente orquestador que coordina servicios y UI |
| `math-analysis-panel.component.ts` | Panel de estadísticas matemáticas en tiempo real |
| `educational-panel.component.ts` | Panel con explicaciones contextuales |

---

## 5. Arquitectura del Software

### 5.1 Diagrama de Componentes

```
┌─────────────────────────────────────────────────────────────┐
│                    App Component                            │
│  • Gestiona estado de UI                                    │
│  • Coordina interacción entre servicios                     │
│  • Maneja eventos de usuario                                │
└──────────────┬─────────────────────────┬────────────────────┘
               │                         │
               ▼                         ▼
┌──────────────────────────┐  ┌──────────────────────────────┐
│   KyberCryptoService     │  │  ThreeVisualizationService   │
│                          │  │                              │
│  • generateKeys()        │  │  • initialize()              │
│  • encrypt(bit)          │  │  • visualizeMatrix()         │
│  • decrypt()             │  │  • visualizeVector()         │
│  • Estado criptográfico  │  │  • animateTransmission()     │
│  • Emisión de eventos    │  │  • createLatticeStructure()  │
└──────────────┬───────────┘  └──────────────────────────────┘
               │
               ▼
┌──────────────────────────┐
│     Kyber Models         │
│                          │
│  • Clase Poly            │
│  • Operaciones de anillo │
│  • Distribución CBD      │
│  • Funciones auxiliares  │
└──────────────────────────┘
```

### 5.2 Principios de Diseño

El proyecto sigue los principios SOLID de diseño orientado a objetos:

**Responsabilidad Única (SRP)**

Cada servicio tiene una única responsabilidad bien definida:
- `KyberCryptoService`: Exclusivamente lógica criptográfica
- `ThreeVisualizationService`: Exclusivamente renderizado 3D
- Componentes: Exclusivamente presentación de UI

**Inversión de Dependencias (DIP)**

Los componentes dependen de abstracciones en lugar de implementaciones concretas, facilitando pruebas y mantenimiento.

**Segregación de Interfaces (ISP)**

Las interfaces expuestas por los servicios son mínimas y específicas para cada caso de uso.

### 5.3 Flujo de Datos

El proyecto utiliza programación reactiva mediante RxJS:

1. **Estado criptográfico**: Gestionado mediante `BehaviorSubject` en `KyberCryptoService`
2. **Eventos**: Las operaciones criptográficas emiten eventos observables
3. **Suscripción**: Los componentes se suscriben a los cambios de estado
4. **Actualización de UI**: Las actualizaciones se propagan automáticamente

```typescript
// Ejemplo de flujo reactivo
cryptoService.state$.subscribe(state => {
  if (state.publicKey) {
    visualizationService.visualizeMatrix(state.publicKey.A);
  }
});
```

---


## 6. Comandos Disponibles

### 6.1 Desarrollo

| Comando | Descripción |
|---------|-------------|
| `bun run start` | Inicia el servidor de desarrollo con HMR |
| `bun run watch` | Inicia la compilación continua sin servidor |
| `bun run test --no-watch` | Ejecuta una vez las pruebas de Vitest en Chromium sin interfaz gráfica |
| `bun run test --no-watch --coverage` | Ejecuta las pruebas y genera el informe de cobertura |

Antes de ejecutar las pruebas por primera vez, instala el navegador correspondiente a la versión de Playwright del proyecto.

```bash
bun run playwright install --only-shell chromium
```

### 6.2 Producción

| Comando | Descripción |
|---------|-------------|
| `bun run build` | Genera la compilación optimizada y prerenderiza las rutas públicas |
| `bun run serve:ssr:kyber` | Ejecuta con Node.js el servidor SSR de la compilación |
| `docker compose up --build` | Compila y sirve los archivos estáticos con Bun en el puerto 3000 por defecto |

### 6.3 Utilidades

| Comando | Descripción |
|---------|-------------|
| `bun outdated` | Compara las versiones de `bun.lock` con las publicadas |
| `bun audit` | Consulta avisos de seguridad de las dependencias |

### 6.4 Análisis

Para analizar el tamaño del bundle:

```bash
bun run build --stats-json
npx webpack-bundle-analyzer dist/kyber-512-lattice-visualizer/stats.json
```

---

## 7. Notas de Seguridad

### 7.1 Advertencia Importante

**Esta implementación es exclusivamente para propósitos educativos y de investigación.**

No utilice este código en aplicaciones de producción. Las siguientes limitaciones hacen que esta implementación sea inadecuada para entornos de seguridad real:

| Limitación | Riesgo |
|------------|--------|
| Uso de `Math.random()` | No es criptográficamente seguro; patrones predecibles |
| Sin protección de tiempo constante | Vulnerable a ataques de canal lateral (timing attacks) |
| Sin compresión de texto cifrado | Tamaños mayores que el estándar |
| Implementación en JavaScript | Menor control sobre gestión de memoria |

---

## Referencias Técnicas

### Documentación de Dependencias

- Angular: https://angular.dev/
- Three.js: https://threejs.org/docs/
- Tween.js: https://github.com/tweenjs/tween.js
- Tailwind CSS: https://tailwindcss.com/docs
- TypeScript: https://www.typescriptlang.org/docs/
- RxJS: https://rxjs.dev/guide/overview
