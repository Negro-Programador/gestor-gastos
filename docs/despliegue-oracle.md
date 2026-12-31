# Despliegue en Oracle Cloud (Always Free)

> Estado: archivos preparados. **Todavía no se han probado**: ni las imágenes ni los scripts se han ejecutado.

## Arquitectura

```text
Navegador ──HTTPS──> VM Ampere A1 (Docker Compose)
                      └─ web (Caddy): Angular y proxy /api
                           ├─ auth          (8081)
                           ├─ movimientos   (8082) ◄── presupuestos consulta aquí
                           ├─ presupuestos  (8083)
                           └─ db (PostgreSQL)   sin puertos publicados
```

## Tus pasos en la consola de Oracle

1. Crear la cuenta en <https://www.oracle.com/cloud/free/>. La **región principal** no se puede cambiar después.
2. No pasar la cuenta a *Pay As You Go*.
3. *Compute → Instances → Create instance*:
   - Imagen: **Canonical Ubuntu 24.04**.
   - Forma: **Ampere → VM.Standard.A1.Flex**, con **2 OCPU y 12 GB** (marcada como *Always Free eligible*).
   - Red: crear una VCN nueva con subred **pública** y **asignar IPv4 pública**.
   - Llaves SSH: *Generate a key pair* y **descargar la llave privada**.
4. En la subred de la VM → *Security List* → *Add Ingress Rules*: origen `0.0.0.0/0`, protocolo TCP, puertos de destino `80,443`.
5. Anotar la **IP pública** y la ruta del archivo de la llave.

Si aparece *Out of host capacity*, intenta más tarde o en otro dominio de disponibilidad. La máquina AMD de 1 GB no alcanza para este proyecto.

## Publicar

Desde `C:\workspace\control-gastos`, reemplazando la IP y la ruta de la llave:

```powershell
.\despliegue\oracle\subir.ps1 -Ip 0.0.0.0 -Llave C:\ruta\llave.key
```

La primera vez, `ssh` pregunta si confías en la máquina: se responde `yes`. El mismo comando sirve para publicar cambios; las claves y los datos se conservan.

El sitio queda en `https://<IP-con-guiones>.sslip.io`. `sslip.io` es un servicio externo gratuito que convierte ese nombre en la IP. Si el certificado falla, se puede usar un subdominio propio (por ejemplo de DuckDNS) con `-Dominio`.

## Costos y límites

Según terceros, en 2026 la asignación gratuita de Ampere A1 bajó a 2 OCPU y 12 GB. Confirma los límites vigentes en la consola y en <https://docs.oracle.com/en-us/iaas/Content/FreeTier/resourceref.htm>. Oracle puede recuperar máquinas gratuitas que permanezcan inactivas.

## Seguridad (evidencia para el informe)

- Solo se abren los puertos 22, 80 y 443.
- PostgreSQL y los microservicios no publican puertos; se ven únicamente dentro de la red de Docker.
- Tráfico cifrado con HTTPS.
- Un usuario y un esquema de base de datos por microservicio.
- Claves generadas al azar en la VM (archivo `.env`, fuera del repositorio).

## Probar en la nube

En la colección de Postman, cambiar la variable `baseUrl` por la URL pública y ejecutarla completa.

## Evidencias para capturar

Instancia en la consola, reglas de ingreso, `sudo docker compose ps` por SSH, la aplicación en la URL pública con el candado HTTPS y la colección de Postman pasando contra esa URL.
