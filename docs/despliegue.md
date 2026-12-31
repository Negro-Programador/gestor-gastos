# Despliegue en Google Cloud

> Estado: archivos preparados. **Todavía no se han ejecutado contra Google Cloud** y las imágenes Docker no se han construido.

## Arquitectura

```text
Navegador
  └─ Firebase Hosting (Angular)
       ├─ /api/auth/**                              → Cloud Run: auth-service
       ├─ /api/categorias/**, /api/movimientos/**   → Cloud Run: movimientos-service
       └─ /api/presupuestos/**                      → Cloud Run: presupuestos-service
                                                          └─ consulta a movimientos-service
Cloud Run ──(red privada, VPC)──> VM e2-micro con PostgreSQL (sin IP pública)
```

Región: `us-central1`.

## Pasos manuales (los haces tú)

1. Crear la cuenta de Google Cloud y activar la facturación (pide tarjeta).
2. Crear un proyecto y anotar su **ID**.
3. En *Facturación → Presupuestos y alertas*, crear una alerta de 1 USD. La alerta avisa, **no detiene** los cobros.
4. En [console.firebase.google.com](https://console.firebase.google.com), agregar Firebase a ese mismo proyecto y aceptar sus términos.
5. Iniciar sesión en las herramientas, en una terminal nueva:

```powershell
gcloud auth login
```

```powershell
firebase login
```

## Despliegue

Desde `C:\workspace\control-gastos`, reemplazando `ID_DEL_PROYECTO`:

```powershell
.\despliegue\1-infraestructura.ps1 -Proyecto ID_DEL_PROYECTO
```

```powershell
.\despliegue\2-desplegar.ps1 -Proyecto ID_DEL_PROYECTO
```

La primera vez, `gcloud` puede preguntar si crea una llave SSH o un repositorio de imágenes: se responde que sí.

El sitio queda en `https://ID_DEL_PROYECTO.web.app`.

## Costos

| Recurso | Capa gratuita | A vigilar |
|---|---|---|
| VM e2-micro, disco estándar 30 GB | 1 VM al mes en `us-central1` | No cambiar el tipo de máquina ni de disco |
| IP pública de la VM | No incluida (unos 0,005 USD por hora) | El primer script la quita al terminar; si falla a mitad, vuelve a ejecutarlo o quítala en la consola |
| Cloud Run | Cuota mensual de peticiones y cómputo | Máximo 2 instancias por servicio, mínimo 0 |
| Secret Manager | 6 versiones activas | Se usan 4 |
| Artifact Registry | 0,5 GB | Tres imágenes pueden superarlo: borra las versiones antiguas |
| Firebase Hosting | 10 GB de almacenamiento | — |

Los límites cambian; confírmalos en <https://docs.cloud.google.com/free> antes de desplegar. Al terminar la materia, elimina el proyecto para evitar cobros.

## Seguridad (evidencia para el informe)

- PostgreSQL solo acepta conexiones desde la subred interna `10.128.0.0/20`.
- La VM no tiene IP pública; el acceso SSH es por IAP.
- Cada microservicio tiene su propio usuario de base de datos y su propio esquema.
- Las claves se generan al azar y se guardan en Secret Manager, no en el repositorio.
- Cloud Run permite acceso público; las rutas están protegidas con JWT.
- Swagger queda visible en la URL de cada servicio de Cloud Run.

## Evidencias para capturar

Consola de Compute Engine (VM sin IP externa), reglas de firewall, servicios de Cloud Run, secretos (solo los nombres), Firebase Hosting y la aplicación funcionando en la URL pública.
