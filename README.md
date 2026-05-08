# Multi-Efectos Web (Procesador de Voz)

¡Bienvenido al Procesador de Voz Multi-Efectos! Esta aplicación nació originalmente como un diseño en Csound y Cabbage, y ha sido portada completamente a la web utilizando **React** y **Tone.js**. 

En lugar de ser solo un reverberador, este proyecto ha evolucionado para convertirse en una **pedalera virtual completa** capaz de procesar audio en tiempo real directamente desde tu navegador.

## Características Principales

- **🎤 Procesamiento en Tiempo Real**: Utiliza la Web Audio API y la versatilidad de *Tone.js* para captar y procesar tu voz en directo.
- **🎛️ Pedalera Multi-Efectos**: Cuenta con tres módulos de efectos independientes, diseñados para recrear el comportamiento de tu sintetizador original:
  - **Reverb (Reverberación)**: Control de tamaño de la sala (Tamaño), filtro de amortiguación de altas frecuencias (F. Amortig) y cantidad de efecto (Mezcla).
  - **Delay (Retraso)**: Efecto de retraso con ajuste de tiempo de repeticiones (T. Retraso), cantidad de repeticiones continuas (Realimentación) y cantidad de efecto (Mezcla).
  - **Chorus**: Efecto de modulación para engrosar el sonido, con ajustes para la cantidad de voces (Voces), intensidad de modulación (Profundidad) y mezcla.
- **🔄 Selector Inteligente (Crossfade)**: Incluye pestañas interactivas que aseguran que solo estés aplicando un efecto a la vez. Al cambiar de módulo, la señal realiza una transición de mezcla cruzada (*crossfade*) muy suave para evitar sonidos secos o *clics* en tus altavoces.
- **🎚️ Nivel Maestro Constante**: Una perilla general de volumen que actúa al final de la cadena de audio. Esto te permite cambiar de efecto sin que el volumen suba o baje bruscamente, manteniéndote seguro. Además, incluye un botón de *Mute* dedicado.
- **✨ Interfaz de Usuario Premium**: Diseñada con una estética moderna de estilo *Glassmorphism*, animaciones sutiles y controles de perilla rotativa (*knobs*) totalmente interactivos; basta con hacer clic y arrastrar hacia arriba o hacia abajo.

## Instalación y Ejecución

Para probar este proyecto en tu entorno local, asegúrate de tener [Node.js](https://nodejs.org/) instalado.

1. **Abre tu terminal en la carpeta del proyecto (`reverb`).**
2. **Instala las dependencias** (solo es necesario hacerlo la primera vez):
   ```bash
   npm install
   ```
3. **Inicia el servidor de desarrollo**:
   ```bash
   npm run dev
   ```
4. Abre la URL local que indica la terminal en tu navegador favorito (habitualmente `http://localhost:5173/`).

## ¿Cómo empezar a usarlo?

1. Una vez abierto en el navegador, **sube un poco la perilla de Nivel Maestro** (por ejemplo, a `0.8`). Si está en `0`, no escucharás nada.
2. Haz clic en el botón **Iniciar Micrófono** y permite el acceso al mismo si el navegador te lo solicita.
3. Habla de forma normal, usa audífonos de preferencia para evitar retroalimentación en tu habitación.
4. Navega entre las pestañas de **Reverb**, **Delay** o **Chorus** y juega libremente con sus perillas. 
5. ¡Listo! Disfruta de la calidad de audio.

## Tecnologías Utilizadas

- **[React + Vite](https://vitejs.dev/)** para la estructura de la aplicación y renderizado ultrarrápido.
- **[Tone.js](https://tonejs.github.io/)** como motor de ruteo de Web Audio API para asegurar que los efectos sean matemáticamente precisos.
- **[Lucide React](https://lucide.dev/)** para los íconos limpios y vectoriales.
- **CSS Avanzado** para todo el apartado visual y responsivo de la aplicación.
