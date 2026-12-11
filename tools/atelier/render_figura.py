import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '.')))
out, samples, jobs, fig = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4]
sys.argv = [sys.argv[0], out, samples]
import maqueta_atlas as A, figuras as F
A.make_atlas = getattr(F, fig)
for j in jobs.split(','):
    if j.startswith('p'): A.build(int(j[1])); A.render(f'{out}/{fig}-fase{j[1]}.png')
    elif j == 'c2': A.build(5, dust=0.35); A.render(f'{out}/{fig}-limpieza.png')
    elif j == 'c3': A.build(5, dust=0.75); A.render(f'{out}/{fig}-restauracion.png')
    elif j == 'd5': A.build(5, dark=True); A.render(f'{out}/{fig}-oscuro.png')
