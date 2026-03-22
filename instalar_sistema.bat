@echo off
echo ==================================================
echo   INSTALACION INICIAL - SWGP GESTION PORCINA
echo ==================================================

echo 1. Instalando dependencias de la raiz...
call npm install

echo.
echo 2. Instalando dependencias del Backend...
cd backend
call npm install

echo.
echo 3. Instalando dependencias del Frontend...
cd ../frontend
call npm install

echo.
echo 4. Proceso completado exitosamente. 
echo Puedes iniciar el sistema con: npm run dev
timeout /t 5
