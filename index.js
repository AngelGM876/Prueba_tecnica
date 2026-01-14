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

class GestorHorarios {
    constructor() {
        this.docentes = [];
        this.materias = [];
        this.grupos = [];
        this.horarioGenerado = [];
        this.dias = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'];
        this.horas = ['7:00-8:00', '8:00-9:00', '9:00-10:00', '10:00-11:00', '11:00-12:00', '12:00-13:00'];
        this.inicializarDatos();
    }

    inicializarDatos() {
        this.materias = [
            new Materia('M1', 'Matemáticas', 4),
            new Materia('M2', 'Física', 3),
            new Materia('M3', 'Programación', 4),
            new Materia('M4', 'Base de Datos', 3),
            new Materia('M5', 'Inglés', 2),
            new Materia('M6', 'Historia', 2)
        ];

        const disponibilidadCompleta = [];
        this.dias.forEach(dia => {
            this.horas.forEach(hora => {
                disponibilidadCompleta.push({ dia, hora });
            });
        });

        const disponibilidadMananas = [];
        this.dias.forEach(dia => {
            this.horas.slice(0, 3).forEach(hora => {
                disponibilidadMananas.push({ dia, hora });
            });
        });

        const disponibilidadTardes = [];
        this.dias.forEach(dia => {
            this.horas.slice(3).forEach(hora => {
                disponibilidadTardes.push({ dia, hora });
            });
        });

        this.docentes = [
            new Docente('D1', 'Dr. García', ['M1', 'M2'], disponibilidadCompleta),
            new Docente('D2', 'Prof. Martínez', ['M3', 'M4'], disponibilidadCompleta),
            new Docente('D3', 'Lic. López', ['M5'], disponibilidadMananas),
            new Docente('D4', 'Dr. Hernández', ['M1', 'M6'], disponibilidadTardes),
            new Docente('D5', 'Prof. Ramírez', ['M3', 'M2'], disponibilidadCompleta)
        ];

        this.grupos = [
            new Grupo('G1', 'Grupo A', ['M1', 'M3', 'M5']),
            new Grupo('G2', 'Grupo B', ['M2', 'M4', 'M6']),
            new Grupo('G3', 'Grupo C', ['M1', 'M2', 'M3'])
        ];
    }

    verificarConflicto(dia, hora, docenteId, grupoId) {
        const conflictos = [];

        const docenteOcupado = this.horarioGenerado.find(
            asignacion => asignacion.dia === dia &&
                asignacion.hora === hora &&
                asignacion.docente.id === docenteId
        );

        if (docenteOcupado) {
            conflictos.push(`El docente ya tiene clase con ${docenteOcupado.grupo.nombre}`);
        }

        const grupoOcupado = this.horarioGenerado.find(
            asignacion => asignacion.dia === dia &&
                asignacion.hora === hora &&
                asignacion.grupo.id === grupoId
        );

        if (grupoOcupado) {
            conflictos.push(`El grupo ya tiene ${grupoOcupado.materia.nombre} en este horario`);
        }

        return conflictos;
    }

    asignarMateria(grupo, materiaId) {
        const materia = this.materias.find(m => m.id === materiaId);
        if (!materia) return { exito: false, mensaje: 'Materia no encontrada' };

        const docentesDisponibles = this.docentes.filter(d => d.puedeImpartir(materiaId));

        if (docentesDisponibles.length === 0) {
            return {
                exito: false,
                mensaje: `No hay docentes disponibles para ${materia.nombre}`
            };
        }

        let clasesAsignadas = 0;
        const intentosMaximos = 50;
        let intentos = 0;

        while (clasesAsignadas < materia.horasPorSemana && intentos < intentosMaximos) {
            intentos++;

            const dia = this.dias[Math.floor(Math.random() * this.dias.length)];
            const hora = this.horas[Math.floor(Math.random() * this.horas.length)];

            const docenteDisponible = docentesDisponibles.find(docente => {
                if (!docente.estaDisponible(dia, hora)) return false;

                const conflictos = this.verificarConflicto(dia, hora, docente.id, grupo.id);
                return conflictos.length === 0;
            });

            if (docenteDisponible) {
                const asignacion = new AsignacionHorario(
                    dia,
                    hora,
                    materia,
                    docenteDisponible,
                    grupo
                );
                this.horarioGenerado.push(asignacion);
                clasesAsignadas++;
            }
        }

        if (clasesAsignadas < materia.horasPorSemana) {
            return {
                exito: false,
                mensaje: `Solo se pudieron asignar ${clasesAsignadas} de ${materia.horasPorSemana} horas para ${materia.nombre} - ${grupo.nombre}`
            };
        }

        return {
            exito: true,
            mensaje: `${materia.nombre} asignada correctamente a ${grupo.nombre}`
        };
    }

    generarHorario() {
        this.horarioGenerado = [];
        const mensajes = [];
        let exitoso = true;

        this.grupos.forEach(grupo => {
            grupo.materias.forEach(materiaId => {
                const resultado = this.asignarMateria(grupo, materiaId);
                mensajes.push({
                    tipo: resultado.exito ? 'success' : 'error',
                    mensaje: resultado.mensaje
                });
                if (!resultado.exito) {
                    exitoso = false;
                }
            });
        });

        return {
            exito: exitoso,
            mensajes: mensajes,
            totalAsignaciones: this.horarioGenerado.length
        };
    }

    obtenerHorarioTabla() {
        const tabla = {};

        this.dias.forEach(dia => {
            tabla[dia] = {};
            this.horas.forEach(hora => {
                tabla[dia][hora] = [];
            });
        });

        this.horarioGenerado.forEach(asignacion => {
            tabla[asignacion.dia][asignacion.hora].push(asignacion);
        });

        return tabla;
    }

    reiniciar() {
        this.horarioGenerado = [];
    }

    obtenerEstadisticas() {
        return {
            totalDocentes: this.docentes.length,
            totalMaterias: this.materias.length,
            totalGrupos: this.grupos.length,
            clasesAsignadas: this.horarioGenerado.length
        };
    }
}
