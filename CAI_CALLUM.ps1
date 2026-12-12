$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot
try {
    $index = Join-Path $root 'index.html'
    $data = Join-Path $root 'assets\js\callum-data.js'
    if (!(Test-Path -LiteralPath $index) -or !(Test-Path -LiteralPath $data)) {
        throw 'Extract ALL files from the ZIP directly into D:\BNL, then run CAI_CALLUM.cmd there.'
    }
    $utf8 = New-Object System.Text.UTF8Encoding($false)
    $html = [IO.File]::ReadAllText($index, $utf8)
    if ($html -match 'flower-shop\.js') { throw 'This looks like Flower Shop. Use the original BNL folder.' }
    $appPattern = '(?im)^[\t ]*<script\b[^>]*\bsrc\s*=\s*[\x22\x27](?:\./)?assets/js/app\.js(?:\?[^\x22\x27]*)?[\x22\x27][^>]*>\s*</script>'
    $existingPattern = '(?im)^[\t ]*<script\b[^>]*\bsrc\s*=\s*[\x22\x27](?:\./)?assets/js/callum-data\.js(?:\?[^\x22\x27]*)?[\x22\x27][^>]*>\s*</script>[\t ]*(?:\r?\n)?'
    $updated = [regex]::Replace($html, $existingPattern, '')
    $matches = [regex]::Matches($updated, $appPattern)
    if ($matches.Count -ne 1) { throw 'Cannot identify exactly one app.js script. No changes made to index.html.' }
    $newline = if ($html.Contains("`r`n")) { "`r`n" } else { "`n" }
    $line = '<script src="assets/js/callum-data.js?v=20261212-callum1"></script>'
    $updated = $updated.Insert($matches[0].Index, $line + $newline)
    if ($updated -cne $html) {
        $backup = Join-Path ([IO.Path]::GetTempPath()) ('BNL-index-' + [Guid]::NewGuid().ToString() + '.html')
        Copy-Item -LiteralPath $index -Destination $backup
        [IO.File]::WriteAllText($index, $updated, $utf8)
        Write-Host "Backup: $backup"
    }
    Write-Host 'Callum installed. Existing index and other scripts preserved.' -ForegroundColor Green
    $missing = @()
    foreach ($file in (@('profile.jpg') + @(1..8 | ForEach-Object { "$_.jpg" }))) {
        if (!(Test-Path -LiteralPath (Join-Path $root "assets\images\callum\$file"))) { $missing += $file }
    }
    if ($missing.Count) { Write-Warning ('Missing image files: ' + ($missing -join ', ')) }
    if (!(Test-Path -LiteralPath (Join-Path $root 'assets\music\callum.mp3'))) { Write-Host 'Optional audio callum.mp3 can be added later.' }
    exit 0
} catch {
    Write-Host $_.Exception.Message -ForegroundColor Red
    exit 1
}
