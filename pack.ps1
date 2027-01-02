param([switch]$Preview,[switch]$Inspect,[string]$Repository='', [string]$Notes='角色册支持删除和撤销，立绘改为自己上传。可用悲灵 2024 Excel 模板导入、编辑和导出角色及立绘。选择面板支持搜索、分组与快捷选级。')
if($Repository -and $Repository -notmatch '^[A-Za-z0-9-]+/[A-Za-z0-9_-]+$'){throw 'Repository must be owner/name'}
$ErrorActionPreference='Stop'
$PSNativeCommandUseErrorActionPreference=$true
Set-Location $PSScriptRoot
if($Inspect){$Preview=$true}
if($Preview -and $Repository){throw 'Preview builds do not use the public update channel.'}
$tools=(Resolve-Path qa/tools).Path
$j="$tools/jdk17.0.21_1/bin"
$bt="$tools/android-15"
$jar="$tools/android-35/android.jar"
New-Item -ItemType Directory -Force -Path demo,qa/apk | Out-Null
$dest=(Resolve-Path demo).Path
$dir=(Resolve-Path qa/apk).Path
$src='android'
$apkName='Xinglv-Demo.apk'
if($Preview){
 $flavor=if($Inspect){'lab'}else{'preview'}
 $label=if($Inspect){'行旅调试'}else{'行旅预览'}
 $apkName=if($Inspect){'Xinglv-Lab.apk'}else{'Xinglv-Preview.apk'}
 $dest=(New-Item -ItemType Directory -Path $(if($Inspect){'qa/lab'}else{'outputs'}) -Force).FullName
 $dir=(New-Item -ItemType Directory -Path "qa/android-$flavor" -Force).FullName
 $src=(New-Item -ItemType Directory -Path "$dir/src" -Force).FullName
 foreach($f in 'Main.java','Updater.java','UpdateProvider.java','AndroidManifest.xml'){
  $s=[IO.File]::ReadAllText("$PSScriptRoot/android/$f").Replace('local.xinglv.sheet',"local.xinglv.$flavor").Replace('android:label="行旅"',('android:label="'+$label+'"'))
  if($f -eq 'AndroidManifest.xml'){$s=$s -replace 'android:versionName="([0-9.]+)"','android:versionName="$1-preview"'}
  if($Inspect -and $f -eq 'Main.java'){$s=$s.Replace('web=new WebView(this);','WebView.setWebContentsDebuggingEnabled(true); web=new WebView(this);')}
  [IO.File]::WriteAllText("$src/$f",$s)
 }
}
node app/test.cjs
node app/multi.test.cjs
if(Test-Path app/field.test.cjs){node app/field.test.cjs}
node app/atlas.test.cjs
node app/card-map.test.cjs
node app/excel.test.cjs
$assets="$dir/handbook-assets"
if($Preview){node build.mjs --android $assets --preview}else{node build.mjs --android $assets}
node app/update.test.cjs
New-Item -ItemType Directory -Force -Path "$dir/classes",$assets | Out-Null

[IO.File]::WriteAllText("$assets/repository.txt",$Repository)
& "$j/javac.exe" --release 8 -encoding UTF-8 -cp $jar -d "$dir/classes" "$src/Main.java" "$src/Updater.java" "$src/UpdateProvider.java"
& "$j/jar.exe" cf "$dir/code.jar" -C "$dir/classes" .
& "$j/java.exe" -cp "$bt/lib/d8.jar" com.android.tools.r8.D8 --lib $jar --min-api 26 --output $dir "$dir/code.jar"
& "$bt/aapt2.exe" compile --dir android/res -o "$dir/res.zip"
& "$bt/aapt2.exe" link -o "$dir/unsigned.apk" -I $jar --manifest "$src/AndroidManifest.xml" -A $assets "$dir/res.zip"
Push-Location $dir
try {
 & "$bt/aapt.exe" add unsigned.apk classes.dex
 & "$bt/zipalign.exe" -f -p 4 unsigned.apk aligned.apk
 if(!(Test-Path "$PSScriptRoot/qa/apk/demo.keystore")){throw 'Missing qa/apk/demo.keystore. Never replace an existing release key.'}
 if(!$env:XINGLV_STORE_PASSWORD){throw 'Set XINGLV_STORE_PASSWORD before signing'}
 & "$j/java.exe" -jar "$bt/lib/apksigner.jar" sign --ks "$PSScriptRoot/qa/apk/demo.keystore" --ks-pass env:XINGLV_STORE_PASSWORD --v4-signing-enabled false --out "$dest/$apkName" aligned.apk
 & "$j/java.exe" -jar "$bt/lib/apksigner.jar" verify --verbose "$dest/$apkName"
 & "$bt/aapt.exe" dump badging "$dest/$apkName" | Select-String "package:|sdkVersion|targetSdkVersion|launchable-activity"
}finally{Pop-Location}
if($Preview -and !$Inspect){
 Copy-Item -LiteralPath 'demo/行旅.html' -Destination "$dest/Xinglv-Preview.html" -Force
 Copy-Item -LiteralPath 'android/preview.cmd' -Destination "$dest/查看安卓预览.cmd" -Force
}
if($Repository){
 [xml]$manifest=Get-Content android/AndroidManifest.xml -Raw
 $apk=Get-Item "$dest/$apkName"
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
 Copy-Item -LiteralPath 'demo/行旅.html' -Destination 'qa/release/Xinglv.html' -Force
 Copy-Item -LiteralPath 'demo/角色卡模板.xlsx' -Destination 'qa/release/Character.xlsx' -Force
 Copy-Item -LiteralPath 'demo/角色卡模板.json' -Destination 'qa/release/Character.json' -Force
 Copy-Item -LiteralPath 'demo/法术扩展包模板.json' -Destination 'qa/release/Spells.json' -Force
 Copy-Item -LiteralPath 'demo/规则包模板.json' -Destination 'qa/release/Rules.json' -Force
 [IO.File]::WriteAllText("$PSScriptRoot/qa/release/update.json",($metadata | ConvertTo-Json))
}
