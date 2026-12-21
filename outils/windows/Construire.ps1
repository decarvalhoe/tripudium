#requires -Version 7.0
# Build machine only. This file is never part of the Windows distribution.
[CmdletBinding(DefaultParameterSetName='Check')]
param(
    [Parameter(ParameterSetName='Check')]
    [switch] $Check,
    [Parameter(Mandatory,ParameterSetName='Release')]
    [string] $Destination,
    [Parameter(ParameterSetName='Release')]
    [ValidatePattern('^[A-Fa-f0-9]{40}$')]
    [string] $Publisher,
    [Parameter(ParameterSetName='Release')]
    [uri] $Timestamp
)
Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'
if (!$IsWindows -or ![Environment]::Is64BitProcess) { throw "Windows x64 requis." }
$release = $PSCmdlet.ParameterSetName -eq 'Release'
$source = (Get-Item -LiteralPath "$PSScriptRoot\..\..").FullName
$compiler = "$env:windir\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
$files = @('index.html', 'src\bureau.cjs', 'src\demarrage.cjs', 'src\atelier.cjs', 'src\ollama.cjs',
    'src\abonnements.cjs', 'src\anthropic.cjs', 'src\claude.cjs')

function Test-TripudiumPublisher([System.Security.Cryptography.X509Certificates.X509Certificate2]$Certificate) {
    if (!$Certificate -or $Certificate.Subject -eq $Certificate.Issuer) { return $false }
    $chain = [System.Security.Cryptography.X509Certificates.X509Chain]::new()
    try {
        $chain.ChainPolicy.ApplicationPolicy.Add([System.Security.Cryptography.Oid]::new('1.3.6.1.5.5.7.3.3')) | Out-Null
        if (!$chain.Build($Certificate)) { return $false }
        $root = $chain.ChainElements[$chain.ChainElements.Count - 1].Certificate.Thumbprint
        # Require a root distributed by Microsoft. A local addition to Root is insufficient.
        return Test-Path -LiteralPath "Cert:\LocalMachine\AuthRoot\$root"
    } finally {
        $chain.Dispose()
    }
}

if ($release) {
    if (!$Publisher) { throw "Signature d’éditeur requise. Aucun exécutable produit." }
    $certificate = Get-Item -LiteralPath "Cert:\CurrentUser\My\$Publisher" -ErrorAction SilentlyContinue
    if (!$certificate -or !$certificate.HasPrivateKey -or !(Test-TripudiumPublisher $certificate)) {
        throw "Certificat public de signature de code indisponible. Aucun exécutable produit."
    }
    if (!$Timestamp -or !$Timestamp.IsAbsoluteUri -or $Timestamp.Scheme -ne 'https' -or $Timestamp.UserInfo) {
        throw "Une URL HTTPS d’horodatage RFC 3161 est requise."
    }
    $output = $ExecutionContext.SessionState.Path.GetUnresolvedProviderPathFromPSPath($Destination)
    if (Test-Path -LiteralPath $output) { throw "Choisis un dossier de destination inexistant." }
    $tools = Join-Path $ENV:ProgramFiles 'Windows Kits\10\bin'
    if (!(Test-Path -LiteralPath $tools)) {
        $tools = Join-Path ([Environment]::GetFolderPath('ProgramFilesX86')) 'Windows Kits\10\bin'
    }
    $tool = Get-ChildItem -Path "$tools\*\x64\signtool.exe" |
        Sort-Object -Property FullName -Descending | Select-Object -First 1
    if (!$tool -or (Get-AuthenticodeSignature -LiteralPath $tool.FullName).Status -ne 'Valid') {
        throw "SignTool du SDK Windows est requis."
    }
}

$tmp = [IO.Path]::GetFullPath([IO.Path]::GetTempPath())
$work = [IO.Path]::Combine($tmp, "Tripudium-$([guid]::NewGuid().ToString('N'))")
New-Item -ItemType Directory -Path $work | Out-Null
try {
    $package = Join-Path $work 'Tripudium'
    New-Item -ItemType Directory -Path "$package\src" | Out-Null
    $entries = foreach ($path in $files) {
        $copy = Join-Path $package $path
        Copy-Item -LiteralPath (Join-Path $source $path) -Destination $copy
        $digest = (Get-FileHash -LiteralPath $copy -Algorithm SHA256).Hash
        '    { @"' + $path + '", "' + $digest + '" },'
    }
    $manifest = Join-Path $work 'Distribution.cs'
    @(
        'using System.Collections.Generic;'
        'namespace Tripudium { static class Distribution {'
        'public static readonly Dictionary<string,string> Files = new Dictionary<string,string> {'
        $entries
        '}; } }'
    ) | Set-Content -LiteralPath $manifest -Encoding utf8
    $target = if ($release) { 'winexe' } else { 'library' }
    $binary = if ($release) { "$package\Tripudium.exe" } else { "$work\Validation.dll" }
    & $compiler /nologo /warnaserror+ /codepage:65001 /platform:x64 /optimize+ "/target:$target" "/out:$binary" `
        /reference:System.Drawing.dll /reference:System.Windows.Forms.dll /reference:System.Web.Extensions.dll `
        "$PSScriptRoot\Pont.cs" $manifest
    if ($LASTEXITCODE -ne 0) { throw "Compilation échouée." }
    if (!$release) {
        Write-Output "Vérification réussie · compilation en bibliothèque temporaire · $($files.Count) fichiers liés · aucun exécutable."
        return
    }
    # /sha1 identifies a particular certificate. Both signatures use SHA-256.
    & $tool.FullName sign /s My /sha1 $Publisher /fd SHA256 /tr $Timestamp.AbsoluteUri /td SHA256 $binary
    if ($LASTEXITCODE -ne 0) { throw "Signature ou horodatage refusé." }
    & $tool.FullName verify /pa /all /tw $binary
    if ($LASTEXITCODE -ne 0) { throw "Échec du contrôle Authenticode." }
    $signed = Get-AuthenticodeSignature -LiteralPath $binary
    if ($signed.Status -ne 'Valid' -or !$signed.TimeStamperCertificate -or
        $signed.SignerCertificate.Thumbprint -ne $Publisher -or !(Test-TripudiumPublisher $signed.SignerCertificate)) {
        throw "Identité d’éditeur, confiance publique ou horodatage invalide."
    }
    # Never write an unsigned executable into the chosen destination.
    [IO.Directory]::Move($package, $output)
    Write-Output "Paquet vérifié · $output"
} finally {
    $resolved = (Get-Item -LiteralPath $work).FullName
    if ($resolved -eq $work -and [IO.Path]::GetDirectoryName($resolved) -eq $tmp.TrimEnd('\') -and
        [IO.Path]::GetFileName($resolved) -match '^Tripudium-[a-f0-9]{32}$') {
        Remove-Item -LiteralPath $resolved -Recurse -Force
    }
}
