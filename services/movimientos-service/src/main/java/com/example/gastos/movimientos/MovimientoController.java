package com.example.gastos.movimientos;

import java.time.LocalDate;
import java.util.List;

import com.example.gastos.movimientos.Dtos.MovimientoRequest;
import com.example.gastos.movimientos.Dtos.MovimientoResponse;
import com.example.gastos.movimientos.Dtos.Resumen;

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
@RequestMapping("/api/movimientos")
public class MovimientoController {

    private final MovimientoService servicio;

    public MovimientoController(MovimientoService servicio) {
        this.servicio = servicio;
    }

    @GetMapping
    public List<MovimientoResponse> listar(@AuthenticationPrincipal Jwt jwt,
            @RequestParam(required = false) LocalDate desde,
            @RequestParam(required = false) LocalDate hasta,
            @RequestParam(required = false) Long categoriaId) {
        return servicio.listar(usuario(jwt), desde, hasta, categoriaId);
    }

    @GetMapping("/resumen")
    public Resumen resumen(@AuthenticationPrincipal Jwt jwt,
            @RequestParam(required = false) LocalDate desde,
            @RequestParam(required = false) LocalDate hasta) {
        return servicio.resumen(usuario(jwt), desde, hasta);
    }

    @GetMapping("/{id}")
    public MovimientoResponse obtener(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id) {
        return servicio.obtener(usuario(jwt), id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public MovimientoResponse crear(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody MovimientoRequest datos) {
        return servicio.crear(usuario(jwt), datos);
    }

    @PutMapping("/{id}")
    public MovimientoResponse actualizar(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id,
            @Valid @RequestBody MovimientoRequest datos) {
        return servicio.actualizar(usuario(jwt), id, datos);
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