param([switch]$InspectNotifications)
$ErrorActionPreference='Stop'
try {
 $pkg=Get-AppxPackage -Name OpenAI.Codex | Select-Object -First 1
 if(!$pkg){throw '未找到商店版 Codex。'}
 $exe=Join-Path $pkg.InstallLocation 'app\ChatGPT.exe'
 if(!(Test-Path -LiteralPath $exe)){throw '客户端路径已变化，已停止。'}
 $node=(Get-Command node.exe -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1).Source
 if(!$node){$node=Join-Path $PSHOME "..\..\node\bin\node.exe"}
 if(!(Test-Path -LiteralPath $node)){throw '没找到 Node.js。请到 https://nodejs.org/en/download 安装 Windows LTS 版，再重新双击启动文件。'}
 if([version]((& $node --version).TrimStart('v')) -lt [version]'22.4.0'){throw '需要 Node.js 22.4 或更新版本。'}
 $running=@(Get-CimInstance Win32_Process -Filter "Name='ChatGPT.exe'" | Where-Object {$_.ExecutablePath -eq $exe -and $_.CommandLine -notmatch '--type='})
 if($running.Count){
   if($running.Count -ne 1 -or $running[0].CommandLine -notmatch '--jump-night-local\b' -or $running[0].CommandLine -notmatch '--remote-debugging-port=(\d+)'){
     throw 'Codex 正在运行。请先保存工作并从托盘完全退出，再双击启动。没有关闭任何窗口。'
   }
   $port=[int]$Matches[1];$ownerId=$running[0].ProcessId
 } else {
   Write-Host 'Jump Night 将启动官方 Codex。本机调试端口会保持到 Codex 完全退出。'
   Write-Host '同机程序可能通过该端口读取或操作页面。请仅在可信电脑上使用。'
   $listener=[Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback,0)
   $listener.Start();$port=$listener.LocalEndpoint.Port;$listener.Stop()
   Add-Type -TypeDefinition @"
using System;
using System.Runtime.InteropServices;
public static class JumpActivation {
 [ComImport,Guid("2e941141-7f97-4756-ba1d-9decde894a3d"),InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
 interface IActivate {
  [PreserveSig] int ActivateApplication([MarshalAs(UnmanagedType.LPWStr)]string app,[MarshalAs(UnmanagedType.LPWStr)]string args,uint options,out uint pid);
 }
 public static uint Start(string id,string args) {
  var obj=Activator.CreateInstance(Type.GetTypeFromCLSID(new Guid("45ba127d-10a8-46ea-8ab7-56ea9078943c")));
  uint pid;Marshal.ThrowExceptionForHR(((IActivate)obj).ActivateApplication(id,args,0,out pid));return pid;
 }
}
"@
   $extra=''
   if($InspectNotifications){
     $fuse=Join-Path $PSScriptRoot 'notification/fuse.mjs'
     if((& $node $fuse $exe) -eq 'enabled'){
       Write-Warning '本次启动会额外开放主进程调试端口，同机程序可通过该端口执行代码。完全退出 Codex 后关闭。'
       $probe=[Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback,0)
       try{$probe.Start();$inspectPort=$probe.LocalEndpoint.Port}finally{$probe.Stop()}
       if($inspectPort -ne $port){$extra=" --inspect=127.0.0.1:$inspectPort"}
     }
   }
   $ownerId=[JumpActivation]::Start(($pkg.PackageFamilyName+'!App'),"--jump-night-local --remote-debugging-address=127.0.0.1 --remote-debugging-port=$port$extra")
 }
 $until=(Get-Date).AddSeconds(35)
 do {
   $sockets=@(Get-NetTCPConnection -State Listen -LocalPort $port -ErrorAction SilentlyContinue)
   if($sockets.Count){break}
   Start-Sleep -Milliseconds 600
 } while((Get-Date) -lt $until)
 if(!$sockets.Count){throw '没有找到本机调试端口。请完全退出后从普通快捷方式恢复。'}
 foreach($socket in $sockets){
   if($socket.LocalAddress -notin @('127.0.0.1','::1') -or $socket.OwningProcess -ne $ownerId -or (Get-Process -Id $socket.OwningProcess).Path -ne $exe){throw '监听地址、进程或安装路径不匹配，已停止。'}
 }
 & $node (Join-Path $PSScriptRoot 'attach.mjs') $port --with-watcher
 if($LASTEXITCODE){throw '未确认换肤成功。若窗口仍在加载，可再次双击。'}
 try {
   & (Join-Path $PSScriptRoot 'notification/detect.ps1') -Exe $exe -OwnerId $ownerId -Node $node -Install
 } catch {Write-Warning '通知适配不可用，继续使用原生通知。'}
 $watch=Join-Path $PSScriptRoot 'watch.mjs'
 $observer=Start-Process -FilePath $node -ArgumentList @(('"{0}"' -f $watch),$port) -WindowStyle Hidden -PassThru
 if($observer.WaitForExit(800) -and $observer.ExitCode -ne 0){throw 'Jump Night window observer failed.'}
 Write-Host '样式已应用。完全退出后从原快捷方式启动即可恢复。'
} catch {
 Write-Host $_.Exception.Message -ForegroundColor Yellow
 Write-Host '若本次已启动调试模式，请完全退出 Codex 以关闭端口。'
 exit 1
}
