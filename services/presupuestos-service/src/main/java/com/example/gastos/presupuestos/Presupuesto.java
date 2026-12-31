package com.example.gastos.presupuestos;

import java.math.BigDecimal;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;

@Entity
@Table(name = "presupuestos",
        uniqueConstraints = @UniqueConstraint(columnNames = { "usuario_id", "categoria_id", "mes" }))
public class Presupuesto {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "usuario_id", nullable = false)
    private Long usuarioId;

    /** La categoría vive en movimientos-service: aquí solo se guarda su identificador. */
    @Column(name = "categoria_id", nullable = false)
    private Long categoriaId;

    /** Formato AAAA-MM. */
    @Column(nullable = false, length = 7)
    private String mes;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal limite;

    protected Presupuesto() {
    }

    public Presupuesto(Long usuarioId, Long categoriaId, String mes, BigDecimal limite) {
        this.usuarioId = usuarioId;
        this.categoriaId = categoriaId;
        this.mes = mes;
        this.limite = limite;
    }

    public void cambiarLimite(BigDecimal limite) {
        this.limite = limite;
    }

    public Long getId() {
        return id;
    }

    public Long getCategoriaId() {
        return categoriaId;
    }

    public String getMes() {
        return mes;
    }

    public BigDecimal getLimite() {
        return limite;
    }
}