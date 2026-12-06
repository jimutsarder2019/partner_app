param (
    [ValidateSet("build","publish")]
    [string]$Action
)

$ErrorActionPreference = "Stop"

$APP_NAME="partner-app"

if (-not $Action) {
    Write-Host "Usage:"
    Write-Host "  .\deploy.ps1 build"
    Write-Host "  .\deploy.ps1 publish"
    exit 1
}

# -----------------------------
# ASK ENVIRONMENT
# -----------------------------
$ENVIRONMENT = Read-Host "Deploy to which environment? (dev/prod)"

if ($ENVIRONMENT -ne "dev" -and $ENVIRONMENT -ne "prod") {
    Write-Host "Invalid environment. Use dev or prod."
    exit 1
}

if ($ENVIRONMENT -eq "dev") {
    $SERVER="yohannis@3.15.214.232"
    $BASE_DIR="/home/yohannis/partner-app-dev"
    $ENV_FILE=".env.local"
}

if ($ENVIRONMENT -eq "prod") {
    $SERVER="yohannis@3.138.36.240"
    $BASE_DIR="/home/yohannis/partner-app-prod"
    $ENV_FILE=".env.production"
}

# -----------------------------
# BUILD MODE
# -----------------------------
if ($Action -eq "build") {

    Write-Host "Resolving version from Git..."

    $commit = git rev-parse --short HEAD
    $branch = git rev-parse --abbrev-ref HEAD
    $branch = $branch -replace '/', '-'

    $VERSION="$ENVIRONMENT-$branch-$commit"

    Write-Host "Version: $VERSION"

    # Clean dist
    Remove-Item dist -Recurse -Force -ErrorAction Ignore
    New-Item -ItemType Directory -Path dist\$APP_NAME | Out-Null

    Write-Host "Installing dependencies..."
    pnpm install --frozen-lockfile

    Write-Host "Using environment file: $ENV_FILE"
    Copy-Item $ENV_FILE .env -Force

    Write-Host "Building Next.js..."
    pnpm build

    if ($LASTEXITCODE -ne 0) {
        Write-Error "Build failed. Aborting."
        exit 1
    }

    Write-Host "Packaging artifact..."

    Copy-Item .next -Destination dist\$APP_NAME -Recurse
    Copy-Item public -Destination dist\$APP_NAME -Recurse
    Copy-Item package.json -Destination dist\$APP_NAME
    Copy-Item pnpm-lock.yaml -Destination dist\$APP_NAME
    Copy-Item .env -Destination dist\$APP_NAME

    $TAR_FILE="$APP_NAME-$VERSION.tar.gz"

    tar -czf $TAR_FILE -C dist $APP_NAME

    Write-Host "Uploading artifact to $ENVIRONMENT server..."
    scp $TAR_FILE "${SERVER}:${BASE_DIR}/releases/"

    Write-Host ""
    Write-Host "BUILD & UPLOAD COMPLETE"
    Write-Host "Version: $VERSION"
    Write-Host ""
    Write-Host "To publish:"
    Write-Host "  .\deploy.ps1 publish"
    Write-Host ""
    exit 0
}

# -----------------------------
# PUBLISH MODE
# -----------------------------
if ($Action -eq "publish") {

    $VERSION = Read-Host "Enter version to publish (ex: dev-main-xxxx)"

    if (-not $VERSION) {
        Write-Host "No version entered. Aborting."
        exit 1
    }

    Write-Host "Running remote deploy.sh for version: $VERSION on $ENVIRONMENT"

    ssh ${SERVER} "${BASE_DIR}/deploy.sh $VERSION"

    Write-Host ""
    Write-Host "PUBLISH COMPLETE"
}