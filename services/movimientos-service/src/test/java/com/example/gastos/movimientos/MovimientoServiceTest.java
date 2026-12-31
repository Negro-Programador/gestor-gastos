package com.example.gastos.movimientos;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import com.example.gastos.movimientos.Dtos.Resumen;

import org.junit.jupiter.api.Test;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

class MovimientoServiceTest {

    private final MovimientoRepository movimientos = mock(MovimientoRepository.class);
    private final CategoriaRepository categorias = mock(CategoriaRepository.class);

    private static Movimiento movimiento(Tipo tipo, String monto) {
        Movimiento m = new Movimiento(1L);
        m.actualizar(new Categoria(1L, "Varios"), tipo, new BigDecimal(monto), LocalDate.of(2026, 12, 1), null);
        return m;
    }

    @Test
    void calculaElSaldoRestandoLosGastosDeLosIngresos() {
        when(movimientos.findByUsuarioIdAndFechaBetweenOrderByFechaDescIdDesc(any(), any(), any()))
                .thenReturn(List.of(movimiento(Tipo.INGRESO, "1000.00"), movimiento(Tipo.GASTO, "250.50"),
                        movimiento(Tipo.GASTO, "100.00")));

        Resumen resumen = new MovimientoService(movimientos, categorias).resumen(1L, null, null);

        assertEquals(new BigDecimal("649.50"), resumen.saldo());
        assertEquals(new BigDecimal("350.50"), resumen.gastos());
    }

    @Test
    void noBorraUnaCategoriaConMovimientos() {
        when(categorias.findByIdAndUsuarioId(5L, 1L)).thenReturn(Optional.of(new Categoria(1L, "Comida")));
        when(movimientos.existsByCategoriaId(5L)).thenReturn(true);

        ResponseStatusException error = assertThrows(ResponseStatusException.class,
                () -> new CategoriaService(categorias, movimientos).eliminar(1L, 5L));

        assertEquals(HttpStatus.CONFLICT, error.getStatusCode());
        verify(categorias, never()).delete(any());
    }
}