import json
import csv
import requests
import io

url = "https://drive.google.com/uc?export=download&id=1RMd0VPi_GEHx6hB03dsjzJzaNIPr854W"

print("Descargando CSV...")
response = requests.get(url)
response.encoding = 'utf-8'

# Guardar temporalmente
with open('temp_clasificador.csv', 'w', encoding='utf-8') as f:
    f.write(response.text)

print("Procesando CSV...")

clasificador = {
    "recursos": [],
    "egresos": [],
    "metadata": {
        "año": "2025",
        "fuente": "ONAPRE",
        "descripcion": "Clasificador Presupuestario de Recursos y Egresos 2025"
    }
}

def es_codigo(valor):
    if not valor:
        return False
    valor = str(valor).strip()
    return valor.startswith('3.') or valor.startswith('4.')

# Leer CSV
with open('temp_clasificador.csv', 'r', encoding='utf-8') as f:
    reader = csv.DictReader(f, delimiter=';')
    
    for row in reader:
        # Manejar BOM en el nombre de columna
        codigo_key = [k for k in row.keys() if 'CODIGO' in k][0]
        nombre_key = [k for k in row.keys() if 'NOMBRE' in k][0]
        
        codigo = row.get(codigo_key, '').strip()
        nombre = row.get(nombre_key, '').strip()
        
        if not es_codigo(codigo):
            continue
        
        # Limpiar nombre (quitar saltos de línea y espacios extra)
        nombre = nombre.replace('\n', ' ').replace('\r', ' ').strip()
        # Tomar solo la primera línea del nombre si tiene descripción larga
        if len(nombre) > 100:
            nombre = nombre.split('.')[0] + '.'
        
        if codigo.startswith('3.'):
            clasificador["recursos"].append({
                "codigo": codigo,
                "nombre": nombre
            })
        elif codigo.startswith('4.'):
            clasificador["egresos"].append({
                "codigo": codigo,
                "nombre": nombre
            })

# Eliminar duplicados
def eliminar_duplicados(lista):
    seen = set()
    resultado = []
    for item in lista:
        if item['codigo'] not in seen:
            seen.add(item['codigo'])
            resultado.append(item)
    return resultado

clasificador['recursos'] = eliminar_duplicados(clasificador['recursos'])
clasificador['egresos'] = eliminar_duplicados(clasificador['egresos'])

# Ordenar
clasificador['recursos'].sort(key=lambda x: x['codigo'])
clasificador['egresos'].sort(key=lambda x: x['codigo'])

# Guardar JSON
ruta_json = r'C:\Users\farzuro\OneDrive\Documentos\SENIAT\PROYECTOS EN CURSO\HTML\WEB DESCARGAS UAD\public\assets\data\clasificador.json'
with open(ruta_json, 'w', encoding='utf-8') as f:
    json.dump(clasificador, f, ensure_ascii=False, indent=2)

print(f"\nJSON creado exitosamente!")
print(f"  - Recursos: {len(clasificador['recursos'])} códigos")
print(f"  - Egresos: {len(clasificador['egresos'])} códigos")
print(f"  - Archivo: {ruta_json}")
