package com.example.gastos.presupuestos;

import java.math.BigDecimal;
import java.time.YearMonth;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;

public final class Dtos {

    private Dtos() {
    }

    public record PresupuestoRequest(
            @NotNull Long categoriaId,
            @NotNull YearMonth mes,
            @NotNull @DecimalMin("0.01") @Digits(integer = 10, fraction = 2) BigDecimal limite) {
    }

    public record LimiteRequest(
            @NotNull @DecimalMin("0.01") @Digits(integer = 10, fraction = 2) BigDecimal limite) {
    }

    public enum Estado {
        NORMAL, CERCA, SUPERADO
    }

    public record PresupuestoResponse(Long id, Long categoriaId, String categoria, String mes, BigDecimal limite,
            BigDecimal gastado, int porcentaje, Estado estado) {
    }
}