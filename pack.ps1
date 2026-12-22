param([string]$Repository='', [string]$Notes='新增多职业、按卡切换规则、技能检定与多来源施法。')
if($Repository -and $Repository -notmatch '^[A-Za-z0-9-]+/[A-Za-z0-9_-]+$'){throw 'Repository must be owner/name'}
$ErrorActionPreference='Stop'
$PSNativeCommandUseErrorActionPreference=$true
Set-Location $PSScriptRoot
$tools=(Resolve-Path qa/tools).Path
$j="$tools/jdk17.0.21_1/bin"
$bt="$tools/android-15"
$jar="$tools/android-35/android.jar"
New-Item -ItemType Directory -Force -Path demo,qa/apk | Out-Null
$dest=(Resolve-Path demo).Path
$dir=(Resolve-Path qa/apk).Path
node app/test.cjs
node app/multi.test.cjs
node build.mjs
node app/update.test.cjs
New-Item -ItemType Directory -Force -Path "$dir/classes","$dir/assets" | Out-Null
Copy-Item 'demo/行旅.html' "$dir/assets/index.html" -Force
[IO.File]::WriteAllText("$dir/assets/repository.txt",$Repository)
& "$j/javac.exe" --release 8 -encoding UTF-8 -cp $jar -d "$dir/classes" android/Main.java android/Updater.java android/UpdateProvider.java
& "$j/jar.exe" cf "$dir/code.jar" -C "$dir/classes" .
& "$j/java.exe" -cp "$bt/lib/d8.jar" com.android.tools.r8.D8 --lib $jar --min-api 26 --output $dir "$dir/code.jar"
& "$bt/aapt2.exe" compile --dir android/res -o "$dir/res.zip"
& "$bt/aapt2.exe" link -o "$dir/unsigned.apk" -I $jar --manifest android/AndroidManifest.xml -A "$dir/assets" "$dir/res.zip"
Push-Location $dir
try {
 & "$bt/aapt.exe" add unsigned.apk classes.dex
 & "$bt/zipalign.exe" -f -p 4 unsigned.apk aligned.apk
 if(!(Test-Path demo.keystore)){throw 'Missing qa/apk/demo.keystore. Never replace an existing release key.'}
 if(!$env:XINGLV_STORE_PASSWORD){throw 'Set XINGLV_STORE_PASSWORD before signing'}
 & "$j/java.exe" -jar "$bt/lib/apksigner.jar" sign --ks demo.keystore --ks-pass env:XINGLV_STORE_PASSWORD --v4-signing-enabled false --out "$dest/Xinglv-Demo.apk" aligned.apk
 & "$j/java.exe" -jar "$bt/lib/apksigner.jar" verify --verbose "$dest/Xinglv-Demo.apk"
 & "$bt/aapt.exe" dump badging "$dest/Xinglv-Demo.apk" | Select-String "package:|sdkVersion|targetSdkVersion|launchable-activity"
}finally{Pop-Location}
if($Repository){
 [xml]$manifest=Get-Content android/AndroidManifest.xml -Raw
 $apk=Get-Item "$dest/Xinglv-Demo.apk"
 $metadata=[ordered]@{
  version=[string]$manifest.manifest.versionName
  versionCode=[int]$manifest.manifest.versionCode
  bytes=$apk.Length
  sha256=(Get-FileHash $apk.FullName -Algorithm SHA256).Hash.ToLowerInvariant()
  notes=$Notes
 }
 if($metadata.version -notmatch '^\d+\.\d+\.\d+$' -or $metadata.versionCode -lt 1){throw 'Invalid version'}
 New-Item -ItemType Directory -Force -Path qa/release | Out-Null
 Copy-Item $apk.FullName qa/release/Xinglv.apk -Force
 [IO.File]::WriteAllText("$PSScriptRoot/qa/release/update.json",($metadata | ConvertTo-Json))
}
