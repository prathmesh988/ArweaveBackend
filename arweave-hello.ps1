# Arweave Hello World Permaweb Setup Script (PowerShell)

Write-Host "=== Setting up Arweave Hello World project ==="

# Step 1: Create and initialize project
mkdir hw-permaweb-2 -Force | Out-Null
Set-Location hw-permaweb-2
npm init -y | Out-Null

# Step 2: Install dependencies
Write-Host "Installing dependencies..."
npm install arweave ardrive-cli | Out-Null

# Step 3: Generate a wallet
Write-Host "Generating Arweave wallet..."
npx -y @permaweb/wallet | Out-File -Encoding ascii "./.demo-arweave-wallet.json"

# Step 4: Create a simple HTML file
Write-Host "Creating index.html..."
Set-Content -Path .\index.html -Value "<h1>Hello Permaweb</h1>"

# Step 5: Create a drive
Write-Host "Creating ArDrive..."
$drive = npx ardrive create-drive -n public -w "./.demo-arweave-wallet.json" --turbo | ConvertFrom-Json
$FOLDER_ID = ($drive.created | Where-Object { $_.type -eq "folder" }).entityId

# Step 6: Upload the HTML file
Write-Host "Uploading index.html..."
$file = npx ardrive upload-file -l .\index.html --content-type text/html -w "./.demo-arweave-wallet.json" --turbo -F $FOLDER_ID | ConvertFrom-Json
$TX_ID = ($file.created | Where-Object { $_.type -eq "file" }).dataTxId

# Step 7: Open in browser
Write-Host "Opening in browser..."
Start-Process "https://arweave.net/$TX_ID"

Write-Host "=== Done! Your Hello World page is live on the Permaweb 🚀 ==="
