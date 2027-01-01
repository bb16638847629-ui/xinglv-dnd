param([switch]$Build,[switch]$NoWindow,[switch]$Stop)
$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
$sdk="$env:LOCALAPPDATA\Android\Sdk"
$adb="$sdk\platform-tools\adb.exe"
$emu="$sdk\emulator\emulator.exe"
$env:ANDROID_HOME=$sdk
$env:ANDROID_AVD_HOME="$pwd\qa\avd"
$env:PATH="$sdk\platform-tools;$sdk\emulator;"+$env:PATH

$cli="$env:USERPROFILE\AppData\AndroidCLI\android.exe"
$serial='emulator-5582'
$apk=Join-Path $PSScriptRoot 'outputs\Xinglv-Preview.apk'
if(!(Test-Path -LiteralPath $adb) -or !(Test-Path -LiteralPath $emu)){throw '请先安装 Android SDK 的 platform-tools、emulator 和 Android 34 default x86_64 系统映像。'}
if(-not $Stop -and !(Test-Path -LiteralPath $cli)){throw '未找到 Google Android CLI。'}
function Test-PreviewDevice {return [bool]((& $adb devices) -match "^$serial\s+device")}
function Confirm-PreviewDevice {
 $name=(& $adb -s $serial emu avd name | Select-Object -First 1)
 if(([string]$name).Trim() -ne 'Xinglv34'){throw '这个端口正被其他模拟器使用，请关闭占用 5582 端口的模拟器后再试。'}
}
if($Stop){
 if(Test-PreviewDevice){Confirm-PreviewDevice;& $adb -s $serial emu kill}
 return
}
if($Build -or !(Test-Path -LiteralPath $apk)){
 & "$PSScriptRoot\pack.ps1" -Preview
 if($LASTEXITCODE){throw '预览包构建未完成。'}
}
if(!(Test-Path -LiteralPath "$sdk\system-images\android-34\default\x86_64\system.img")){throw '缺少 Android 14 系统映像。'}
$dir="$env:ANDROID_AVD_HOME\Xinglv34.avd"
New-Item -ItemType Directory -Path $dir -Force | Out-Null
if(!(Test-Path "$env:ANDROID_AVD_HOME\Xinglv34.ini")){ @"
avd.ini.encoding=UTF-8
path=$dir
target=android-34
"@ | Set-Content -LiteralPath "$env:ANDROID_AVD_HOME\Xinglv34.ini" -Encoding ascii }
if(!(Test-Path "$dir\config.ini")){ @"
AvdId=Xinglv34
avd.ini.displayname=Xinglv 34
avd.ini.encoding=UTF-8
abi.type=x86_64
hw.cpu.arch=x86_64
hw.cpu.ncore=4
hw.lcd.width=1080
hw.lcd.height=2340
hw.lcd.density=440
hw.ramSize=3072
hw.gpu.enabled=yes
hw.gpu.mode=host
hw.keyboard=yes
hw.mainKeys=no
hw.camera.front=none
hw.camera.back=none
hw.audioInput=no
hw.audioOutput=no
hw.sensors.orientation=yes
image.sysdir.1=system-images\android-34\default\x86_64\
disk.dataPartition.size=4096M
tag.id=default
tag.display=Default
vm.heapSize=256
skin.dynamic=yes
skin.name=1080x2340
skin.path=1080x2340
"@ | Set-Content -LiteralPath "$dir\config.ini" -Encoding ascii }

if(-not ((& $adb devices) -match "^$serial\s")){
 Write-Host '正在启动行旅的 Android 14 模拟器…'
 Start-Process -FilePath $emu -ArgumentList '-avd Xinglv34 -port 5582 -no-window -no-snapshot -no-audio -no-boot-anim -no-metrics -memory 3072 -cores 3 -gpu host -feature -Vulkan' -WindowStyle Hidden -RedirectStandardOutput "$PSScriptRoot\qa\live-android.log" -RedirectStandardError "$PSScriptRoot\qa\live-android.err"
}
$ready=$false
foreach($attempt in 1..90){
 if((Test-PreviewDevice) -and ((& $adb -s $serial shell getprop sys.boot_completed 2>$null) -match '^1')){$ready=$true;break}
 Start-Sleep -Seconds 2
}
if(!$ready){throw '模拟器未能启动，请检查 qa/live-android.log。'}
Confirm-PreviewDevice
& $cli --no-metrics run "--device=$serial" "--apks=$apk"
if($LASTEXITCODE){throw '未能安装行旅预览。'}
if(!$NoWindow){
 Write-Host '正在打开可直接点击的 Android 窗口…'
 & $cli --no-metrics device hub "--device=$serial"
 if($LASTEXITCODE){throw '手机镜像窗口未能打开。'}
}
