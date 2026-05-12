import sys
import os
import json
import psycopg2
from psycopg2.extras import RealDictCursor

# Configuración de conexión (Ajustar si es necesario)
DB_CONFIG = "dbname=bd_pg_sv user=db_readonly password=SV.501010 host=localhost"

def get_db():
    return psycopg2.connect(DB_CONFIG, cursor_factory=RealDictCursor)

def audit_catalogo():
    conn = get_db()
    cursor = conn.cursor()
    
    print("Iniciando auditoria de consistencia del catalogo...")
    
    # 0. Mapeo de alturas por Categoria/Subcategoria
    cursor.execute("SELECT cod_categoria, cod_subcategoria, altura FROM articulos_categorizacion")
    alturas_map = {(r['cod_categoria'], r['cod_subcategoria']): r['altura'] for r in cursor.fetchall()}

    # 1. Obtener todas las definiciones de medidas
    cursor.execute("SELECT codigos_categoria, cod_subcategoria, medidas_disponibles FROM medidas")
    medidas_defs = cursor.fetchall()
    
    MODELOS = ["001"] 
    MODULOS = ["A"]   
    ACABADOS = [0, 1]
    TIRADORES = [0, 1]
    
    total_combinaciones = 0
    errores = []
    exitos = 0
    
    for m_def in medidas_defs:
        categorias = m_def['codigos_categoria']
        subcat = m_def['cod_subcategoria']
        
        medidas_list = m_def['medidas_disponibles']
        if isinstance(medidas_list, str):
            medidas_list = medidas_list.replace('{', '').replace('}', '').replace('"', '').split(',')
            medidas_list = [m.strip() for m in medidas_list]

        for cat in categorias:
            # Obtener altura obligatoria para esta combinacion
            altura = alturas_map.get((cat, subcat), 0)
            
            for i, medida_label in enumerate(medidas_list):
                indice = i + 1
                codigo_medida = str(indice * 5).zfill(2)[-2:]
                
                for modelo in MODELOS:
                    for modulo in MODULOS:
                        for acabado in ACABADOS:
                            for tirador in TIRADORES:
                                # Generar prefijo de 14 digitos con la altura CORRECTA
                                prefix = f"38{modelo}{modulo}{acabado}{tirador}{altura}{cat}{subcat}{codigo_medida}"
                                
                                # Verificar si existen articulos para este prefijo
                                cursor.execute(
                                    "SELECT codigo FROM articulos WHERE codigo LIKE %s", 
                                    (f"{prefix}%",)
                                )
                                resultados = cursor.fetchall()
                                
                                total_combinaciones += 1
                                if not resultados:
                                    errores.append({
                                        "tipo": "MUEBLE_INEXISTENTE",
                                        "prefix": prefix,
                                        "detalle": f"Cat:{cat} Sub:{subcat} Medida:{medida_label} (Mapeo:{codigo_medida})",
                                        "params": f"Acabado:{acabado} Tirador:{tirador} Altura:{altura}"
                                    })
                                else:
                                    exitos += 1

    conn.close()
    
    # Generar reporte
    print("\n--- REPORTE DE AUDITORIA ---")
    print(f"Total combinaciones tecnicas verificadas: {total_combinaciones}")
    print(f"Combinaciones validas en DB: {exitos}")
    print(f"Combinaciones FALLIDAS (sin registros): {len(errores)}")
    
    if errores:
        print("\nPrimeros 10 errores detectados:")
        for err in errores[:10]:
            print(f"[-] {err['prefix']} | {err['detalle']} | {err['params']}")
            
        with open("auditoria_errores.json", "w") as f:
            json.dump(errores, f, indent=2)
        print(f"\nInforme detallado guardado en 'auditoria_errores.json'")
    else:
        print("\n[+] ¡EXITO! Todas las combinaciones configurables existen en la base de datos.")

if __name__ == "__main__":
    audit_catalogo()
