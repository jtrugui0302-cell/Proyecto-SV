import pytest
from unittest.mock import MagicMock, patch
from backend.repositories.articulo_repo import obtener_todos_los_articulos

@patch("backend.repositories.articulo_repo.get_db_connection")
def test_obtener_todos_los_articulos(mock_get_conn):
    mock_conn = MagicMock()
    mock_get_conn.return_value = mock_conn
    mock_cursor = mock_conn.cursor.return_value
    mock_cursor.fetchall.return_value = [("ART1", "Articulo 1", 100.0)]
    
    result = obtener_todos_los_articulos()
    
    assert len(result) == 1
    assert result[0][0] == "ART1"
    mock_get_conn.assert_called_once()
    mock_cursor.execute.assert_called_once_with("SELECT codigo, descripcion, precio_venta FROM articulos;")
    mock_cursor.close.assert_called_once()
    mock_conn.close.assert_called_once()

@patch("backend.repositories.articulo_repo.get_db_connection")
def test_obtener_todos_los_articulos_error(mock_get_conn):
    mock_get_conn.side_effect = Exception("DB Error")
    
    with pytest.raises(Exception) as excinfo:
        obtener_todos_los_articulos()
    
    assert "DB Error" in str(excinfo.value)
