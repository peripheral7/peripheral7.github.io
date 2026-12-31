# econ-ask 릴레이 자동 시작 — 작업 스케줄러 "EconAsk_Relay"(로그온할 때 + 30분마다)가 부른다.
# 127.0.0.1:8791 이 이미 듣고 있으면 아무것도 하지 않는다. 기록: relay.log
$Here = Split-Path -Parent $MyInvocation.MyCommand.Path
if (Get-NetTCPConnection -LocalPort 8791 -State Listen -ErrorAction SilentlyContinue) { exit 0 }
Get-CimInstance Win32_Process -Filter "Name='cloudflared.exe'" | Where-Object { $_.CommandLine -like '*127.0.0.1:8791*' } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force }
$node = (Get-Command node -ErrorAction SilentlyContinue).Source
if (-not $node) { $node = 'C:\Program Files\nodejs\node.exe' }
Start-Process -FilePath 'cmd.exe' -ArgumentList '/c', "`"$node`" relay.mjs >> relay.log 2>&1" -WorkingDirectory $Here -WindowStyle Hidden
