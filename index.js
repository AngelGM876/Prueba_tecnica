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
