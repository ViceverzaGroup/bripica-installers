# Bripica Installers — Web comercial con IA

Landing de captación para **Bripica Installers** (Orlando, FL): energía solar residencial,
diagnóstico eléctrico, electricidad residencial y reformas del hogar.
Bilingüe **ES / EN**, responsive, con dos funciones de inteligencia artificial reales.

---

## 1. Arrancarla en tu ordenador

```bash
cd bripica-installers
npm install
cp .env.example .env.local     # y pega tu clave de Claude dentro
npm run dev
```

Abre <http://localhost:3100>.

> Sin clave de Claude la web funciona entera; solo el chat y la lectura automática de
> facturas quedan desactivados (la calculadora sigue funcionando escribiendo los datos a mano).

## 2. La única clave que necesitas

Edita `.env.local`:

```
ANTHROPIC_API_KEY=sk-ant-...     # console.anthropic.com → API keys
CHAT_MODEL=claude-haiku-4-5
EXTRACT_MODEL=claude-haiku-4-5
ADMIN_TOKEN=cambia-esta-contrasena
```

**Sobre el modelo:** Haiku 4.5 es el más rápido y barato, y es suficiente para el chat.
Para leer facturas también funciona bien, pero si veis fallos con fotos torcidas o con poca
luz, cambia solo esa línea a `EXTRACT_MODEL=claude-sonnet-5`. El coste por factura pasa de
céntimos a unos pocos céntimos más; el chat puede quedarse en Haiku.

La clave vive **solo en el servidor**. Nunca llega al navegador del visitante.

## 3. Las dos funciones de IA

### Asistente de chat (botón flotante)
Responde en español o inglés sobre autoconsumo, ahorro, crédito fiscal del 30%, net metering,
instalación, huracanes, baterías y mantenimiento. Tiene instrucciones explícitas para **no
inventar precios ni plazos** y para derivar al estudio gratuito o al teléfono.
Respuesta en streaming, palabra a palabra.

- Código: `app/api/chat/route.ts` (el prompt del sistema con todos los datos de Florida está ahí)
- Interfaz: `components/ChatWidget.tsx`

### Calculadora de ahorro (4 pasos)
1. **Factura** — el visitante sube foto o PDF; la IA extrae kWh, importe y compañía. Siempre
   puede corregir los datos a mano.
2. **Dirección** — geocodificación gratuita (OpenStreetMap). Si la dirección exacta no está
   mapeada, amplía la búsqueda automáticamente hasta encontrar el barrio.
3. **Tejado** — el visitante dibuja el polígono sobre imagen satélite y se calcula el área
   geodésica real y cuántos paneles caben.
4. **Email** — se guarda el contacto y se muestra el estudio: ahorro anual, amortización,
   sistema recomendado, desglose con el crédito del 30% y CO₂ evitado.

- Extracción: `app/api/extract-bill/route.ts`
- Cálculo: `lib/solar.ts` ← **todas las constantes económicas están aquí**
- Interfaz: `components/Calculator.tsx` y `components/calculator/RoofMap.tsx`

## 4. Ajustar los números al negocio real

Todo lo económico vive en `lib/solar.ts`. Lo que probablemente querréis tocar:

| Constante | Valor actual | Qué es |
|---|---|---|
| `COST_PER_WATT` | `2.85` | Precio instalado por vatio, en dólares |
| `SPECIFIC_YIELD` | `1450` | kWh al año por cada kW instalado en Orlando |
| `PANEL_WATTS` | `440` | Potencia del panel que instaláis |
| `DEFAULT_RATE` | `0.165` | Precio del kWh en Florida |
| `USABLE_ROOF_FRACTION` | `0.75` | Parte del tejado realmente aprovechable |
| `RATE_ESCALATION` | `0.035` | Subida anual estimada de la luz |

Cambiar un número aquí actualiza la calculadora, el chat y el panel de leads a la vez.

## 5. Dónde llegan los contactos

Cada email capturado se guarda en `data/leads.json` con su estudio completo.

- Panel: **<http://localhost:3100/admin>** (contraseña = `ADMIN_TOKEN`)
- Exportar a Excel: botón **CSV** dentro del panel

Cuando queráis avisos por email o un CRM, el punto de enganche es la función `saveLead`
en `lib/leads.ts`: ahí se añade el envío sin tocar nada más.

## 6. Publicarla

```bash
npm run build
```

Recomendado **Vercel**: se importa el repositorio, se pegan las variables de entorno
(`ANTHROPIC_API_KEY`, `ADMIN_TOKEN`) y se despliega.

> ⚠️ En Vercel el sistema de archivos es temporal, así que `data/leads.json` se borra en cada
> despliegue. Antes de lanzar la web en producción hay que mover los leads a una base de datos
> o a un envío por email (ver punto 5).

## 7. Antes de venderla / publicarla

- [ ] Sustituir las 4 fotos de `public/images/` por fotos reales de instalaciones de Bripica
      (mejor comercialmente y elimina la atribución obligatoria — ver `public/images/CREDITS.md`)
- [ ] Cambiar los 3 testimonios de ejemplo por reseñas reales (`lib/dict.ts` → `testimonials`)
- [ ] Añadir el email de contacto de la empresa (aún no lo tengo) en `lib/site.ts`
- [ ] Sustituir el logo SVG (`components/ui/Logo.tsx`) por el archivo original si se prefiere
- [ ] Revisar los precios de `lib/solar.ts` con los costes reales de la empresa
- [ ] Cambiar `ADMIN_TOKEN` por una contraseña fuerte

## 8. Estructura

```
app/
  page.tsx              Home
  admin/page.tsx        Panel de leads
  creditos/page.tsx     Atribución de imágenes
  api/chat              Asistente (streaming)
  api/extract-bill      Lectura de facturas con visión
  api/geocode           Direcciones (OpenStreetMap)
  api/lead              Guardar contacto + calcular estudio
  api/leads             Listado y exportación CSV
components/             Secciones, calculadora y chat
lib/
  dict.ts               TODOS los textos ES/EN
  solar.ts              Motor de cálculo
  site.ts               Datos de la empresa
  leads.ts              Almacenamiento de contactos
```

## 9. Aviso legal incluido

La web indica en tres sitios distintos que el resultado es **una estimación orientativa** y no
una oferta vinculante: bajo la calculadora, dentro del propio estudio y en el pie de página.
El chat lleva su propio aviso de que es un asistente con IA.
