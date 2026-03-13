import json
import openpyxl
import os

# Buscar el archivo
carpeta = r'C:\Users\farzuro\OneDrive\Documentos\SENIAT\PROYECTOS EN CURSO\HTML\WEB DESCARGAS UAD\public\assets\downloads'
archivo_excel = None

for f in os.listdir(carpeta):
    if 'clasificador' in f.lower() and (f.endswith('.xlsx') or f.endswith('.xls')):
        archivo_excel = os.path.join(carpeta, f)
        break

if not archivo_excel:
    print("No se encontró el archivo del clasificador")
    exit()

print(f"Archivo: {archivo_excel}")

wb = openpyxl.load_workbook(archivo_excel)

# Buscar hojas que contengan datos con códigos (empiezan con números)
print("\nBuscando hojas con códigos presupuestarios...")

for hoja_nombre in wb.sheetnames:
    ws = wb[hoja_nombre]
    tiene_codigos = False
    
    # Leer primeras 20 filas buscando códigos
    for row in ws.iter_rows(min_row=1, max_row=20, values_only=True):
        if row and row[0]:
            celda = str(row[0]).strip()
            # Buscar códigos tipo 4.01.00.00 o 4.1.1
            if celda and (celda[0].isdigit() or '.' in celda):
                tiene_codigos = True
                print(f"\n--- Hoja: {hoja_nombre} ---")
                print(f"Columnas: {ws.max_column}")
                
                # Mostrar estructura
                for i, row in enumerate(ws.iter_rows(min_row=1, max_row=10, values_only=True), 1):
                    if any(row):
                        print(f"Fila {i}: {row[:5]}")  # Primeras 5 columnas
                break
    
    if tiene_codigos:
        print(" <- TIENE DATOS")
