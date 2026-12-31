package com.example.gastos.presupuestos;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.math.BigDecimal;

import com.example.gastos.presupuestos.Dtos.Estado;

import org.junit.jupiter.api.Test;

class PresupuestoServiceTest {

    private static Estado estado(String gastado) {
        return PresupuestoService.estado(new BigDecimal(gastado), new BigDecimal("1000"));
    }

    @Test
    void esNormalPorDebajoDelOchentaPorCiento() {
        assertEquals(Estado.NORMAL, estado("799.99"));
    }

    @Test
    void avisaDesdeElOchentaPorCientoHastaElLimiteExacto() {
        assertEquals(Estado.CERCA, estado("800"));
        assertEquals(Estado.CERCA, estado("1000"));
    }

    @Test
    void marcaSuperadoAlPasarElLimite() {
        assertEquals(Estado.SUPERADO, estado("1000.01"));
    }
}