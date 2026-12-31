# Matriz de casos de prueba

Ejecución automática: 30 de diciembre de 2026, entorno local. Salidas completas en `evidencias/pruebas/`.

| Grupo | Casos | Resultado |
|---|---|---|
| API (Postman, ejecutada con Newman) | 21 peticiones, 29 aserciones | Sin fallos |
| Unitarias e integración del backend (JUnit, Mockito, MockMvc) | 24 | Pasan |
| Unitarias del frontend (Vitest) | 4 | Pasan |
| Interfaz (funcionales y responsivas) | 10 | Ver detalle |
| Conexión con la nube | 3 | 2 pasan, 1 pendiente |

## 1. API (colección `postman/control-gastos.postman_collection.json`)

| ID | Caso | Método y ruta | Esperado | Resultado |
|---|---|---|---|---|
| API-01 | Registrar usuario | POST /api/auth/registro | 201 y token | Pasa |
| API-02 | Correo repetido | POST /api/auth/registro | 409 | Pasa |
| API-03 | Datos inválidos | POST /api/auth/registro | 400 | Pasa |
| API-04 | Iniciar sesión | POST /api/auth/login | 200 | Pasa |
| API-05 | Clave errada | POST /api/auth/login | 401 | Pasa |
| API-06 | Consultar perfil | GET /api/auth/me | 200 | Pasa |
| API-07 | Perfil sin token | GET /api/auth/me | 401 | Pasa |
| API-08 | Crear categoría | POST /api/categorias | 201 | Pasa |
| API-09 | Renombrar categoría | PUT /api/categorias/{id} | 200 | Pasa |
| API-10 | Crear movimiento | POST /api/movimientos | 201 | Pasa |
| API-11 | Monto negativo | POST /api/movimientos | 400 | Pasa |
| API-12 | Listar movimientos | GET /api/movimientos | 200, un registro | Pasa |
| API-13 | Actualizar movimiento | PUT /api/movimientos/{id} | 200, nuevo monto | Pasa |
| API-14 | Borrar categoría en uso | DELETE /api/categorias/{id} | 409 | Pasa |
| API-15 | Crear presupuesto | POST /api/presupuestos | 201, estado CERCA | Pasa |
| API-16 | Bajar el límite | PUT /api/presupuestos/{id} | 200, estado SUPERADO | Pasa |
| API-17 | Listar presupuestos | GET /api/presupuestos | 200, gasto calculado | Pasa |
| API-18 | Eliminar presupuesto | DELETE /api/presupuestos/{id} | 204 | Pasa |
| API-19 | Eliminar movimiento | DELETE /api/movimientos/{id} | 204 | Pasa |
| API-20 | Consultar eliminado | GET /api/movimientos/{id} | 404 | Pasa |
| API-21 | Eliminar categoría | DELETE /api/categorias/{id} | 204 | Pasa |

## 2. Unitarias e integración

| Servicio | Clase | Qué verifica | Pruebas |
|---|---|---|---|
| auth | `AuthServiceTest` | Correo repetido y contraseña incorrecta | 2 |
| auth | `AuthApiTest` | Registro, login, perfil, 400, 401 y 409 | 5 |
| movimientos | `MovimientoServiceTest` | Saldo y categoría con movimientos | 2 |
| movimientos | `MovimientoApiTest` | CRUD, monto negativo, datos ajenos, 401 y 409 | 5 |
| presupuestos | `PresupuestoServiceTest` | Estados normal, cerca y superado | 3 |
| presupuestos | `PresupuestoApiTest` | Cálculo, duplicado, categoría inexistente y 503 | 4 |
| los tres | `DocumentacionTest` | Especificación OpenAPI disponible | 3 |
| frontend | `app.spec.ts`, `agregados.spec.ts`, `meses.spec.ts` | Arranque, sumas de las gráficas y cambio de mes | 4 |

## 3. Interfaz

| ID | Caso | Resultado esperado | Resultado | Evidencia |
|---|---|---|---|---|
| UI-01 | Registro con campos vacíos | Mensaje en cada campo | Pasa | `evidencias/responsivo/*-validaciones.png` |
| UI-02 | Contraseña equivocada | "Correo o contraseña incorrectos" | Pasa | `evidencias/funcionales/ui02-contrasena-equivocada.png` |
| UI-03 | Registro, cierre e inicio de sesión | Entra y sale de la zona protegida | Pasa | `evidencias/funcionales/ui03*.png` |
| UI-04 | Crear categoría y movimiento | Aparecen en el listado y el resumen | Pasa (manual) | `evidencias/responsivo/*-movimientos.png` |
| UI-05 | Editar movimiento | El monto nuevo se muestra | Pasa | `evidencias/funcionales/ui05*.png` |
| UI-06 | Borrar categoría en uso | Mensaje de rechazo | Pasa | `evidencias/funcionales/ui06-categoria-en-uso.png` |
| UI-07 | Alertas de presupuesto | Avisos de "cerca" y "superado" | Pasa | `evidencias/responsivo/*-presupuestos.png` |
| UI-08 | Vista celular, 375 px | Sin desplazamiento horizontal en 7 pantallas | Pasa | `evidencias/responsivo/celular-*.png` |
| UI-09 | Vista tableta, 768 px | Sin desplazamiento horizontal en 7 pantallas | Pasa | `evidencias/responsivo/tableta-*.png` |
| UI-10 | Vista escritorio, 1366 px | Sin desplazamiento horizontal en 7 pantallas | Pasa | `evidencias/responsivo/escritorio-*.png` |

## 4. Conexión con la nube

URL pública (Google Cloud): <https://project-1898b2a9-22a1-44b1-953.web.app>. Ejecutado el 31 de diciembre de 2026.

| ID | Caso | Resultado esperado | Resultado |
|---|---|---|---|
| NUBE-01 | Abrir la URL pública | Carga con HTTPS | Pasa: `evidencias/nube/nube01-url-publica.png` |
| NUBE-02 | Registro e inicio de sesión desde la URL pública | El cliente se comunica con el backend | Pendiente |
| NUBE-03 | Colección de Postman contra la URL pública | 29 aserciones sin fallos | Pasa: `evidencias/nube/postman-nube.txt` |
