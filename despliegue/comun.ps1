# Valores y funciones compartidos por los scripts de despliegue.
$Region = "us-central1"
$Zona = "us-central1-a"
$Vm = "postgres-gastos"
$Servicios = "auth", "movimientos", "presupuestos"

# Detiene el script si el comando externo falla.
function Invoke-Paso([string]$Nombre, [scriptblock]$Comando) {
    Write-Host "==> $Nombre" -ForegroundColor Cyan
    & $Comando
    if ($LASTEXITCODE -ne 0) { throw "Falló el paso: $Nombre" }
}