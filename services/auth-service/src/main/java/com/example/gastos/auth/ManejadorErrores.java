package com.example.gastos.auth;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

/** Devuelve los errores en formato ProblemDetail (400, 401, 404, 409). */
@RestControllerAdvice
public class ManejadorErrores extends ResponseEntityExceptionHandler {

    /** Dos registros simultáneos con el mismo correo chocan con la restricción única. */
    @ExceptionHandler(DataIntegrityViolationException.class)
    ProblemDetail duplicado() {
        return ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT, "Ya existe una cuenta con ese correo");
    }
}
