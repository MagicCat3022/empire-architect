# Windows.Media.Ocr over PNG files. Reads one image path per line from stdin and writes one JSON
# line per image to stdout: { path, lines: [ { text, words: [ { text, x, y, w, h } ] } ] }.
# ocr.py keeps one process running and feeds it paths.
param([string]$Language = 'en-US')
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$null = [Windows.Media.Ocr.OcrEngine, Windows.Foundation, ContentType = WindowsRuntime]
$null = [Windows.Graphics.Imaging.BitmapDecoder, Windows.Foundation, ContentType = WindowsRuntime]
$null = [Windows.Storage.StorageFile, Windows.Storage, ContentType = WindowsRuntime]
$null = [Windows.Globalization.Language, Windows.Foundation, ContentType = WindowsRuntime]
$asTask = [System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {
  $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1'
} | Select-Object -First 1
function Await($Operation, [Type]$Type) {
  $task = $asTask.MakeGenericMethod($Type).Invoke($null, @($Operation))
  $task.Wait()
  return $task.Result
}
$engine = [Windows.Media.Ocr.OcrEngine]::TryCreateFromLanguage((New-Object Windows.Globalization.Language $Language))
if (-not $engine) { throw "no OCR engine for $Language" }
[Console]::OutputEncoding = New-Object System.Text.UTF8Encoding($false)
while ($null -ne ($path = [Console]::In.ReadLine())) {
  $path = $path.Trim()
  if (-not $path) { continue }
  try {
    $file = Await ([Windows.Storage.StorageFile]::GetFileFromPathAsync($path)) ([Windows.Storage.StorageFile])
    $stream = Await ($file.OpenAsync([Windows.Storage.FileAccessMode]::Read)) ([Windows.Storage.Streams.IRandomAccessStream])
    try {
      $decoder = Await ([Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync($stream)) ([Windows.Graphics.Imaging.BitmapDecoder])
      $bitmap = Await ($decoder.GetSoftwareBitmapAsync()) ([Windows.Graphics.Imaging.SoftwareBitmap])
      $result = Await ($engine.RecognizeAsync($bitmap)) ([Windows.Media.Ocr.OcrResult])
    } finally { $stream.Dispose() }
    $lines = @(foreach ($line in $result.Lines) {
      [ordered]@{
        text = $line.Text
        words = @(foreach ($word in $line.Words) {
          $r = $word.BoundingRect
          [ordered]@{ text = $word.Text; x = [int]$r.X; y = [int]$r.Y; w = [int]$r.Width; h = [int]$r.Height }
        })
      }
    })
    $record = [ordered]@{ path = $path; lines = $lines }
  } catch {
    $record = [ordered]@{ path = $path; error = $_.Exception.Message; lines = @() }
  }
  [Console]::Out.WriteLine(($record | ConvertTo-Json -Depth 6 -Compress))
  [Console]::Out.Flush()
}
