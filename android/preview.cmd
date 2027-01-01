@echo off
setlocal
cd /d "%~dp0.."
set "ANDROID_HOME=%LOCALAPPDATA%\Android\Sdk"
set "ANDROID_AVD_HOME=%CD%\qa\avd"
set "XL_ADB=%ANDROID_HOME%\platform-tools\adb.exe"
set "XL_EMU=%ANDROID_HOME%\emulator\emulator.exe"
set "XL_CLI=%USERPROFILE%\AppData\AndroidCLI\android.exe"
set "XL_APK=%CD%\outputs\Xinglv-Preview.apk"
set "XL_AVD=emulator-5582"
if not exist "%XL_APK%" goto missing
if not exist "%XL_EMU%" goto missing
if not exist "%XL_CLI%" goto missing
if not exist "%XL_ADB%" goto missing
if not exist "%ANDROID_AVD_HOME%\Xinglv34.ini" goto missing
"%XL_ADB%" devices | findstr /b /c:"%XL_AVD%" >nul
if errorlevel 1 (
 echo Starting the Xinglv Android 14 emulator...
 start "" /b "%XL_EMU%" -avd Xinglv34 -port 5582 -no-window -no-snapshot -no-audio -no-boot-anim -no-metrics -memory 3072 -cores 3 -gpu host -feature -Vulkan > "qa\live-android.log" 2> "qa\live-android.err"
)
set /a RETRIES=0
:waitforboot
"%XL_ADB%" -s %XL_AVD% shell getprop sys.boot_completed 2>nul | findstr /b /c:"1" >nul
if not errorlevel 1 goto install
set /a RETRIES+=1
if %RETRIES% geq 70 goto fail
timeout.exe /t 2 /nobreak >nul
goto waitforboot
:install
"%XL_ADB%" -s %XL_AVD% emu avd name 2>nul | findstr /b /c:"Xinglv34" >nul
if errorlevel 1 goto fail
"%XL_CLI%" --no-metrics run --device=%XL_AVD% "--apks=%XL_APK%"
if errorlevel 1 goto fail
if /i "%~1"=="--no-window" exit /b 0
echo Opening Android Device Hub...
"%XL_CLI%" --no-metrics device hub --device=%XL_AVD%
if errorlevel 1 goto fail
exit /b 0
:missing
echo Missing local emulator or Xinglv-Preview.apk. Please keep this launcher inside outputs.
goto fail
:fail
echo Could not open the Xinglv preview. See the preview instructions.
if /i not "%~1"=="--no-window" pause
exit /b 1
