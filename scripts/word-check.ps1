# Opens test files in the real Microsoft Word on this PC, in a window of its own that is never shown.
# Every file in the list is a pair: the original and the copy with the changes of UnfoldIt. Word saves three versions of each into the out folder:
# the original as Word writes it, the copy with our changes accepted, and the copy with our changes rejected. The files given are opened read-only.
param([Parameter(Mandatory)][string]$List)
$ErrorActionPreference = 'Stop'
$before = @(Get-Process WINWORD -ErrorAction SilentlyContinue | ForEach-Object Id)
$word = New-Object -ComObject Word.Application
$mine = @(Get-Process WINWORD | Where-Object { $before -notcontains $_.Id })
# If Word joined a window that was open already, it is the user's. Then nothing is done.
if ($mine.Count -ne 1 -or $word.Documents.Count -ne 0) { throw 'This is not a Word of our own. Nothing was opened.' }
try {
  $word.Visible = $false; $word.ScreenUpdating = $false; $word.DisplayAlerts = 0; $word.AutomationSecurity = 3
  $results = foreach ($p in (Get-Content $List -Raw -Encoding utf8 | ConvertFrom-Json)) {
    $row = [ordered]@{ name = $p.name; version = $word.Version + ' ' + $word.Build; error = $null; ours = @(); others = 0 }
    try {
      foreach ($what in 'original', 'accepted', 'rejected') {
        $file = if ($what -eq 'original') { $p.original } else { $p.copy }
        # Not converted, read-only, not in the list of recent files, and a damaged file is an error, never repaired.
        $doc = $word.Documents.Open($file, $false, $true, $false, '', '', $false, '', '', 0, 0, $true, $false)
        if ($what -ne 'original') {
          # Each one taken in or turned down changes the list, so it is read again every time.
          foreach ($s in $doc.StoryRanges) {
            for ($r = $s; $r; $r = $r.NextStoryRange) {
              $skip = 0
              while ($r.Revisions.Count -gt $skip) {
                $x = $r.Revisions.Item($skip + 1)
                if ($x.Author -ne 'UnfoldIt') { $skip++; continue }
                if ($what -eq 'accepted') { $row.ours += @{ type = [int]$x.Type; text = $x.Range.Text }; $x.Accept() } else { $x.Reject() }
              }
              if ($what -eq 'accepted') { $row.others += $skip }
            }
          }
        }
        $doc.SaveAs2("$($p.out)\$what.docx", 12, $false, '', $false)
        $doc.Close([ref]0)
      }
    } catch { $row.error = $_.Exception.Message; foreach ($d in @($word.Documents)) { if ($d.FullName -like "$($p.out)*" -or $d.FullName -eq $p.original -or $d.FullName -eq $p.copy) { $d.Close([ref]0) } } }
    [pscustomobject]$row
  }
  ConvertTo-Json @($results) -Depth 6 | Out-File "$List.result.json" -Encoding utf8
} finally {
  # A document that somebody opened in the meantime would be here. Then the window is left alone.
  if ($word.Documents.Count -eq 0) { $word.Quit() } else { $word.Visible = $true; Write-Warning 'Word holds a document that is not ours, so it was left open.' }
  [void][Runtime.InteropServices.Marshal]::ReleaseComObject($word)
}
