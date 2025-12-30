# Installation Script for 3D Map Integration
# Run this from the Prahaar directory

Write-Host "Installing required dependencies for 3D Map..." -ForegroundColor Cyan

# Install expo-gl and expo-three
npm install expo-gl@~14.0.0 expo-three@~7.0.0

Write-Host "`n✅ Dependencies installed successfully!" -ForegroundColor Green
Write-Host "`nYou can now run:" -ForegroundColor Yellow
Write-Host "  npm run web     # For web browser" -ForegroundColor White
Write-Host "  npm run android # For Android device" -ForegroundColor White
Write-Host "  npm run ios     # For iOS device" -ForegroundColor White
Write-Host "`n🎉 Prahaar now has 3D map visualization!" -ForegroundColor Green
