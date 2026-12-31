# Envía el código a la VM de Oracle y levanta la aplicación.
param(
    [Parameter(Mandatory)][string]$Ip,
    [Parameter(Mandatory)][string]$Llave,
    # Sin dominio propio se usa sslip.io, que resuelve a la IP indicada en el nombre.
    [string]$Dominio = "$($Ip.Replace('.', '-')).sslip.io"
)
$ErrorActionPreference = "Stop"
. "$PSScriptRoot\..\comun.ps1"
$raiz = (Resolve-Path "$PSScriptRoot\..\..").Path
$paquete = Join-Path $env:TEMP "control-gastos.tar.gz"
$destino = "ubuntu@$Ip"

Push-Location $raiz
try {
    Invoke-Paso "Empaquetar el código" { tar -czf $paquete --exclude=node_modules --exclude=target --exclude=dist --exclude=.angular --exclude=.git --exclude=.env . }
    Invoke-Paso "Subir a la VM" { scp -i $Llave $paquete "${destino}:control-gastos.tar.gz" }
    Invoke-Paso "Instalar y levantar (tarda varios minutos)" { ssh -i $Llave $destino "mkdir -p control-gastos && tar -xzf control-gastos.tar.gz -C control-gastos && rm control-gastos.tar.gz && bash control-gastos/despliegue/oracle/instalar.sh $Dominio" }
} finally {
    Pop-Location
    Remove-Item $paquete -ErrorAction SilentlyContinue
}
Write-Host "Listo: https://$Dominio" -ForegroundColor Green