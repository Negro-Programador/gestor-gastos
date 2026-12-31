package com.example.gastos.auth;

import java.nio.charset.StandardCharsets;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public final class Dtos {

    private Dtos() {
    }

    public record RegistroRequest(
            @NotBlank @Size(max = 80) String nombre,
            @NotBlank @Email @Size(max = 120) String email,
            @NotBlank @Size(min = 8, max = 72) String password) {

        /** BCrypt solo admite 72 bytes; las tildes y la ñ ocupan dos. */
        @AssertTrue(message = "la contraseña es demasiado larga")
        public boolean isPasswordDentroDelLimite() {
            return password == null || password.getBytes(StandardCharsets.UTF_8).length <= 72;
        }
    }

    public record LoginRequest(@NotBlank String email, @NotBlank String password) {
    }

    public record UsuarioResponse(Long id, String nombre, String email) {

        static UsuarioResponse de(Usuario usuario) {
            return new UsuarioResponse(usuario.getId(), usuario.getNombre(), usuario.getEmail());
        }
    }

    public record TokenResponse(String token, UsuarioResponse usuario) {
    }
}
