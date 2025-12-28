# Load environment variables from .env file
# NOTE: For better cross-platform compatibility, use the npm scripts instead:
# npm run prisma:generate
# npm run prisma:push
Get-Content .env | ForEach-Object {
    if ($_ -match '^([^=]+)=(.*)$') {
        $key = $matches[1]
        $value = $matches[2]
        Write-Host "Loading: $key"
        Set-Item -Path "env:$key" -Value $value
    }
}
