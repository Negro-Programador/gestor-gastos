$clave = Read-Host "Clave del usuario postgres" -AsSecureString
$env:DB_PASSWORD = (New-Object System.Net.NetworkCredential("", $clave)).Password
# Secreto para firmar los JWT; cambia en cada arranque, así que habrá que volver a iniciar sesión.
$bytes = New-Object byte[] 48
[Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
$env:JWT_SECRET = [Convert]::ToBase64String($bytes)
foreach ($servicio in "auth-service", "movimientos-service", "presupuestos-service") {
    Start-Process powershell -WorkingDirectory "$PSScriptRoot\services\$servicio" -ArgumentList "-NoExit", "-Command", ".\mvnw.cmd spring-boot:run"
}
Remove-Item Env:DB_PASSWORD, Env:JWT_SECRET