$ErrorActionPreference = "Stop"

$APP_NAME="partner-app"
$SERVER="yohannis@3.15.214.232"
$BASE_DIR="/home/yohannis/partner-app-dev"

Write-Host "Resolving version from Git..."

$commit = git rev-parse --short HEAD
$branch = git rev-parse --abbrev-ref HEAD
$branch = $branch -replace '/', '-'
$VERSION="dev-$branch-$commit"

Write-Host "Version: $VERSION"

# Clean dist
Remove-Item dist -Recurse -Force -ErrorAction Ignore
New-Item -ItemType Directory -Path dist\$APP_NAME | Out-Null

Write-Host "Installing dependencies..."
pnpm install --frozen-lockfile

Write-Host "Building Next.js..."
pnpm build

if ($LASTEXITCODE -ne 0) {
    Write-Error "Build failed. Deployment stopped."
    exit 1
}

Write-Host "Packaging artifact..."
Copy-Item .next -Destination dist\$APP_NAME -Recurse
Copy-Item public -Destination dist\$APP_NAME -Recurse
Copy-Item package.json -Destination dist\$APP_NAME
Copy-Item pnpm-lock.yaml -Destination dist\$APP_NAME

tar -czf "$APP_NAME-$VERSION.tar.gz" -C dist $APP_NAME

Write-Host "Uploading artifact..."
scp "$APP_NAME-$VERSION.tar.gz" "${SERVER}:${BASE_DIR}/releases/"

Write-Host "Deploying on server..."

ssh ${SERVER} @"
set -e

cd ${BASE_DIR}/releases

echo 'Creating release folder...'
mkdir -p ${VERSION}

echo 'Extracting artifact...'
tar -xzf ${APP_NAME}-${VERSION}.tar.gz -C ${VERSION}

echo 'Switching current symlink...'
ln -sfn ${BASE_DIR}/releases/${VERSION}/${APP_NAME} ${BASE_DIR}/current

echo 'Installing production dependencies...'
cd ${BASE_DIR}/current
pnpm install --prod

echo 'Restarting PM2...'
pm2 reload ${BASE_DIR}/shared/ecosystem.config.js || pm2 start ${BASE_DIR}/shared/ecosystem.config.js

echo 'Deployment completed!'
"@

Write-Host ""
Write-Host "SUCCESS: deployed $VERSION"
