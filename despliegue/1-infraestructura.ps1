# Crea la VM con PostgreSQL y guarda las claves en Secret Manager.
# Se puede volver a ejecutar: reutiliza lo que ya existe.
param([Parameter(Mandatory)][string]$Proyecto)
$ErrorActionPreference = "Stop"
. "$PSScriptRoot\comun.ps1"
$sinSalto = New-Object System.Text.UTF8Encoding $false

Invoke-Paso "Seleccionar proyecto" { gcloud config set project $Proyecto }
Invoke-Paso "Activar APIs" { gcloud services enable compute.googleapis.com run.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com secretmanager.googleapis.com iap.googleapis.com }

if (-not (gcloud compute instances list --filter="name=$Vm" --format="value(name)")) {
    # Disco estándar de 30 GB y e2-micro: lo que cubre la capa gratuita.
    Invoke-Paso "Crear VM" { gcloud compute instances create $Vm --zone $Zona --machine-type e2-micro --image-family debian-12 --image-project debian-cloud --boot-disk-type pd-standard --boot-disk-size 30GB --tags postgres }
}
if (-not (gcloud compute firewall-rules list --filter="name=permitir-postgres-interno" --format="value(name)")) {
    Invoke-Paso "Firewall: PostgreSQL solo desde la subred" { gcloud compute firewall-rules create permitir-postgres-interno --network default --allow tcp:5432 --source-ranges 10.128.0.0/20 --target-tags postgres }
}
if (-not (gcloud compute firewall-rules list --filter="name=permitir-ssh-iap" --format="value(name)")) {
    Invoke-Paso "Firewall: SSH solo por IAP" { gcloud compute firewall-rules create permitir-ssh-iap --network default --allow tcp:22 --source-ranges 35.235.240.0/20 --target-tags postgres }
}

# Devuelve el valor del secreto; si no existe, lo crea con un valor aleatorio.
function Get-Secreto([string]$Secreto) {
    if (gcloud secrets list --filter="name~/$Secreto$" --format="value(name)") {
        return (gcloud secrets versions access latest --secret $Secreto)
    }
    $bytes = New-Object byte[] 32
    [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
    $valor = -join ($bytes | ForEach-Object { $_.ToString("x2") })
    $archivo = New-TemporaryFile
    try {
        [IO.File]::WriteAllText($archivo, $valor, $sinSalto)
        Invoke-Paso "Crear secreto $Secreto" { gcloud secrets create $Secreto --data-file "$archivo" } | Out-Host
    } finally { Remove-Item $archivo }
    return $valor
}

Get-Secreto "jwt-secret" | Out-Null

# Un usuario y un esquema por microservicio.
$sql = foreach ($s in $Servicios) {
    $clave = Get-Secreto "db-$s"
    "DO `$`$ BEGIN IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname='${s}_app') THEN CREATE ROLE ${s}_app LOGIN; END IF; END `$`$;"
    "ALTER ROLE ${s}_app PASSWORD '$clave';"
    "CREATE SCHEMA IF NOT EXISTS $s AUTHORIZATION ${s}_app;"
}
$plantilla = [IO.File]::ReadAllText("$PSScriptRoot\instalar-postgres.sh")
$guion = $plantilla.Replace("__SQL__", ($sql -join "`n")).Replace("`r`n", "`n")
$temporal = Join-Path $env:TEMP "instalar-postgres.sh"
try {
    [IO.File]::WriteAllText($temporal, $guion, $sinSalto)
    Write-Host "Esperando a que la VM acepte conexiones..."
    Start-Sleep -Seconds 45
    Invoke-Paso "Copiar instalador a la VM" { gcloud compute scp $temporal "${Vm}:instalar-postgres.sh" --zone $Zona --tunnel-through-iap }
    Invoke-Paso "Instalar PostgreSQL" { gcloud compute ssh $Vm --zone $Zona --tunnel-through-iap --command "sudo bash instalar-postgres.sh; estado=`$?; rm -f instalar-postgres.sh; exit `$estado" }
} finally { Remove-Item $temporal -ErrorAction SilentlyContinue }

# La IP pública se cobra por hora: solo se necesitaba para instalar.
$acceso = gcloud compute instances describe $Vm --zone $Zona --format="value(networkInterfaces[0].accessConfigs[0].name)"
if ($acceso) {
    Invoke-Paso "Quitar la IP pública" { gcloud compute instances delete-access-config $Vm --zone $Zona --access-config-name "$acceso" }
}
Write-Host "Infraestructura lista. Sigue con 2-desplegar.ps1" -ForegroundColor Green