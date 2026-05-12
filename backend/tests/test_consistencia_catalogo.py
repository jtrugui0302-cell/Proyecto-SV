import unittest
import psycopg2
from psycopg2.extras import RealDictCursor

# Configuración (Usamos readonly para el test)
DB_CONFIG = "dbname=bd_pg_sv user=db_readonly password=SV.501010 host=localhost"

class TestCatalogoConsistencia(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.conn = psycopg2.connect(DB_CONFIG, cursor_factory=RealDictCursor)
        cls.cursor = cls.conn.cursor()

    @classmethod
    def tearDownClass(cls):
        cls.conn.close()

    def test_altura_consistencia(self):
        """
        Verifica que la altura definida en articulos_categorizacion (Regla)
        coincida con la altura usada en los códigos de la tabla articulos (Realidad).
        """
        sql = """
        SELECT 
            ac.cod_categoria, 
            ac.cod_subcategoria, 
            ac.altura as altura_regla, 
            SUBSTRING(a.codigo, 9, 1) as altura_real
        FROM articulos_categorizacion ac
        JOIN articulos a ON SUBSTRING(a.codigo, 10, 2) = ac.cod_categoria 
            AND SUBSTRING(a.codigo, 12, 1) = ac.cod_subcategoria
        WHERE ac.altura::text != SUBSTRING(a.codigo, 9, 1)
        GROUP BY ac.cod_categoria, ac.cod_subcategoria, ac.altura, altura_real;
        """
        self.cursor.execute(sql)
        mismatches = self.cursor.fetchall()
        
        self.assertEqual(len(mismatches), 0, f"Se encontraron {len(mismatches)} discrepancias de altura: {mismatches}")

    def test_medidas_existen_en_articulos(self):
        """
        Verifica que cada medida habilitada en la tabla 'medidas' 
        tenga al menos un artículo correspondiente en la tabla 'articulos'.
        """
        self.cursor.execute("SELECT codigos_categoria, cod_subcategoria, medidas_disponibles FROM medidas")
        medidas_defs = self.cursor.fetchall()
        
        missing_articles = []
        
        for m_def in medidas_defs:
            cats = m_def['codigos_categoria']
            subcat = m_def['cod_subcategoria']
            meds = m_def['medidas_disponibles']
            
            if isinstance(meds, str):
                meds = meds.replace('{', '').replace('}', '').replace('"', '').split(',')
                meds = [m.strip() for m in meds]
                
            for cat in cats:
                for i, _ in enumerate(meds):
                    code_med = str((i + 1) * 5).zfill(2)[-2:]
                    
                    self.cursor.execute(
                        "SELECT 1 FROM articulos WHERE codigo LIKE %s LIMIT 1",
                        (f"_________{cat}{subcat}{code_med}%",)
                    )

                    if not self.cursor.fetchone():
                        missing_articles.append(f"Cat:{cat} Sub:{subcat} MedidaCode:{code_med}")

        self.assertEqual(len(missing_articles), 0, f"Medidas sin artículos en DB: {missing_articles[:5]}... (Total: {len(missing_articles)})")

if __name__ == "__main__":
    unittest.main()

