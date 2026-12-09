param([string]$Title='Jump Night',[string]$Message='视频封面已经做好了。',[guid]$ThreadId,[switch]$Bridge,[switch]$Voice,[string]$Snapshot)
$ErrorActionPreference='Stop'
if($Bridge){
 [Console]::InputEncoding=[Text.UTF8Encoding]::new($false)
 $data=[Console]::ReadLine()|ConvertFrom-Json
 $Title=$data.title
 $Message=$data.body
}
Add-Type -AssemblyName PresentationFramework
$art=Join-Path $PSScriptRoot '../../art'
[xml]$layout=Get-Content (Join-Path $PSScriptRoot 'card.xaml') -Raw
$w=[Windows.Markup.XamlReader]::Load([Xml.XmlNodeReader]::new($layout))
$card=$w.FindName('Card')
$bar=$w.FindName('Progress').RenderTransform
$w.FindName('Heading').Text=$Title -replace '\s+',' '
$w.FindName('Body').Text=$Message -replace '\s+',' '
$w.FindName('Sticker').Source=[Windows.Media.Imaging.BitmapImage]::new([uri](Resolve-Path (Join-Path $art 'stickers/01-done.png')).Path)
$area=[Windows.SystemParameters]::WorkArea
$w.Left=$area.Right-$w.Width-9
$w.Top=$area.Bottom-$w.Height-8
$w.FindName('Dismiss').add_Click({$w.Close()})
$card.add_MouseLeftButtonUp({
 if($Bridge){[Console]::WriteLine("OPEN")}
 if($ThreadId){try{Start-Process -FilePath ('codex://threads/'+$ThreadId.ToString('D'))}catch{Write-Warning '无法打开聊天'}}
 $w.Close()
})
$player=[Windows.Media.MediaPlayer]::new()
$anim=[Windows.Media.Animation.DoubleAnimation]::new(1,0,[TimeSpan]::FromSeconds(6))
$clock=$anim.CreateClock()
$clock.add_Completed({$w.Close()})
$bar.ApplyAnimationClock([Windows.Media.ScaleTransform]::ScaleXProperty,$clock)
$card.add_MouseEnter({$clock.Controller.Pause()})
$card.add_MouseLeave({$clock.Controller.Resume()})
$w.add_Loaded({
 $clock.Controller.Begin()
 if([Windows.SystemParameters]::ClientAreaAnimation){
  $slide=[Windows.Media.Animation.DoubleAnimation]::new(16,0,[TimeSpan]::FromMilliseconds(220))
  $slide.EasingFunction=[Windows.Media.Animation.CubicEase]::new()
  $card.RenderTransform.BeginAnimation([Windows.Media.TranslateTransform]::YProperty,$slide)
  $w.BeginAnimation([Windows.UIElement]::OpacityProperty,[Windows.Media.Animation.DoubleAnimation]::new(0,1,[TimeSpan]::FromMilliseconds(140)))
 }
 if($Voice){$player.Volume=.32;$player.Open([uri](Resolve-Path (Join-Path $art 'audio/done.mp3')).Path);$player.Play()}
})
if($Snapshot){
 $card.Measure([Windows.Size]::new(398,144))
 $card.Arrange([Windows.Rect]::new(0,0,398,144))
 $card.UpdateLayout()
 $bmp=[Windows.Media.Imaging.RenderTargetBitmap]::new(796,288,192,192,[Windows.Media.PixelFormats]::Pbgra32)
 $bmp.Render($card)
 $enc=[Windows.Media.Imaging.PngBitmapEncoder]::new()
 $enc.Frames.Add([Windows.Media.Imaging.BitmapFrame]::Create($bmp))
 $out=[IO.File]::Create($Snapshot)
 try{$enc.Save($out)}finally{$out.Dispose()}
 return
}
if($Bridge){
 [void]([Windows.Interop.WindowInteropHelper]::new($w)).EnsureHandle()
 $w.add_ContentRendered({[Console]::WriteLine('VISIBLE')})
 [Console]::WriteLine('READY')
 if([Console]::ReadLine() -ne 'SHOW'){return}
}
try{[void]$w.ShowDialog()}finally{$player.Close();$clock.Controller.Stop()}
