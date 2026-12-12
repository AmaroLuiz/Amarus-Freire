# Etapa 9: quadros PNG do Blender -> videos 1080p e capas do hero.
# Uso:  powershell -NoProfile -ExecutionPolicy Bypass -File .\preparar-videos.ps1
# Celular (depois do render vertical): acrescente -Vertical
param([switch]$Vertical)
$ErrorActionPreference = 'Stop'

$ffmpeg = (Get-Command ffmpeg -ErrorAction SilentlyContinue).Source
if (-not $ffmpeg) {
    $ffmpeg = (Get-ChildItem "$env:LOCALAPPDATA\Microsoft\WinGet\Packages\Gyan.FFmpeg*\*\bin\ffmpeg.exe" | Select-Object -First 1).FullName
}

$render = Join-Path $PSScriptRoot '..\blender\render'
if ($Vertical) { $pasta = '-720x1280'; $meio = '-vertical'; $sufixo = '-vertical'; $tam = '1080:1920' }
else           { $pasta = '-1280x720'; $meio = '';          $sufixo = '';          $tam = '1920:1080' }

# Lanczos + leve nitidez, ja convertido para BT.709
$filtro = "scale=${tam}:flags=lanczos+accurate_rnd+full_chroma_int:out_color_matrix=bt709:out_range=tv,format=yuv444p,unsharp=5:5:0.45:5:5:0,format=yuv420p"
$cor = @('-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-color_range','tv')

# Cada faixa para um quadro antes da emenda: o quadro da emenda (180, 284, 463)
# pertence ao video seguinte (ou a volta do loop), entao nada se repete.
$tomadas = @(
    @{ nome = '1-cima';       inicio = 1;   total = 179 },   # q1..q179
    @{ nome = '2-inclinacao'; inicio = 180; total = 104 },   # q180..q283
    @{ nome = '3-frente';     inicio = 284; total = 179 }    # q284..q462
)

# Lista unica: o PowerShell quebraria opcoes como -c:v se viessem soltas
function Invoke-Ffmpeg([object[]]$opcoes) {
    & $ffmpeg -hide_banner -loglevel error -y @opcoes
    if ($LASTEXITCODE -ne 0) { throw "ffmpeg falhou ($LASTEXITCODE)" }
}

foreach ($t in $tomadas) {
    $quadros = Join-Path $render "$($t.nome)$meio$pasta\q_%04d.png"
    $saida = Join-Path $PSScriptRoot "$($t.nome)$sufixo"
    $entrada = @('-framerate','30','-start_number',$t.inicio,'-i',$quadros,'-frames:v',$t.total,'-vf',$filtro,'-an')

    Write-Host "$($t.nome): MP4 (H.264)"
    Invoke-Ffmpeg ($entrada + $cor + @('-c:v','libx264','-preset','veryslow','-crf','20','-profile:v','high','-level','4.1',
        '-x264-params','aq-mode=3','-pix_fmt','yuv420p','-movflags','+faststart',"$saida.mp4"))

    # AV1 em 10 bits: segura os degrades escuros sem faixas
    Write-Host "$($t.nome): WebM (AV1)"
    Invoke-Ffmpeg ($entrada + $cor + @('-c:v','libsvtav1','-preset','4','-crf','30','-pix_fmt','yuv420p10le',
        '-svtav1-params','tune=0',"$saida.webm"))

    # Capa = primeiro quadro
    $primeiro = $quadros.Replace('%04d', ('{0:D4}' -f $t.inicio))
    Invoke-Ffmpeg @('-i',$primeiro,'-vf',$filtro,'-frames:v','1','-c:v','libwebp','-quality','88',"$saida.webp")
}

# Estado final do hero = ultimo quadro do Video 3
$fim = Join-Path $render "3-frente$meio$pasta\q_0463.png"
Invoke-Ffmpeg @('-i',$fim,'-vf',$filtro,'-frames:v','1','-c:v','libwebp','-quality','88',(Join-Path $PSScriptRoot "3-frente-fim$sufixo.webp"))
