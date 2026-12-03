# Guía del proyecto

App web instalable (PWA) para consultar un listado de personas importado desde Excel o CSV. Funciona sin internet, guarda los datos cifrados en el dispositivo y permite buscar y copiar datos con un toque.

## Archivos
- `index.html`: toda la app (HTML, CSS y JS en un solo archivo, sin dependencias).
- `sw.js`: service worker para uso sin conexión.
- `manifest.json` e íconos: instalación como app.

Publicación: GitHub Pages, rama `main`, carpeta raíz. No hay paso de compilación.

## Al publicar cambios
Subir siempre **las dos** versiones al mismo número: la caché en `sw.js` (`const C = '...-vN'`) y la etiqueta visible `Versión N` al final de `index.html`. La página se pide primero a internet (máx. 4 s) y si no hay conexión se usa la copia guardada; así los dispositivos reciben la versión nueva al abrir la app con conexión. Versión actual: 11. Si cambia la lógica de importación, subir también `ENGINE` en `index.html`: las listas guardadas con otro `ENGINE` muestran un aviso para volver a importar.

## Requisitos que no se deben romper
1. Campos: nombre, documento de identidad, puesto, correo de trabajo y código. No agregar otros.
2. Solo se guardan esos 5 campos; el resto de columnas del archivo se descarta al importar.
3. Documento de identidad sin espacios, en pantalla y al copiar. Se muestra con la etiqueta "Documento".
4. "Copiar todo" copia solo los valores, uno por línea, en el orden de arriba.
5. Tocar cualquier dato lo copia. El nombre se muestra grande arriba de la tarjeta.
6. Búsqueda en vivo sin distinguir tildes ni mayúsculas; también por documento, correo y código.
7. Funciona sin conexión.
8. Seguridad: datos cifrados (AES-GCM, clave derivada del PIN con PBKDF2). PIN de 4 a 8 números, bloqueo automático en segundo plano, espera tras varios intentos fallidos. Nada se envía a servidores, salvo lo que el usuario abre a propósito con los botones de Jotform (ver abajo).
9. Interfaz mínima: el único botón de gestión es "Actualizar lista" y pide el PIN. Con la app bloqueada no se puede cargar ningún archivo (botón oculto y verificación en `importFile`). "Olvidé mi PIN" solo borra todo, confirmando con la palabra BORRAR.
10. La detección de columnas debe tolerar cambios de títulos y de orden sin modificar el código.

## Detección de columnas (`index.html`)
`mapFrom` asigna a cada campo la columna con mayor puntaje, empezando por la pareja más segura:
- `SYN`: títulos conocidos por campo; el primero de cada lista tiene más peso.
- `W` / `NO`: palabras del título que suman o restan.
- `colStats`: análisis del contenido (correos y su dominio, números de 13 dígitos, textos con forma de nombre, valores numéricos, valores únicos).
- Las correcciones manuales se recuerdan en el dispositivo y tienen prioridad.
- Si no hay suficiente seguridad, se abre la pantalla de revisión de columnas. Después de importar se muestra un registro de ejemplo para verificar.

## Confiabilidad de la importación (`build`)
- Solo se usa la hoja llamada "Hoja1" (o la primera hoja si no existe); las demás hojas se ignoran.
- Celdas combinadas hacia abajo se copian a cada fila; caracteres invisibles se eliminan.
- Columnas de respaldo: si la columna elegida está vacía en una fila, se usa otra con el mismo título o el mismo tipo de dato (correo solo del mismo dominio de trabajo; documento solo de 13 dígitos).
- Se omiten filas que no son personas (vacantes, totales, títulos de sección, encabezado repetido) y filas sin documento, correo ni código.
- Registros repetidos (mismo documento, correo o código) se unen completando datos.
- Botón "Ver fila del Excel" en cada tarjeta (solo en memoria, hasta cerrar la app): muestra todas las columnas de la fila original y cuáles usa la app. No se guarda.
- Tras importar se muestra un reporte: faltantes por campo, filas omitidas con su número, nombres extraños, repetidos y aviso de fórmulas sin resultado guardado.

## Actualizar la lista
Reemplaza toda la lista y muestra un resumen de altas, bajas y cambios. Si el archivo falla o se cancela, se conserva la lista anterior.

## Pruebas
Probar solo con datos inventados: títulos variados, columnas en otro orden y sin conexión. Ancho de pantalla de teléfono (360 a 390 px).

## Formatos
`.xlsx` (sin librerías, con `DecompressionStream`) y `.csv`. El `.xls` antiguo no se soporta.

## Jotform (Informe de Servicio Técnico)
Cada tarjeta tiene 3 botones (Escritorio, Portátil, Multifuncional) que abren `https://form.jotform.com/240294681505053` en el navegador con datos prellenados por enlace (`nombreUnico=valor`; casillas separadas por comas). No se modifica el formulario ni se envía nada: el usuario termina, firma y toca Finalizar.
- Configuración en `index.html`: `JF_URL`, `JF_FIJOS` (tipo de mantenimiento y Área de IT), `JF_PC` y `JF_CASOS` (textos y casillas de cada caso), `JF_PUESTOS` (opciones del campo Puesto; se elige solo si coincide ignorando tildes y mayúsculas).
- Los valores de listas y casillas deben ser idénticos a las opciones del formulario.
- Se dejan para llenar a mano: Agencia (no viene en el Excel), Activo, Modelo, Marca de computadoras, fotos y firmas.
- Nombres únicos de campos: nombreCompleto, agencia, puesto, email, activo, descripcion, marca, modelo, tipoDe84, fallaDetectada, observacionesFallas, escribaUna89 (computadoras), software94, dispotivosMouse, actividadesRealizadas90 (impresoras), actividadesRealizadas114 (sistemas complementarios), informe, recomendaciones, areaDe109.
