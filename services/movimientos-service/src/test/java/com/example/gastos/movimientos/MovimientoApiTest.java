package com.example.gastos.movimientos;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.test.web.servlet.request.RequestPostProcessor;

@SpringBootTest
@AutoConfigureMockMvc
class MovimientoApiTest {

    @Autowired
    private MockMvc mvc;

    @Autowired
    private MovimientoRepository movimientos;

    @Autowired
    private CategoriaRepository categorias;

    private int categoriaId;

    private static RequestPostProcessor usuario(String id) {
        return jwt().jwt(t -> t.subject(id));
    }

    private static MockHttpServletRequestBuilder conJson(MockHttpServletRequestBuilder peticion, String json) {
        return peticion.with(usuario("1")).contentType(MediaType.APPLICATION_JSON).content(json);
    }

    private String movimiento(String monto) {
        return """
                {"categoriaId":%d,"tipo":"GASTO","monto":%s,"fecha":"2026-12-10","descripcion":"Almuerzo"}"""
                .formatted(categoriaId, monto);
    }

    private int crear(String ruta, String json) throws Exception {
        String respuesta = mvc.perform(conJson(post(ruta), json))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        return JsonPath.read(respuesta, "$.id");
    }

    @BeforeEach
    void preparar() throws Exception {
        movimientos.deleteAll();
        categorias.deleteAll();
        categoriaId = crear("/api/categorias", "{\"nombre\":\"Comida\"}");
    }

    @Test
    void creaActualizaYEliminaUnMovimiento() throws Exception {
        int id = crear("/api/movimientos", movimiento("15000"));

        mvc.perform(conJson(put("/api/movimientos/" + id), movimiento("18000")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.monto").value(18000));
        mvc.perform(delete("/api/movimientos/" + id).with(usuario("1"))).andExpect(status().isNoContent());
        mvc.perform(get("/api/movimientos/" + id).with(usuario("1"))).andExpect(status().isNotFound());
    }

    @Test
    void rechazaUnMontoNegativo() throws Exception {
        mvc.perform(conJson(post("/api/movimientos"), movimiento("-5"))).andExpect(status().isBadRequest());
    }

    @Test
    void ocultaLosDatosDeOtroUsuario() throws Exception {
        int id = crear("/api/movimientos", movimiento("15000"));

        mvc.perform(get("/api/movimientos/" + id).with(usuario("2"))).andExpect(status().isNotFound());
        mvc.perform(get("/api/movimientos").with(usuario("2"))).andExpect(jsonPath("$").isEmpty());
    }

    @Test
    void respondeConflictoAlBorrarUnaCategoriaEnUso() throws Exception {
        crear("/api/movimientos", movimiento("15000"));

        mvc.perform(delete("/api/categorias/" + categoriaId).with(usuario("1"))).andExpect(status().isConflict());
    }

    @Test
    void exigeToken() throws Exception {
        mvc.perform(get("/api/movimientos")).andExpect(status().isUnauthorized());
    }
}