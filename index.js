// ========================================
// MODELO DE DATOS
// ========================================

/**
 * Clase Docente
 * Representa un profesor con sus materias que puede impartir y disponibilidad horaria
 */
class Docente {
    constructor(id, nombre, materiasQueImparte, disponibilidad) {
        this.id = id;
        this.nombre = nombre;
        this.materiasQueImparte = materiasQueImparte; // Array de IDs de materias
        this.disponibilidad = disponibilidad; // Array de {dia, hora}
    }

    puedeImpartir(materiaId) {
        return this.materiasQueImparte.includes(materiaId);
    }

    estaDisponible(dia, hora) {
        return this.disponibilidad.some(d => d.dia === dia && d.hora === hora);
    }
}

/**
 * Clase Materia
 * Representa una asignatura del plan de estudios
 */
class Materia {
    constructor(id, nombre, horasPorSemana) {
        this.id = id;
        this.nombre = nombre;
        this.horasPorSemana = horasPorSemana;
    }
}

/**
 * Clase Grupo
 * Representa un grupo de estudiantes
 */
class Grupo {
    constructor(id, nombre, materias) {
        this.id = id;
        this.nombre = nombre;
        this.materias = materias;
    }
}

/**
 * Clase AsignacionHorario
 * Representa una clase asignada en un horario específico
 */
class AsignacionHorario {
    constructor(dia, hora, materia, docente, grupo) {
        this.dia = dia;
        this.hora = hora;
        this.materia = materia;
        this.docente = docente;
        this.grupo = grupo;
        this.conflicto = false;
        this.mensajeConflicto = '';
    }
}