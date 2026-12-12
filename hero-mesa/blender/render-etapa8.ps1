# Etapa 8 - render das 3 tomadas horizontais (V1, V2, V3) em 1280x720, 32 amostras + denoise.
# Roda sozinho e pode ser retomado: quadros que ja existem sao pulados.
#
# Iniciar ou retomar (numa janela do PowerShell, na pasta hero-mesa\blender):
#   powershell -NoProfile -ExecutionPolicy Bypass -File .\render-etapa8.ps1
# Acompanhar:  Get-Content .\render\etapa8.log -Tail 20 -Wait
# Parar:       feche a janela deste script (ou Stop-Process -Name blender)
#
# Enquanto roda, o Windows nao entra em suspensao (a tela pode apagar).

param(
    [string[]]$Tomadas = @('V1_Cima', 'V2_Inclinacao', 'V3_Frente'),
    [string]$Res = '1280x720',
    [int]$Amostras = 32
)

$ErrorActionPreference = 'Continue'   # o Blender escreve no stderr; nao pode parar o script
$pasta = $PSScriptRoot
Set-Location $pasta
$blender = 'C:\Program Files\Blender Foundation\Blender 5.2\blender.exe'
New-Item -ItemType Directory -Force (Join-Path $pasta 'render') | Out-Null
$log = Join-Path $pasta 'render\etapa8.log'

# Impede a suspensao do Windows enquanto o script estiver aberto.
Add-Type -Namespace AF -Name Energia -MemberDefinition '[DllImport("kernel32.dll")] public static extern uint SetThreadExecutionState(uint esFlags);'
[AF.Energia]::SetThreadExecutionState([uint32]2147483649) | Out-Null   # ES_CONTINUOUS | ES_SYSTEM_REQUIRED

function Write-Log([string]$texto) {
    $linha = '{0:yyyy-MM-dd HH:mm:ss}  {1}' -f (Get-Date), $texto
    Add-Content -Path $log -Value $linha -Encoding utf8
    Write-Host $linha
}

$pastas = @{ 'V1_Cima' = '1-cima'; 'V2_Inclinacao' = '2-inclinacao'; 'V3_Frente' = '3-frente';
             'V1_Cima_Vertical' = '1-cima-vertical'; 'V2_Inclinacao_Vertical' = '2-inclinacao-vertical';
             'V3_Frente_Vertical' = '3-frente-vertical' }
$quadros = @{ 'V1' = 180; 'V2' = 105; 'V3' = 180 }

Write-Log "=== Etapa 8: $($Tomadas -join ', ') em $Res, $Amostras amostras ==="
try {
    foreach ($t in $Tomadas) {
        $saida = Join-Path $pasta ("render\{0}-{1}" -f $pastas[$t], $Res)
        $feitos = @(Get-ChildItem $saida -Filter 'q_*.png' -ErrorAction SilentlyContinue | Where-Object Length -gt 0).Count
        $total = $quadros[$t.Substring(0, 2)]
        if ($feitos -ge $total) { Write-Log "$t ja completo ($feitos/$total), pulando"; continue }
        Write-Log "$t comecando ($feitos/$total ja prontos)"
        $inicio = Get-Date
        & $blender -b mesa.blend --python tomada.py -a -- $t --res $Res --amostras $Amostras 2>&1 |
            ForEach-Object {
                $l = "$_"
                if ($l -match 'TOMADA|Saved:|Time:|Error|rror:|Traceback') { Write-Log "  $l" }
            }
        $feitos = @(Get-ChildItem $saida -Filter 'q_*.png' -ErrorAction SilentlyContinue | Where-Object Length -gt 0).Count
        Write-Log ("$t terminou o processo: $feitos/$total quadros, {0:N1} h" -f ((Get-Date) - $inicio).TotalHours)
    }
    Write-Log '=== FIM ==='
}
finally {
    [AF.Energia]::SetThreadExecutionState([uint32]2147483648) | Out-Null   # libera a suspensao
}
