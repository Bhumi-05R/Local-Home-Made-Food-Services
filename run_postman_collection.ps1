# Run Postman collection with Newman (PowerShell)
# Requires Node.js and newman: npm install -g newman

$collection = "postman_local_api_collection.json"
$environment = "postman_local_api_environment.json"

if (-not (Get-Command newman -ErrorAction SilentlyContinue)) {
  Write-Host "newman is not installed. Install with: npm install -g newman" -ForegroundColor Yellow
  exit 1
}

$newmanArgs = @(
  'run', $collection,
  '-e', $environment,
  '--reporters', 'cli'
)

Write-Host "Running newman with collection $collection and environment $environment"
newman @newmanArgs
