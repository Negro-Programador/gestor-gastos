package com.example.gastos.auth;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.Duration;
import java.util.Optional;

import com.example.gastos.auth.Dtos.LoginRequest;
import com.example.gastos.auth.Dtos.RegistroRequest;

import org.junit.jupiter.api.Test;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.web.server.ResponseStatusException;

class AuthServiceTest {

    private final UsuarioRepository usuarios = mock(UsuarioRepository.class);
    private final PasswordEncoder passwordEncoder = mock(PasswordEncoder.class);
    private final AuthService servicio = new AuthService(usuarios, passwordEncoder, mock(JwtEncoder.class),
            Duration.ofHours(2));

    @Test
    void rechazaUnCorreoYaRegistrado() {
        when(usuarios.existsByEmail("ana@example.com")).thenReturn(true);

        ResponseStatusException error = assertThrows(ResponseStatusException.class,
                () -> servicio.registrar(new RegistroRequest("Ana", " Ana@Example.com ", "ClavePrueba123")));

        assertEquals(HttpStatus.CONFLICT, error.getStatusCode());
        verify(usuarios, never()).save(any());
    }

    @Test
    void rechazaUnaContrasenaIncorrecta() {
        when(usuarios.findByEmail("ana@example.com"))
                .thenReturn(Optional.of(new Usuario("Ana", "ana@example.com", "hash")));
        when(passwordEncoder.matches("otra", "hash")).thenReturn(false);

        ResponseStatusException error = assertThrows(ResponseStatusException.class,
                () -> servicio.iniciarSesion(new LoginRequest("ana@example.com", "otra")));

        assertEquals(HttpStatus.UNAUTHORIZED, error.getStatusCode());
    }
}
