@echo off
echo ==================================================
echo   CONSTRUCCION DE .EXE - SWGP GESTION PORCINA
echo ==================================================

echo 1. Compilando el Frontend (React)...
cd frontend
call npm run build

echo.
echo 2. Empaquetando con Electron Builder...
cd ..
call npm run package-win

echo.
echo Proceso finalizado. El instalador se encuentra en la carpeta /dist
pause
