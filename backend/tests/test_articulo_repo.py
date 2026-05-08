import pytest
from unittest.mock import MagicMock
from backend.src.modules.catalogo.infrastructure.persistence.articulo_repo import obtener_todos_los_articulos

def test_obtener_todos_los_articulos():
    mock_db = MagicMock()
    mock_cursor = mock_db.cursor.return_value
    mock_cursor.fetchall.return_value = [("ART1", "Articulo 1", 100.0)]
    
    result = obtener_todos_los_articulos(mock_db)
    
    assert len(result) == 1
    assert result[0][0] == "ART1"
    mock_db.cursor.assert_called_once()
    mock_cursor.execute.assert_called_once_with("SELECT codigo, descripcion, precio_venta FROM articulos;")
    mock_cursor.close.assert_called_once()

def test_obtener_todos_los_articulos_error():
    mock_db = MagicMock()
    mock_db.cursor.side_effect = Exception("DB Error")
    
    with pytest.raises(Exception) as excinfo:
        obtener_todos_los_articulos(mock_db)
    
    assert "DB Error" in str(excinfo.value)
