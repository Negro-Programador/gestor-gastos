package com.example.gastos.presupuestos;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.math.BigDecimal;
import java.util.List;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.web.server.ResponseStatusException;

@SpringBootTest
@AutoConfigureMockMvc
class PresupuestoApiTest {

    private static final String PRESUPUESTO = """
            {"categoriaId":7,"mes":"2026-12","limite":20000}""";

    @Autowired
    private MockMvc mvc;

    @Autowired
    private PresupuestoRepository presupuestos;

    @MockitoBean
    private MovimientosCliente movimientos;

    @BeforeEach
    void preparar() {
        presupuestos.deleteAll();
        when(movimientos.categorias(any()))
                .thenReturn(List.of(new MovimientosCliente.Categoria(7L, "Comida")));
        when(movimientos.movimientos(any(), any()))
                .thenReturn(List.of(new MovimientosCliente.Movimiento(7L, "GASTO", new BigDecimal("18000"))));
    }

    private ResultActions crear(String json) throws Exception {
        return mvc.perform(post("/api/presupuestos").with(jwt().jwt(t -> t.subject("1")))
                .contentType(MediaType.APPLICATION_JSON).content(json));
    }

    private ResultActions listar() throws Exception {
        return mvc.perform(get("/api/presupuestos?mes=2026-12").with(jwt().jwt(t -> t.subject("1"))));
    }

    @Test
    void calculaLoGastadoYAvisaCuandoEstaCerca() throws Exception {
        crear(PRESUPUESTO)
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.porcentaje").value(90))
                .andExpect(jsonPath("$.estado").value("CERCA"));
        listar().andExpect(jsonPath("$[0].categoria").value("Comida"));
    }

    @Test
    void permiteUnSoloPresupuestoPorCategoriaYMes() throws Exception {
        crear(PRESUPUESTO);

        crear(PRESUPUESTO).andExpect(status().isConflict());
    }

    @Test
    void rechazaUnaCategoriaInexistente() throws Exception {
        crear("""
                {"categoriaId":99,"mes":"2026-12","limite":20000}""").andExpect(status().isBadRequest());
    }

    @Test
    void respondeServicioNoDisponibleSiFallaMovimientos() throws Exception {
        crear(PRESUPUESTO);
        when(movimientos.categorias(any()))
                .thenThrow(new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE));

        listar().andExpect(status().isServiceUnavailable());
    }
}