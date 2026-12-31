package com.example.gastos.movimientos;

import java.math.BigDecimal;
import java.time.LocalDate;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public final class Dtos {

    private Dtos() {
    }

    public record CategoriaRequest(@NotBlank @Size(max = 50) String nombre) {
    }

    public record CategoriaResponse(Long id, String nombre) {

        static CategoriaResponse de(Categoria c) {
            return new CategoriaResponse(c.getId(), c.getNombre());
        }
    }

    public record MovimientoRequest(
            @NotNull Long categoriaId,
            @NotNull Tipo tipo,
            @NotNull @DecimalMin("0.01") @Digits(integer = 10, fraction = 2) BigDecimal monto,
            @NotNull LocalDate fecha,
            @Size(max = 120) String descripcion) {
    }

    public record MovimientoResponse(Long id, Long categoriaId, String categoria, Tipo tipo, BigDecimal monto,
            LocalDate fecha, String descripcion) {

        static MovimientoResponse de(Movimiento m) {
            return new MovimientoResponse(m.getId(), m.getCategoria().getId(), m.getCategoria().getNombre(),
                    m.getTipo(), m.getMonto(), m.getFecha(), m.getDescripcion());
        }
    }

    public record Resumen(BigDecimal ingresos, BigDecimal gastos, BigDecimal saldo) {
    }
}