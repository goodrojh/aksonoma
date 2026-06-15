param([int]$Port = 8099)
$ErrorActionPreference = "Stop"
$root = $PSScriptRoot
$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$Port/")
$listener.Start()
Write-Host "Serving $root on http://localhost:$Port/"

$mime = @{
  ".html"="text/html; charset=utf-8"; ".css"="text/css; charset=utf-8";
  ".js"="application/javascript; charset=utf-8"; ".json"="application/json";
  ".mp4"="video/mp4"; ".webm"="video/webm"; ".png"="image/png"; ".jpg"="image/jpeg";
  ".jpeg"="image/jpeg"; ".svg"="image/svg+xml"; ".webp"="image/webp"; ".ico"="image/x-icon";
  ".woff2"="font/woff2"; ".woff"="font/woff"
}

while ($listener.IsListening) {
  try {
    $ctx = $listener.GetContext()
    $req = $ctx.Request
    $res = $ctx.Response
    $rel = [System.Uri]::UnescapeDataString($req.Url.AbsolutePath.TrimStart("/"))
    if ($rel -eq "") { $rel = "index.html" }
    $path = Join-Path $root $rel
    if (-not (Test-Path $path -PathType Leaf)) {
      $res.StatusCode = 404; $b = [Text.Encoding]::UTF8.GetBytes("404"); $res.OutputStream.Write($b,0,$b.Length); $res.Close(); continue
    }
    $ext = [IO.Path]::GetExtension($path).ToLower()
    if ($mime.ContainsKey($ext)) { $res.ContentType = $mime[$ext] }
    $res.Headers.Add("Cache-Control","no-cache")
    $bytes = [IO.File]::ReadAllBytes($path)
    $total = $bytes.Length
    $range = $req.Headers["Range"]
    if ($range -and $range -match "bytes=(\d*)-(\d*)") {
      $start = if ($matches[1] -ne "") { [int]$matches[1] } else { 0 }
      $end   = if ($matches[2] -ne "") { [int]$matches[2] } else { $total - 1 }
      if ($end -ge $total) { $end = $total - 1 }
      $len = $end - $start + 1
      $res.StatusCode = 206
      $res.Headers.Add("Accept-Ranges","bytes")
      $res.Headers.Add("Content-Range","bytes $start-$end/$total")
      $res.ContentLength64 = $len
      $res.OutputStream.Write($bytes, $start, $len)
    } else {
      $res.Headers.Add("Accept-Ranges","bytes")
      $res.ContentLength64 = $total
      $res.OutputStream.Write($bytes, 0, $total)
    }
    $res.Close()
  } catch {
    try { $res.StatusCode = 500; $res.Close() } catch {}
  }
}
