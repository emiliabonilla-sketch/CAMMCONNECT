# CAM UEES Connect

Plataforma web institucional para el **Centro de Arbitraje y Mediación de la Universidad Espíritu Santo (CAM UEES)** en Ecuador, diseñada para resolver dos desafíos críticos de gestión: **filtrar y validar jurídicamente los casos antes de su ingreso formal (triaje legal con IA)** y **calcular de forma transparente los costos, el 15% de IVA y los tiempos frente a la Función Judicial**.

## Funcionalidades Principales

1. **Asistente de Triaje Legal con IA (`Gemini 2.5 Flash` + Modo Simulado):**
   - Análisis de relatos libres y cláusulas arbitrales conforme a la **Ley de Arbitraje y Mediación del Ecuador (LAM)** y el **Art. 190 de la Constitución**.
   - Validación de materia transigible (`Viable`, `Viable con observaciones` o `No transigible`), recomendación del mecanismo ideal (`Mediación`, `Arbitraje` o `Justicia Ordinaria`) y detección de cláusulas patológicas.
   - Checklist interactivo personalizado según Persona Natural o Jurídica (cédula, RUC, nombramiento inscrito, contrato, comprobantes).
   - **Respaldo automático sin API Key:** si `GEMINI_API_KEY` está vacía o no configurada, el sistema opera sin errores mediante un motor jurídico simulado basado en la LAM.

2. **Simulador y Cotizador de Costos y Tiempos:**
   - Cálculo transparente para **Mediación** y **Arbitraje** (1 Árbitro Único o 3 Árbitros), con **Cuantía Determinada** o **Cuantía Indeterminada**.
   - Desglose automático de tasas administrativas, honorarios, **15% de IVA vigente en Ecuador**, esquema de pagos por etapas y comparativa visual de ahorro en tiempo y dinero frente a la Función Judicial.

3. **Generador de Solicitud Formal, Proforma y Vista Secretario CAM:**
   - Generación en tiempo real de la **Solicitud formal dirigida al Director del CAM UEES** y la **Proforma oficial de pago**, listas para descargar en Word (`.doc`) o imprimir/guardar en PDF.
   - Pestaña **"Vista Secretario CAM"** con bandeja pre-filtrada, métricas ejecutivas, filtros por estado/mecanismo y acciones de admisibilidad.

## Configuración Local

1. Instalar dependencias:
   ```bash
   npm install
   ```

2. Configurar la variable de entorno en `.env.local` (opcional para pruebas; si se deja vacía funciona en modo demostración simulado):
   ```env
   GEMINI_API_KEY=tu_clave_de_google_ai_studio
   ```
   Obtén una clave en: https://aistudio.google.com/apikey

3. Ejecutar en desarrollo:
   ```bash
   npm run dev
   ```
   Abrir [http://localhost:3000](http://localhost:3000).

## Despliegue en GitHub y Vercel / Railway

1. Subir el repositorio a GitHub (`.env.local` está excluido en `.gitignore`).
2. Importar el proyecto en **Vercel** (o **Railway**).
3. En las variables de entorno del proveedor (*Environment Variables*), agregar `GEMINI_API_KEY` si se desea usar la API real de Gemini.
4. Ejecutar el despliegue (`npm run build` / `npm start`).
