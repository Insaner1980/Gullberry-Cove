[CmdletBinding()]
param([switch]$PlanOnly, [switch]$AllowExternalUpload)

& 'C:\Dev\Web-check\tools\Invoke-WebSonar.ps1' -Root (Split-Path $PSScriptRoot) @PSBoundParameters
exit $LASTEXITCODE
