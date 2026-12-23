# windows-security-check.ps1 — read-only checks for the Windows host.
#
# Run in an ordinary PowerShell on the local machine:
#     powershell -ExecutionPolicy Bypass -File scripts\windows-security-check.ps1
#
# This is the half of the boundary WSL cannot see. WSL2 mirrored networking
# shares localhost with Windows, so anything listening here is reachable by
# anything on this PC, and a Tailscale funnel or a portproxy rule is reachable
# from the internet. It changes nothing; it only reports.

$ErrorActionPreference = "Continue"
$risk = 0

function Pass($msg) { Write-Host "PASS  $msg" -ForegroundColor Green }
function Risk($msg) { Write-Host "RISK  $msg" -ForegroundColor Red; $script:risk++ }
function Note($msg) { Write-Host "NOTE  $msg" -ForegroundColor Yellow }

Write-Host "== listening on non-loopback addresses =="
$listeners = Get-NetTCPConnection -State Listen -ErrorAction SilentlyContinue |
  Where-Object { $_.LocalAddress -notin @("127.0.0.1", "::1") }
if (-not $listeners) {
  Pass "nothing is listening on a routable address"
} else {
  foreach ($l in $listeners) {
    $name = (Get-Process -Id $l.OwningProcess -ErrorAction SilentlyContinue).ProcessName
    Risk ("{0}:{1} ({2}, pid {3})" -f $l.LocalAddress, $l.LocalPort, $name, $l.OwningProcess)
  }
}

Write-Host "== ports that matter to PyPath =="
foreach ($port in 4173, 8080, 11434, 43123) {
  $bound = Get-NetTCPConnection -State Listen -LocalPort $port -ErrorAction SilentlyContinue
  if (-not $bound) { Note "port $port is not listening" ; continue }
  foreach ($b in $bound) {
    if ($b.LocalAddress -in @("127.0.0.1", "::1")) { Pass "port $port is loopback-only ($($b.LocalAddress))" }
    else { Risk "port $port is exposed on $($b.LocalAddress)" }
  }
}

Write-Host "== Tailscale serve / funnel =="
if (Get-Command tailscale -ErrorAction SilentlyContinue) {
  $serve = tailscale serve status 2>&1 | Out-String
  $funnel = tailscale funnel status 2>&1 | Out-String
  if ($funnel -match "https://" -or $funnel -notmatch "No serve config|not enabled") {
    if ($funnel -match "https://") { Risk "a Tailscale funnel is configured:`n$funnel" }
    else { Note "funnel status: $($funnel.Trim())" }
  } else { Pass "no Tailscale funnel" }
  if ($serve -match "https://") { Note "Tailscale serve is configured (tailnet-only):`n$serve" }
  else { Pass "no Tailscale serve" }
} else {
  Note "tailscale CLI not found in PATH; check the Tailscale app's Serve/Funnel tab by hand"
}

Write-Host "== WSL port proxy rules =="
$proxies = netsh interface portproxy show v4tov4 2>&1 | Out-String
if ($proxies -match "0\.0\.0\.0|Listen\s+on") {
  $body = ($proxies -split "`r?`n" | Where-Object { $_ -match "\d+\.\d+\.\d+\.\d+" })
  if ($body) { Risk "portproxy rules exist:`n$($body -join "`n")" } else { Pass "no portproxy rules" }
} else { Pass "no portproxy rules" }

Write-Host "== firewall profiles =="
Get-NetFirewallProfile -ErrorAction SilentlyContinue | ForEach-Object {
  if ($_.Enabled) { Pass "firewall profile $($_.Name) is enabled (inbound default: $($_.DefaultInboundAction))" }
  else { Risk "firewall profile $($_.Name) is disabled" }
}

Write-Host ""
if ($risk -eq 0) { Write-Host "RESULT: PASS - nothing on this PC reaches beyond loopback" -ForegroundColor Green; exit 0 }
Write-Host "RESULT: $risk risk(s) above - fix before calling this private" -ForegroundColor Red
exit 1
