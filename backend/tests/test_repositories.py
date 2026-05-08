import pytest
from unittest.mock import MagicMock
from backend.src.modules.catalogo.infrastructure.persistence.catalogo_repo import get_all_modulos, get_all_modelos, get_all_categorias

def test_get_all_modulos():
    mock_db = MagicMock()
    mock_cursor = mock_db.cursor.return_value
    mock_cursor.fetchall.return_value = [{"id": 1, "codigo_modulo": "MOD1", "descripcion": "Modulo 1"}]
    
    result = get_all_modulos(mock_db)
    
    assert len(result) == 1
    assert result[0]["codigo_modulo"] == "MOD1"
    mock_cursor.execute.assert_called_once()
    mock_cursor.close.assert_called_once()

def test_get_all_modelos():
    mock_db = MagicMock()
    mock_cursor = mock_db.cursor.return_value
    mock_cursor.fetchall.return_value = [{"id": 1, "grupo_modelo": "G1", "modelo": "M1"}]
    
    result = get_all_modelos(mock_db)
    
    assert len(result) == 1
    assert result[0]["modelo"] == "M1"
    mock_cursor.execute.assert_called_once()
    mock_cursor.close.assert_called_once()

def test_get_all_categorias():
    mock_db = MagicMock()
    mock_cursor = mock_db.cursor.return_value
    mock_cursor.fetchall.return_value = [{"id": 1, "nombre_categoria": "Cat1"}]
    
    result = get_all_categorias(mock_db)
    
    assert len(result) == 1
    assert result[0]["nombre_categoria"] == "Cat1"
    mock_cursor.execute.assert_called_once()
    mock_cursor.close.assert_called_once()
