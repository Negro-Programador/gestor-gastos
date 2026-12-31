package com.example.gastos.presupuestos;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

public interface PresupuestoRepository extends JpaRepository<Presupuesto, Long> {

    List<Presupuesto> findByUsuarioIdAndMesOrderById(Long usuarioId, String mes);

    Optional<Presupuesto> findByIdAndUsuarioId(Long id, Long usuarioId);

    boolean existsByUsuarioIdAndCategoriaIdAndMes(Long usuarioId, Long categoriaId, String mes);
}