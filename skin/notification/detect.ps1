param([string]$Exe,[int]$OwnerId,[string]$Node='node',[switch]$Install)
$ErrorActionPreference='Stop'
if(!$Exe){$Exe=Join-Path (Get-AppxPackage OpenAI.Codex | Select-Object -First 1).InstallLocation 'app/ChatGPT.exe'}
$state=& $Node (Join-Path $PSScriptRoot 'fuse.mjs') $Exe
if($state -ne 'enabled'){
 if($state -eq 'disabled'){'当前安装包禁用了主进程调试，保留原生通知。'}
 else{'无法确认主进程调试能力，保留原生通知。'}
 return
}
$proc=@(Get-CimInstance Win32_Process -Filter "Name='ChatGPT.exe'" | Where-Object {$_.ExecutablePath -eq $Exe -and (!$OwnerId -or $_.ProcessId -eq $OwnerId) -and $_.CommandLine -notmatch '--type='})
if($proc.Count -ne 1 -or $proc[0].CommandLine -notmatch '(?:^|\s)--inspect=127\.0\.0\.1:(\d+)(?:\s|$)'){
 '安装包允许调试，但未找到明确指定的本机主进程调试端口，保留原生通知。';return
}
$port=[int]$Matches[1]
$s=@(Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue)
if($s.Count -ne 1 -or $s[0].LocalAddress -ne '127.0.0.1' -or $s[0].OwningProcess -ne $proc[0].ProcessId){
 '端口校验失败，保留原生通知。';return
}
if(!$Install){'主进程调试可用。此次只检查，不安装通知适配。';return}
& $Node (Join-Path $PSScriptRoot 'connect.mjs') $port $proc[0].ProcessId (Join-Path $PSHOME 'pwsh.exe')
