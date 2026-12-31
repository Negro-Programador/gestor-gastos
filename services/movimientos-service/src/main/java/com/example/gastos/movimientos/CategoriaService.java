package com.example.gastos.movimientos;

import java.util.List;

import com.example.gastos.movimientos.Dtos.CategoriaRequest;
import com.example.gastos.movimientos.Dtos.CategoriaResponse;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@Transactional
public class CategoriaService {

    private final CategoriaRepository categorias;
    private final MovimientoRepository movimientos;

    public CategoriaService(CategoriaRepository categorias, MovimientoRepository movimientos) {
        this.categorias = categorias;
        this.movimientos = movimientos;
    }

    public List<CategoriaResponse> listar(Long usuarioId) {
        return categorias.findByUsuarioIdOrderByNombre(usuarioId).stream().map(CategoriaResponse::de).toList();
    }

    public CategoriaResponse obtener(Long usuarioId, Long id) {
        return CategoriaResponse.de(buscar(usuarioId, id));
    }

    public CategoriaResponse crear(Long usuarioId, CategoriaRequest datos) {
        String nombre = datos.nombre().trim();
        exigirNombreLibre(usuarioId, nombre, null);
        return CategoriaResponse.de(categorias.save(new Categoria(usuarioId, nombre)));
    }

    public CategoriaResponse actualizar(Long usuarioId, Long id, CategoriaRequest datos) {
        Categoria categoria = buscar(usuarioId, id);
        String nombre = datos.nombre().trim();
        exigirNombreLibre(usuarioId, nombre, id);
        categoria.renombrar(nombre);
        return CategoriaResponse.de(categoria);
    }

    public void eliminar(Long usuarioId, Long id) {
        Categoria categoria = buscar(usuarioId, id);
        if (movimientos.existsByCategoriaId(id)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "No se puede borrar una categoría que tiene movimientos");
        }
        categorias.delete(categoria);
    }

    private Categoria buscar(Long usuarioId, Long id) {
        // Una categoría ajena responde igual que una inexistente.
        return categorias.findByIdAndUsuarioId(id, usuarioId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "La categoría no existe"));
    }

    private void exigirNombreLibre(Long usuarioId, String nombre, Long idActual) {
        categorias.findByUsuarioIdAndNombreIgnoreCase(usuarioId, nombre)
                .filter(otra -> !otra.getId().equals(idActual))
                .ifPresent(otra -> {
                    throw new ResponseStatusException(HttpStatus.CONFLICT, "Ya tienes una categoría con ese nombre");
                });
    }
}