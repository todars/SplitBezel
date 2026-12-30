param([Parameter(Mandatory=$true)][string]$LiveSplit,[switch]$BuildMock)
$ErrorActionPreference='Stop'
Push-Location $PSScriptRoot
try {
 if($BuildMock){
 & "$env:windir\Microsoft.NET\Framework64\v4.0.30319\csc.exe" /nologo /target:exe /out:SplitBezel.MockInput.exe tools\MockInput.cs
 if($LASTEXITCODE){throw "mock compile"}
 }
 node make.cjs
 if($LASTEXITCODE){throw 'build html'}
 & "$env:windir\Microsoft.NET\Framework64\v4.0.30319\csc.exe" /nologo /target:library /out:LiveSplit.SplitBezel.dll "/r:$LiveSplit\LiveSplit.Core.dll" "/r:$LiveSplit\UpdateManager.dll" "/r:$LiveSplit\SpeedrunComSharp.dll" /r:System.Web.Extensions.dll /nowarn:0649 /r:System.Drawing.dll /resource:overlay.html,overlay.html Bridge.cs LayoutStore.cs InputReader.cs Records.cs Profiles.cs
 if($LASTEXITCODE){throw 'compile'}
}finally{Pop-Location}
