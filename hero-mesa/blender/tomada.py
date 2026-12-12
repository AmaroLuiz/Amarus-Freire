# Prepara a cena 'Mesa' para uma das 6 tomadas e deixa o Blender renderizar.
# Uso, na pasta hero-mesa/blender (a tomada e as opcoes vao DEPOIS do "--"):
#   blender -b mesa.blend --python tomada.py -a -- V1_Cima
#   blender -b mesa.blend --python tomada.py -a -- V1_Cima --res 1280x720 --amostras 32
#   blender -b mesa.blend --python tomada.py -f 373 -- V3_Frente
#   blender -b mesa.blend --python tomada.py -o C:/pasta/teste-q### -f 1,90,180 -- V1_Cima --previa
# Tomadas: V1_Cima, V2_Inclinacao, V3_Frente, V1_Cima_Vertical, V2_Inclinacao_Vertical, V3_Frente_Vertical
# Opcoes:
#   --previa        50% da resolucao e 16 amostras
#   --res LxA       resolucao final (ex.: 1280x720). A saida vai para render/<pasta>-LxA/
#   --amostras N    amostras do Cycles (o denoise OIDN continua ligado)
# Saida: PNG por quadro, em render/<pasta>[-LxA]/q_####.png. Quadros que ja existem sao pulados,
# entao rodar o mesmo comando de novo continua de onde parou. O .blend nao e salvo.
import bpy, sys

args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
if not args:
    raise SystemExit('tomada.py: diga a tomada depois de "--", por exemplo: -- V1_Cima')
nome = args[0]
previa = '--previa' in args

def opcao(chave):
    if chave in args:
        i = args.index(chave)
        if i + 1 < len(args):
            return args[i + 1]
        raise SystemExit(f'tomada.py: falta o valor de {chave}')
    return None

res = opcao('--res')
amostras = opcao('--amostras')

ns = {}
exec(compile(bpy.data.texts['af_tomadas.py'].as_string(), 'af_tomadas.py', 'exec'), ns)
sc = ns['preparar'](nome, pct=50 if previa else 100, amostras=16 if previa else None)
r = sc.render
if res:
    w, h = (int(v) for v in res.lower().split('x'))
    r.resolution_x, r.resolution_y, r.resolution_percentage = w, h, 100
    r.filepath = '//render/%s-%dx%d/q_' % (ns['TOMADAS'][nome][3], w, h)
if amostras:
    sc.cycles.samples = int(amostras)
if not previa:
    # Uma instancia por tomada: sem marcador (placeholder). Se o render for interrompido,
    # o quadro pela metade nao fica gravado e e refeito ao rodar de novo.
    r.use_overwrite = False
    r.use_placeholder = False
print(f'TOMADA {nome}: camera {sc.camera.name}, quadros {sc.frame_start}-{sc.frame_end}, '
      f'{r.resolution_x}x{r.resolution_y} @ {r.resolution_percentage}%, {sc.cycles.samples} amostras, '
      f'denoise {sc.cycles.use_denoising} ({sc.cycles.denoiser}), saida {r.filepath}',
      flush=True)
