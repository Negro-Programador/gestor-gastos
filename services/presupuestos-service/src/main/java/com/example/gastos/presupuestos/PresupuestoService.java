package com.example.gastos.presupuestos;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.YearMonth;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import com.example.gastos.presupuestos.Dtos.Estado;
import com.example.gastos.presupuestos.Dtos.PresupuestoRequest;
import com.example.gastos.presupuestos.Dtos.PresupuestoResponse;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class PresupuestoService {

    /** A partir de este porcentaje del límite se avisa. */
    private static final int UMBRAL_AVISO = 80;

    private final PresupuestoRepository presupuestos;
    private final MovimientosCliente movimientos;

    public PresupuestoService(PresupuestoRepository presupuestos, MovimientosCliente movimientos) {
        this.presupuestos = presupuestos;
        this.movimientos = movimientos;
    }

    public List<PresupuestoResponse> listar(Long usuarioId, String token, YearMonth mes) {
        List<Presupuesto> lista = presupuestos.findByUsuarioIdAndMesOrderById(usuarioId, mes.toString());
        if (lista.isEmpty()) {
            return List.of();
        }
        Map<Long, String> nombres = nombres(token);
        Map<Long, BigDecimal> gastos = gastosPorCategoria(token, mes);
        return lista.stream().map(p -> respuesta(p, nombres, gastos)).toList();
    }

    public PresupuestoResponse crear(Long usuarioId, String token, PresupuestoRequest datos) {
        Map<Long, String> nombres = nombres(token);
        if (!nombres.containsKey(datos.categoriaId())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "La categoría no existe");
        }
        String mes = datos.mes().toString();
        if (presupuestos.existsByUsuarioIdAndCategoriaIdAndMes(usuarioId, datos.categoriaId(), mes)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Ya hay un presupuesto para esa categoría en ese mes");
        }
        Map<Long, BigDecimal> gastos = gastosPorCategoria(token, datos.mes());
        Presupuesto nuevo = presupuestos.save(
                new Presupuesto(usuarioId, datos.categoriaId(), mes, datos.limite()));
        return respuesta(nuevo, nombres, gastos);
    }

    public PresupuestoResponse actualizar(Long usuarioId, String token, Long id, BigDecimal limite) {
        Presupuesto presupuesto = buscar(usuarioId, id);
        Map<Long, String> nombres = nombres(token);
        Map<Long, BigDecimal> gastos = gastosPorCategoria(token, YearMonth.parse(presupuesto.getMes()));
        presupuesto.cambiarLimite(limite);
        return respuesta(presupuestos.save(presupuesto), nombres, gastos);
    }

    public void eliminar(Long usuarioId, Long id) {
        presupuestos.delete(buscar(usuarioId, id));
    }

    static int porcentaje(BigDecimal gastado, BigDecimal limite) {
        return gastado.multiply(BigDecimal.valueOf(100)).divide(limite, 0, RoundingMode.DOWN).intValue();
    }

    static Estado estado(BigDecimal gastado, BigDecimal limite) {
        // Se comparan los montos, no el porcentaje redondeado: un peso de más ya supera el límite.
        if (gastado.compareTo(limite) > 0) {
            return Estado.SUPERADO;
        }
        return porcentaje(gastado, limite) >= UMBRAL_AVISO ? Estado.CERCA : Estado.NORMAL;
    }

    private Presupuesto buscar(Long usuarioId, Long id) {
        return presupuestos.findByIdAndUsuarioId(id, usuarioId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "El presupuesto no existe"));
    }

    private Map<Long, String> nombres(String token) {
        return movimientos.categorias(token).stream()
                .collect(Collectors.toMap(MovimientosCliente.Categoria::id, MovimientosCliente.Categoria::nombre));
    }

    private Map<Long, BigDecimal> gastosPorCategoria(String token, YearMonth mes) {
        return movimientos.movimientos(token, mes).stream()
                .filter(m -> "GASTO".equals(m.tipo()))
                .collect(Collectors.toMap(MovimientosCliente.Movimiento::categoriaId,
                        MovimientosCliente.Movimiento::monto, BigDecimal::add));
    }

    private static PresupuestoResponse respuesta(Presupuesto p, Map<Long, String> nombres,
            Map<Long, BigDecimal> gastos) {
        BigDecimal gastado = gastos.getOrDefault(p.getCategoriaId(), BigDecimal.ZERO);
        return new PresupuestoResponse(p.getId(), p.getCategoriaId(),
                nombres.getOrDefault(p.getCategoriaId(), "Categoría eliminada"), p.getMes(), p.getLimite(), gastado,
                porcentaje(gastado, p.getLimite()), estado(gastado, p.getLimite()));
    }
}