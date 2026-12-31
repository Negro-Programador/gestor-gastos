# Publica los tres servicios en Cloud Run y el frontend en Firebase Hosting.
param([Parameter(Mandatory)][string]$Proyecto)
$ErrorActionPreference = "Stop"
. "$PSScriptRoot\comun.ps1"
$raiz = Split-Path $PSScriptRoot -Parent

Invoke-Paso "Seleccionar proyecto" { gcloud config set project $Proyecto }
$numero = gcloud projects describe $Proyecto --format="value(projectNumber)"
$cuenta = "serviceAccount:$numero-compute@developer.gserviceaccount.com"
Invoke-Paso "Permiso para leer secretos" { gcloud projects add-iam-policy-binding $Proyecto --member $cuenta --role roles/secretmanager.secretAccessor --condition None --format none }
Invoke-Paso "Permiso para construir imágenes" { gcloud projects add-iam-policy-binding $Proyecto --member $cuenta --role roles/run.builder --condition None --format none }

$ipDb = gcloud compute instances describe $Vm --zone $Zona --format="value(networkInterfaces[0].networkIP)"
if (-not $ipDb) { throw "No existe la VM. Ejecuta primero 1-infraestructura.ps1" }

# presupuestos va al final porque necesita la URL de movimientos.
foreach ($s in "auth", "movimientos", "presupuestos") {
    $variables = @(
        "DB_URL: 'jdbc:postgresql://${ipDb}:5432/control_gastos?currentSchema=$s'"
        "DB_USER: '${s}_app'"
        "SPRING_DATASOURCE_HIKARI_MAXIMUM_POOL_SIZE: '3'"
    )
    if ($s -eq "presupuestos") {
        $url = gcloud run services describe movimientos-service --region $Region --format="value(status.url)"
        $variables += "MOVIMIENTOS_URL: '$url'"
    }
    $archivo = Join-Path $env:TEMP "$s-env.yaml"
    [IO.File]::WriteAllLines($archivo, [string[]]$variables)
    try {
        Invoke-Paso "Desplegar $s-service" {
            gcloud run deploy "$s-service" --source "$raiz\services\$s-service" --region $Region --allow-unauthenticated `
                --memory 512Mi --cpu 1 --cpu-boost --min-instances 0 --max-instances 2 `
                --network default --subnet default --vpc-egress private-ranges-only `
                --env-vars-file $archivo --set-secrets "DB_PASSWORD=db-${s}:latest,JWT_SECRET=jwt-secret:latest"
        }
    } finally { Remove-Item $archivo }
}

Push-Location "$raiz\frontend"
try {
    Invoke-Paso "Compilar frontend" { npm ci }
    Invoke-Paso "Construir frontend" { npx ng build }
} finally { Pop-Location }

Push-Location $raiz
try { Invoke-Paso "Publicar en Firebase Hosting" { firebase deploy --only hosting --project $Proyecto } }
finally { Pop-Location }

Write-Host "Listo: https://$Proyecto.web.app" -ForegroundColor Green