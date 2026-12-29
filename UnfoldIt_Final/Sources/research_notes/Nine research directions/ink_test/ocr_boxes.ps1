# Free OCR built into Windows. Usage: ocr.ps1 out.json img1 img2 ...
param([string]$out,[Parameter(ValueFromRemainingArguments=$true)][string[]]$imgs)
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$null=[Windows.Storage.StorageFile,Windows.Storage,ContentType=WindowsRuntime]
$null=[Windows.Media.Ocr.OcrEngine,Windows.Foundation,ContentType=WindowsRuntime]
$null=[Windows.Graphics.Imaging.BitmapDecoder,Windows.Graphics,ContentType=WindowsRuntime]
$null=[Windows.Globalization.Language,Windows.Globalization,ContentType=WindowsRuntime]
$m=([System.WindowsRuntimeSystemExtensions].GetMethods()|?{$_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1'})[0]
function Wait-Op($op,$t){$x=$m.MakeGenericMethod($t).Invoke($null,@($op));$x.Wait();$x.Result}
$e=[Windows.Media.Ocr.OcrEngine]::TryCreateFromLanguage([Windows.Globalization.Language]::new('en-US'))
if(-not $e){$e=[Windows.Media.Ocr.OcrEngine]::TryCreateFromUserProfileLanguages()}
$r=@{}
foreach($i in $imgs){
 $f=Wait-Op ([Windows.Storage.StorageFile]::GetFileFromPathAsync((Resolve-Path $i).Path)) ([Windows.Storage.StorageFile])
 $s=Wait-Op ($f.OpenAsync('Read')) ([Windows.Storage.Streams.IRandomAccessStream])
 $d=Wait-Op ([Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync($s)) ([Windows.Graphics.Imaging.BitmapDecoder])
 $b=Wait-Op ($d.GetSoftwareBitmapAsync()) ([Windows.Graphics.Imaging.SoftwareBitmap])
 $t=Wait-Op ($e.RecognizeAsync($b)) ([Windows.Media.Ocr.OcrResult])
 $r[(Split-Path $i -Leaf)]=@($t.Lines|%{,@{text=$_.Text;boxes=@($_.Words|%{,@($_.BoundingRect.X,$_.BoundingRect.Y,$_.BoundingRect.Width,$_.BoundingRect.Height)})}}); $s.Dispose()
}
[IO.File]::WriteAllText($out,($r|ConvertTo-Json -Depth 8))
