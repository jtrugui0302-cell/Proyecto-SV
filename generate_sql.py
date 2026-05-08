import psycopg2

conn = psycopg2.connect(host='localhost', port=5432, dbname='bd_pg_sv', user='db_readonly', password='SV.501010')
cur = conn.cursor()

cur.execute('''
    SELECT 
        cod_subcategoria, 
        MAX(nombre_subcategoria) as nombre_subcategoria, 
        array_agg(DISTINCT cod_categoria) as codigos_categoria 
    FROM articulos_categorizacion 
    GROUP BY cod_subcategoria
    ORDER BY cod_subcategoria;
''')

rows = cur.fetchall()

print('INSERT INTO medidas (codigos_categoria, cod_subcategoria, medidas_disponibles) VALUES')
for i, row in enumerate(rows):
    cod_subcat = row[0]
    nombre_subcat = row[1]
    codigos_cat = row[2]
    
    array_str = "ARRAY[" + ", ".join([f"'{c}'" for c in codigos_cat]) + "]::VARCHAR[]"
    
    # Placeholder claro para el próximo Agente
    placeholder_medidas = '[AGENT_FILL_MEASURES]' 
    
    end_char = ',' if i < len(rows) - 1 else ';'
    # El comentario es fundamental para que el otro agente sepa qué buscar en el Excel
    print(f"  ({array_str}, '{cod_subcat}', '{placeholder_medidas}'){end_char} -- Buscar en Excel: {nombre_subcat} (Subcategoría {cod_subcat})")

cur.close()
conn.close()
