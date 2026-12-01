# Adaptado do scripts/publish-release.ps1 do Guia do Exilado (https://github.com/zahduk/guia-do-exilado),
# MIT, Copyright (c) 2026 Guia do Exilado contributors. Ver THIRD_PARTY_LICENSES.md.
# Publica uma Release no GitHub com o portátil e o instalador gerados por `npm run dist:teste`.
# Publishes a GitHub Release with the portable EXE and the installer built by `npm run dist:teste`.
#
# Uso / Usage: .\scripts\publish-release.ps1 -Tag v0.1.0 -NotesFile docs\releases\v0.1.0.md
#               .\scripts\publish-release.ps1 -Tag v0.1.0 -NotesFile docs\releases\v0.1.0.md -DryRun  (ensaio)
#               ... -SignedDir <pasta>  (usa os EXEs assinados do workflow sign.yml e confere as assinaturas)
# Antes: o commit da versão precisa estar no GitHub (git push), e o build precisa ser da mesma versão.
# Usa a credencial do GitHub já guardada pelo Git Credential Manager (não imprime o token).
param(
  [Parameter(Mandatory = $true)][string]$Tag,
  [Parameter(Mandatory = $true)][string]$NotesFile,
  [string]$Repo = 'GALMelo/exileToolBox',
  [switch]$Draft,
  # Ensaio: faz as checagens e mostra as notas, sem falar com o GitHub.
  [switch]$DryRun,
  # Pasta do artefato "exile-toolbox-signed" (workflow sign.yml). Sem ela, usa o build local (sem assinatura).
  [string]$SignedDir
)
$ErrorActionPreference = 'Stop'
Set-Location (Split-Path $PSScriptRoot -Parent)

$version = (Get-Content 'src-tauri\tauri.conf.json' -Raw | ConvertFrom-Json).version
if ($Tag -ne "v$version") { throw "A tag ($Tag) não bate com a versão do app (v$version)." }

if ($SignedDir) {
  # Arquivos assinados pelo SignPath (já com os nomes finais).
  $files = @(
    @{ Path = (Join-Path $SignedDir "Exile-Toolbox-$version-portatil.exe"); Name = "Exile-Toolbox-$version-portatil.exe" },
    @{ Path = (Join-Path $SignedDir "Exile-Toolbox-$version-instalador.exe"); Name = "Exile-Toolbox-$version-instalador.exe" }
  )
  foreach ($f in $files) { if (-not (Test-Path -LiteralPath $f.Path)) { throw "Falta $($f.Path) (artefato exile-toolbox-signed)." } }
  foreach ($f in $files) {
    $sig = Get-AuthenticodeSignature -LiteralPath $f.Path
    "assinatura: $($f.Name): $($sig.Status) | $($sig.SignerCertificate.Subject)"
    if ($sig.Status -ne 'Valid') { throw "Assinatura inválida em $($f.Name). Nada foi publicado." }
  }
  node scripts/privacy-check.mjs @($files | ForEach-Object { $_.Path })
} else {
  $nsis = 'src-tauri\target\release\bundle\nsis'
  $files = @(
    @{ Path = "$nsis\Exile Toolbox-$version-portatil.exe"; Name = "Exile-Toolbox-$version-portatil.exe" },
    @{ Path = "$nsis\Exile Toolbox_${version}_x64-setup.exe"; Name = "Exile-Toolbox-$version-instalador.exe" }
  )
  foreach ($f in $files) { if (-not (Test-Path -LiteralPath $f.Path)) { throw "Falta $($f.Path). Rode npm run dist:teste." } }
  # Checagem de privacidade no EXE e na interface compilada (também roda no fim do dist:teste).
  node scripts/privacy-check.mjs
}
if ($LASTEXITCODE -ne 0) { throw 'Dado pessoal encontrado no pacote. Nada foi publicado.' }

# SHA-256 dos arquivos no fim das notas, para quem quiser conferir o download.
$notes = [IO.File]::ReadAllText((Resolve-Path $NotesFile))
$notes += "`n`n## SHA-256`n`n| Arquivo / File | SHA-256 |`n|---|---|`n"
foreach ($f in $files) { $notes += "| $($f.Name) | ``$((Get-FileHash -LiteralPath $f.Path -Algorithm SHA256).Hash.ToLower())`` |`n" }

# Política de assinatura em toda release (o SignPath pede a menção na página de download).
$notes += "`n## Code signing policy`n`n"
if ($SignedDir) {
  $notes += "Free code signing provided by [SignPath.io](https://about.signpath.io), certificate by [SignPath Foundation](https://signpath.org).`n"
} else {
  $notes += "O projeto usa o [SignPath Foundation](https://signpath.org) para assinar os EXEs; **esta versão ainda não é assinada**.`n"
  $notes += "This project uses [SignPath Foundation](https://signpath.org) for code signing; **this release is not signed yet**.`n"
}
$notes += "Detalhes / Details: [Code signing policy](https://github.com/$Repo#code-signing-policy).`n"

if ($DryRun) { "--- ensaio: nada foi publicado ---"; $notes; return }

# git credential exige LF; o pipe do PowerShell manda CRLF, então passa por arquivo.
$inFile = Join-Path $env:TEMP ('et-cred-' + [guid]::NewGuid() + '.txt')
[IO.File]::WriteAllText($inFile, "protocol=https`nhost=github.com`n`n")
try { $cred = cmd /c "git credential fill < `"$inFile`"" } finally { Remove-Item $inFile -Force }
$token = ($cred | Where-Object { $_ -like 'password=*' }) -replace '^password=', ''
if (-not $token) { throw 'Sem credencial do GitHub. Faça um git push antes para logar.' }
$h = @{ Authorization = "Bearer $token"; 'User-Agent' = 'exile-toolbox-release'; Accept = 'application/vnd.github+json' }

$body = @{ tag_name = $Tag; target_commitish = 'master'; name = "Exile Toolbox $Tag"; body = $notes; draft = [bool]$Draft; prerelease = $false } | ConvertTo-Json
$rel = Invoke-RestMethod -Method Post -Uri "https://api.github.com/repos/$Repo/releases" -Headers $h -Body ([Text.Encoding]::UTF8.GetBytes($body)) -ContentType 'application/json; charset=utf-8'

foreach ($f in $files) {
  $uri = ($rel.upload_url -replace '\{.*\}', '') + '?name=' + [Uri]::EscapeDataString($f.Name)
  # Envia uma cópia: o EXE portátil pode estar aberto (em teste) e travado para leitura.
  $tmp = Join-Path $env:TEMP ('et-up-' + $f.Name)
  Copy-Item -LiteralPath $f.Path -Destination $tmp -Force
  try { $null = Invoke-RestMethod -Method Post -Uri $uri -Headers $h -InFile $tmp -ContentType 'application/octet-stream' -TimeoutSec 1800 } finally { Remove-Item -LiteralPath $tmp -Force -ErrorAction SilentlyContinue }
  "enviado: $($f.Name)"
}
"release: $($rel.html_url)"
"Linux: o workflow 'Linux' (.github/workflows/linux.yml) compila e anexa AppImage, .deb e .rpm nesta release em ~15 min."
"Acompanhe em https://github.com/$Repo/actions"
