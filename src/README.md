# Panel de cartera

Panel personal de inversión (estilo moneyheap) con los datos de eToro de Pablo.
Publicado en https://pablodoralanthesis.github.io/cartera/ (repo `pablodoralanthesis/cartera`).

## Cómo funciona

El panel es **un solo HTML generado**. No se edita a mano: se pisa al reconstruir.

```
original.html (estilos, datos, cálculos)  ─┐
fuentes de esta carpeta (*.js, app.css)   ─┼─► node build.js ─► panel.html / index.html
statement.json (extracto eToro)           ─┘
```

`build.js` toma del HTML original el `<style>`, el `<script>` y las secciones
(`s-hoy`),
las parchea y las inyecta en `shell.html` junto con los módulos de abajo.

### Reconstruir

```
node build.js "<original.html>" "<salida.html>"
```

En el repo: `node src/build.js src/original.html index.html` (da un resultado idéntico al publicado).

### Probar en local

```
node serve.js <carpeta con index.html>    # http://127.0.0.1:8765
```

## Archivos

| Archivo | Qué hace |
|---|---|
| `build.js` | Monta el panel (ver arriba). Lanza un error si el original no tiene la estructura esperada. |
| `shell.html`, `app.css` | Estructura de vistas y estilos nuevos (tema claro/oscuro, fuente Inter). |
| `pre.js` / `post.js` | Código que va antes/después del script original (vistas, menú ☰, Ctrl+K, tablas ordenables). |
| `dca.js` | Compra mensual automática (DCA) el **día 2**: unidades por activo con el cierre y el EUR/USD de ese día. Se guarda en `localStorage` (`carteraDCA2`), con Deshacer. Los meses hasta `STATEMENT.ym` los fija el extracto. |
| `hist.js` | Historial de precios 7d…máx con cursor. «Máx.» empalma un índice de referencia desde 1996 (`HPROXY`, línea discontinua). |
| `monthret.js` | Datos de la rentabilidad mensual. Las cifras oficiales de eToro están en el objeto `MR_ETORO`; los meses posteriores son estimación propia. |
| `proy.js` | Proyección (`simulate`, Club eToro, aportado frente a ganado, tabla por años) y Extracto eToro (cifras de `statement.json`). `barChart`: gráfico de barras común a las dos. |
| `insight.js`, `mood.js`, `preview.js`, `adddlg.js` | Resumen de 1/3/6/12 meses, estado de la cartera, vista previa de activos, diálogo «Añadir activo», tablas y paleta. |
| `extra.js` | Ideas de moneyheap: «La respuesta corta», indicadores técnicos y ficha «Sobre» (`ABOUT`) en la página del activo. |
| `diaria.js` | Edición diaria: Resumen, Movimientos, Rentabilidad (tú, índices y diferencia) y Eventos (`EVENTS` con fechas confirmadas, reglas orientativas, calendario económico y dividendos previstos de `lab.html`). |
| `cartera.js` | Cartera → Posiciones: resumen (con el coste anual de tus fondos), tabla única (peso, valor, resultado, precio medio), tus 5 mayores empresas sumando fondos y acciones, y reparto real frente al plan mensual. Las pestañas Mapa, Rentabilidad y Dividendos están en `lab.html`; Métricas, en `su.js`. |
| `evo.js` | `axChart`: gráfico de líneas común a Inicio, Cartera y Proyección. Inicio: gráfico de rentabilidad acumulada frente a los índices, tarjetas «Última sesión» y «Rentabilidad del año» y línea de estado de los precios. |
| `datos.js` | Lo ejecuta el workflow «Datos del panel» cada 12 h: noticias de Google News y eventos de impacto alto (Forex Factory) en `data/*.json`, que el panel lee desde GitHub Pages. |
| `nube.js` | Tras `datos.js`, en el mismo workflow: calcula en GitHub las compras del día 2 (`data/dca.json`, misma fórmula que `dca.js`) y los índices de referencia (`data/indices.json`). El panel mezcla las compras con lo del navegador. |
| `etoro.js` | En el workflow, con los secretos `ETORO_API_KEY` (clave pública) y `ETORO_USER_KEY` (privada, solo lectura): rentabilidad mensual y anual oficial de eToro → `data/rentabilidad.json`, que sustituye a `MR_ETORO` en el panel. |
| `etoro-pos.js` | En el workflow: posiciones reales (API `/trading/info/real/pnl` + nombres de instrumentos + saldo) → `data/posiciones.json`. Si tiene menos de 3 días, el panel usa esas unidades y costes en lugar del extracto + compras simuladas. El archivo es público: solo guarda lo que la web usa. Si la respuesta llega incompleta, conserva el anterior; y si pasan 30 h sin datos nuevos, el workflow sale en rojo. |
| `parse_statement.py` | Convierte el texto del extracto de eToro en `statement.json`. |
| `statement.json` | Posiciones, flujos y cifras oficiales del último extracto (17-11-2026). |
| `serve.js` | Servidor local de prueba. |

## Tareas habituales

### Cargar un extracto nuevo de eToro
1. Extrae el texto del PDF (por ejemplo, `pypdf`) a `st.txt`.
2. `python parse_statement.py st.txt statement.json`
   Si sale «Tickers sin nombre», añade el ticker a `NAMES` (y a `ORDER`) en el script.
3. Reconstruye y publica.

### Actualizar la rentabilidad mensual oficial
Ya no hace falta: `etoro.js` la descarga de la API de eToro dos veces al día (`data/rentabilidad.json`). `MR_ETORO` en `monthret.js` queda solo como respaldo.

### Publicar
1. Edita las fuentes **solo aquí, en `src/`** (es la única copia; la antigua carpeta `panel-src` ya no se usa).
2. Desde la raíz del repo: `node src/build.js src/original.html index.html`.
3. `git commit` y `git push` a `main`. GitHub Pages se actualiza solo.

## Avisos
- El workflow «Compra mensual» del repo está **desactivado** a propósito. El que funciona es «Datos del panel» (cada 12 h).
- Las compras del día 2 se calculan en GitHub (`data/dca.json`) y en el navegador; con las posiciones reales de eToro (`data/posiciones.json`) no se suman dos veces.
- Los datos de `data/` son públicos, como todo el repositorio.
- Las cotizaciones vienen de Yahoo a través de un proxy CORS. Si dejan de cargar, lo más probable es que el proxy esté caído.

### Fichas estilo Stock Unlock

`su-core.js` (descarga y normaliza api.stockunlock.com), `stockunlock.js` (lo ejecuta el workflow y escribe `data/stockunlock.json`)
y `su.js` (tabla «Métricas de tus activos» en Cartera y ficha completa en la página de cada activo; para tickers que no están
en el JSON consulta la API en vivo a través del proxy CORS). Los datos que Stock Unlock bloquea (marcadores 420.69 / 42069) se descartan.

La ficha tiene pestañas como Stock Unlock (General, Puntuaciones, Financieros y KPIs, Valoración, Dividendos, Analistas, Insiders,
Novedades, Previsiones; los ETF solo General, Puntuaciones y Dividendos). Sus datos pesados van en `data/su/<TICKER>.json`
y se cargan al abrir la pestaña (`su-tabs.js`).
