# Draws page 1 of a PDF with Windows' own reader and writes brightness grids for each region.
param([Parameter(Mandatory)][string]$Pdf, [Parameter(Mandatory)][string]$Out, [string]$Png)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Runtime.WindowsRuntime, System.Drawing
$null = [Windows.Storage.StorageFile, Windows.Storage, ContentType = WindowsRuntime]
$null = [Windows.Data.Pdf.PdfDocument, Windows.Data.Pdf, ContentType = WindowsRuntime]
$null = [Windows.Storage.Streams.InMemoryRandomAccessStream, Windows.Storage.Streams, ContentType = WindowsRuntime]
$ext = [System.WindowsRuntimeSystemExtensions].GetMethods()
$asOp = ($ext | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' })[0]
$asAct = ($ext | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncAction' })[0]
function Wait-Op($op, $type) { $t = $asOp.MakeGenericMethod($type).Invoke($null, @($op)); $t.Wait(); $t.Result }
$path = (Resolve-Path $Pdf).Path
$file = Wait-Op ([Windows.Storage.StorageFile]::GetFileFromPathAsync($path)) ([Windows.Storage.StorageFile])
$doc = Wait-Op ([Windows.Data.Pdf.PdfDocument]::LoadFromFileAsync($file)) ([Windows.Data.Pdf.PdfDocument])
$page = $doc.GetPage(0)
$opt = New-Object Windows.Data.Pdf.PdfPageRenderOptions
$opt.DestinationWidth = 1000
$mem = New-Object Windows.Storage.Streams.InMemoryRandomAccessStream
$asAct.Invoke($null, @($page.RenderToStreamAsync($mem, $opt))).Wait()
$bmp = New-Object System.Drawing.Bitmap ([System.IO.WindowsRuntimeStreamExtensions]::AsStream($mem))
if ($Png) { $bmp.Save($Png) }
Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @'
using System.Drawing;
public static class Grid { public static double[] Of(Bitmap b, double x, double y, double w, double h, int cols, int rows) {
  var o = new double[cols * rows]; double cw = w * b.Width / cols, ch = h * b.Height / rows, x0 = x * b.Width, y0 = y * b.Height;
  for (int r = 0; r < rows; r++) for (int c = 0; c < cols; c++) { double s = 0; int n = 0;
    for (int j = (int)(y0 + r * ch); j < System.Math.Min(b.Height, (int)(y0 + (r + 1) * ch)); j++)
      for (int i = (int)(x0 + c * cw); i < System.Math.Min(b.Width, (int)(x0 + (c + 1) * cw)); i++) { var p = b.GetPixel(i, j); s += 0.299 * p.R + 0.587 * p.G + 0.114 * p.B; n++; }
    o[r * cols + c] = System.Math.Round(n == 0 ? 255 : s / n, 1); } return o; } }
'@
$regions = Get-Content (Join-Path $PSScriptRoot '..\packages\fixtures\records\notice-regions.json') -Raw | ConvertFrom-Json
$parts = foreach ($r in $regions) { '"' + $r.name + '":[' + (([Grid]::Of($bmp, $r.x, $r.y, $r.w, $r.h, $r.cols, $r.rows) | ForEach-Object { $_.ToString([cultureinfo]::InvariantCulture) }) -join ',') + ']' }
$hash = (Get-FileHash $path -Algorithm SHA256).Hash.ToLower()
$json = '{"sha256":"' + $hash + '","page":1,"madeWith":"Windows.Data.Pdf","grids":{' + ($parts -join ',') + '}}'
[IO.File]::WriteAllText($Out, $json + "`n")
"$($bmp.Width) x $($bmp.Height)"
