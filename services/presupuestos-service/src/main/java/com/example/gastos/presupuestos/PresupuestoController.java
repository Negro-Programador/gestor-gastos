package com.example.gastos.presupuestos;

import java.time.YearMonth;
import java.util.List;

import com.example.gastos.presupuestos.Dtos.LimiteRequest;
import com.example.gastos.presupuestos.Dtos.PresupuestoRequest;
import com.example.gastos.presupuestos.Dtos.PresupuestoResponse;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/presupuestos")
public class PresupuestoController {

    private final PresupuestoService servicio;

    public PresupuestoController(PresupuestoService servicio) {
        this.servicio = servicio;
    }

    @GetMapping
    public List<PresupuestoResponse> listar(@AuthenticationPrincipal Jwt jwt, @RequestParam YearMonth mes) {
        return servicio.listar(usuario(jwt), jwt.getTokenValue(), mes);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public PresupuestoResponse crear(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody PresupuestoRequest datos) {
        return servicio.crear(usuario(jwt), jwt.getTokenValue(), datos);
    }

    @PutMapping("/{id}")
    public PresupuestoResponse actualizar(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id,
            @Valid @RequestBody LimiteRequest datos) {
        return servicio.actualizar(usuario(jwt), jwt.getTokenValue(), id, datos.limite());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void eliminar(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id) {
        servicio.eliminar(usuario(jwt), id);
    }

    private static Long usuario(Jwt jwt) {
        return Long.valueOf(jwt.getSubject());
    }
}