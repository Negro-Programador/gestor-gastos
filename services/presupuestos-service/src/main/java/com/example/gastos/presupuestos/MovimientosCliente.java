package com.example.gastos.presupuestos;

import java.math.BigDecimal;
import java.time.Duration;
import java.time.YearMonth;
import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.server.ResponseStatusException;

/** Consulta a movimientos-service con el mismo token del usuario. */
@Component
public class MovimientosCliente {

    public record Categoria(Long id, String nombre) {
    }

    public record Movimiento(Long categoriaId, String tipo, BigDecimal monto) {
    }

    private final RestClient http;

    public MovimientosCliente(@Value("${movimientos.url}") String url) {
        SimpleClientHttpRequestFactory fabrica = new SimpleClientHttpRequestFactory();
        fabrica.setConnectTimeout(Duration.ofSeconds(5));
        // Margen para el arranque en frío de Cloud Run.
        fabrica.setReadTimeout(Duration.ofSeconds(20));
        this.http = RestClient.builder().baseUrl(url).requestFactory(fabrica).build();
    }

    public List<Categoria> categorias(String token) {
        return consultar(token, "/api/categorias", new ParameterizedTypeReference<List<Categoria>>() {
        });
    }

    public List<Movimiento> movimientos(String token, YearMonth mes) {
        return consultar(token, "/api/movimientos?desde=" + mes.atDay(1) + "&hasta=" + mes.atEndOfMonth(),
                new ParameterizedTypeReference<List<Movimiento>>() {
                });
    }

    private <T> T consultar(String token, String ruta, ParameterizedTypeReference<T> tipo) {
        try {
            return http.get()
                    .uri(ruta)
                    .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                    .retrieve()
                    .body(tipo);
        } catch (RestClientException e) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                    "El servicio de movimientos no está disponible", e);
        }
    }
}