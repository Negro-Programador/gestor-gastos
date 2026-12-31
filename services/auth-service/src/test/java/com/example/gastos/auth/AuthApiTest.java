package com.example.gastos.auth;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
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
import org.springframework.test.web.servlet.ResultActions;

@SpringBootTest
@AutoConfigureMockMvc
class AuthApiTest {

    private static final String REGISTRO = """
            {"nombre":"Ana","email":"ana@example.com","password":"ClavePrueba123"}""";

    @Autowired
    private MockMvc mvc;

    @Autowired
    private UsuarioRepository usuarios;

    @BeforeEach
    void limpiar() {
        usuarios.deleteAll();
    }

    private ResultActions enviar(String ruta, String json) throws Exception {
        return mvc.perform(post(ruta).contentType(MediaType.APPLICATION_JSON).content(json));
    }

    @Test
    void registraYPermiteConsultarElPerfilConElToken() throws Exception {
        String respuesta = enviar("/api/auth/registro", REGISTRO)
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        String token = JsonPath.read(respuesta, "$.token");

        mvc.perform(get("/api/auth/me").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("ana@example.com"))
                .andExpect(jsonPath("$.password").doesNotExist());
    }

    @Test
    void iniciaSesionConLaCuentaCreada() throws Exception {
        enviar("/api/auth/registro", REGISTRO);

        enviar("/api/auth/login", """
                {"email":"ana@example.com","password":"ClavePrueba123"}""")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").isNotEmpty());
    }

    @Test
    void respondeConflictoSiElCorreoSeRepite() throws Exception {
        enviar("/api/auth/registro", REGISTRO);

        enviar("/api/auth/registro", REGISTRO).andExpect(status().isConflict());
    }

    @Test
    void respondeSolicitudInvalidaConDatosIncorrectos() throws Exception {
        enviar("/api/auth/registro", """
                {"nombre":"","email":"no-es-correo","password":"123"}""")
                .andExpect(status().isBadRequest());
    }

    @Test
    void exigeTokenParaElPerfil() throws Exception {
        mvc.perform(get("/api/auth/me")).andExpect(status().isUnauthorized());
    }
}
