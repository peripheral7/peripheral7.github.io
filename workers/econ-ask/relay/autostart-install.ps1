# 릴레이 자동 시작 등록(로그온 + 30분마다). 해제: -Remove
param([switch]$Remove)
$name = 'EconAsk_Relay'
if ($Remove) { Unregister-ScheduledTask -TaskName $name -Confirm:$false; exit }
$script = Join-Path (Split-Path -Parent $MyInvocation.MyCommand.Path) 'autostart.ps1'
$act = New-ScheduledTaskAction -Execute 'powershell.exe' -Argument "-NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File `"$script`""
$t1 = New-ScheduledTaskTrigger -AtLogOn -User $env:USERNAME
$t2 = New-ScheduledTaskTrigger -Once -At (Get-Date) -RepetitionInterval (New-TimeSpan -Minutes 30)
Register-ScheduledTask -TaskName $name -Action $act -Trigger $t1, $t2 -Settings (New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries) -Force | Out-Null
"registered $name"
