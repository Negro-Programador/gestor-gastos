package com.example.gastos.movimientos;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import com.example.gastos.movimientos.Dtos.MovimientoRequest;
import com.example.gastos.movimientos.Dtos.MovimientoResponse;
import com.example.gastos.movimientos.Dtos.Resumen;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@Transactional
public class MovimientoService {

    private static final LocalDate INICIO = LocalDate.of(1900, 1, 1);
    private static final LocalDate FIN = LocalDate.of(9999, 12, 31);

    private final MovimientoRepository movimientos;
    private final CategoriaRepository categorias;

    public MovimientoService(MovimientoRepository movimientos, CategoriaRepository categorias) {
        this.movimientos = movimientos;
        this.categorias = categorias;
    }

    public List<MovimientoResponse> listar(Long usuarioId, LocalDate desde, LocalDate hasta, Long categoriaId) {
        return buscarEntre(usuarioId, desde, hasta).stream()
                .filter(m -> categoriaId == null || m.getCategoria().getId().equals(categoriaId))
                .map(MovimientoResponse::de)
                .toList();
    }

    public Resumen resumen(Long usuarioId, LocalDate desde, LocalDate hasta) {
        List<Movimiento> lista = buscarEntre(usuarioId, desde, hasta);
        BigDecimal ingresos = sumar(lista, Tipo.INGRESO);
        BigDecimal gastos = sumar(lista, Tipo.GASTO);
        return new Resumen(ingresos, gastos, ingresos.subtract(gastos));
    }

    public MovimientoResponse obtener(Long usuarioId, Long id) {
        return MovimientoResponse.de(buscar(usuarioId, id));
    }

    public MovimientoResponse crear(Long usuarioId, MovimientoRequest datos) {
        Movimiento movimiento = new Movimiento(usuarioId);
        aplicar(movimiento, usuarioId, datos);
        return MovimientoResponse.de(movimientos.save(movimiento));
    }

    public MovimientoResponse actualizar(Long usuarioId, Long id, MovimientoRequest datos) {
        Movimiento movimiento = buscar(usuarioId, id);
        aplicar(movimiento, usuarioId, datos);
        return MovimientoResponse.de(movimiento);
    }

    public void eliminar(Long usuarioId, Long id) {
        movimientos.delete(buscar(usuarioId, id));
    }

    private void aplicar(Movimiento movimiento, Long usuarioId, MovimientoRequest datos) {
        Categoria categoria = categorias.findByIdAndUsuarioId(datos.categoriaId(), usuarioId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "La categoría no existe"));
        movimiento.actualizar(categoria, datos.tipo(), datos.monto(), datos.fecha(), datos.descripcion());
    }

    private List<Movimiento> buscarEntre(Long usuarioId, LocalDate desde, LocalDate hasta) {
        return movimientos.findByUsuarioIdAndFechaBetweenOrderByFechaDescIdDesc(usuarioId,
                desde == null ? INICIO : desde, hasta == null ? FIN : hasta);
    }

    private Movimiento buscar(Long usuarioId, Long id) {
        return movimientos.findByIdAndUsuarioId(id, usuarioId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "El movimiento no existe"));
    }

    private static BigDecimal sumar(List<Movimiento> lista, Tipo tipo) {
        return lista.stream()
                .filter(m -> m.getTipo() == tipo)
                .map(Movimiento::getMonto)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }
}