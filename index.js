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

class Materia {
    constructor(id, nombre, horasPorSemana) {
        this.id = id;
        this.nombre = nombre;
        this.horasPorSemana = horasPorSemana;
    }
}

class Grupo {
    constructor(id, nombre, materias) {
        this.id = id;
        this.nombre = nombre;
        this.materias = materias; // Array de IDs de materias que debe cursar
    }
}

class AsignacionHorario {
    constructor(dia, hora, materia, docente, grupo, id, salon) {
        this.id = id || `A-${Date.now()}-${Math.random().toString(36).slice(2,6)}`;
        this.dia = dia;
        this.hora = hora;
        this.materia = materia;
        this.docente = docente;
        this.grupo = grupo;
        this.salon = salon || '';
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
        this.salones = ['A101','B202','C303','D404'];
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
            new Grupo('1A', '1A', ['M1']),
            new Grupo('1B', '1B', ['M2']),
            new Grupo('2A', '2A', ['M3']),
            new Grupo('2B', '2B', ['M4']),
            new Grupo('3A', '3A', ['M5']),
            new Grupo('3B', '3B', ['M6'])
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
                const salon = this.salones[Math.floor(Math.random() * this.salones.length)];
                const asignacion = new AsignacionHorario(
                    dia,
                    hora,
                    materia,
                    docenteDisponible,
                    grupo,
                    null,
                    salon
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

    addDocente(nombre, materiasIds, disponibilidad) {
        const id = `D${this.docentes.length + 1}-${Math.random().toString(36).slice(2,4)}`;
        const materias = materiasIds || [];
        const dispo = disponibilidad || (() => {
            const full = [];
            this.dias.forEach(d => this.horas.forEach(h => full.push({ dia: d, hora: h })));
            return full;
        })();
        const docente = new Docente(id, nombre, materias, dispo);
        this.docentes.push(docente);
        return docente;
    }

    addMateria(id, nombre, horasPorSemana) {
        if (this.materias.find(m => m.id === id)) return null;
        const materia = new Materia(id, nombre, horasPorSemana);
        this.materias.push(materia);
        return materia;
    }

    addGrupo(id, nombre, materias) {
        if (this.grupos.find(g => g.id === id)) return null;
        const grupo = new Grupo(id, nombre, materias);
        this.grupos.push(grupo);
        return grupo;
    }

    removeDocente(docenteId) {
        this.docentes = this.docentes.filter(d => d.id !== docenteId);
        this.horarioGenerado = this.horarioGenerado.filter(a => a.docente.id !== docenteId);
    }

    removeMateria(materiaId) {
        this.materias = this.materias.filter(m => m.id !== materiaId);
        this.grupos.forEach(g => {
            g.materias = g.materias.filter(mid => mid !== materiaId);
        });
        this.horarioGenerado = this.horarioGenerado.filter(a => a.materia.id !== materiaId);
    }

    removeGrupo(grupoId) {
        this.grupos = this.grupos.filter(g => g.id !== grupoId);
        this.horarioGenerado = this.horarioGenerado.filter(a => a.grupo.id !== grupoId);
    }

    getAsignacionById(id) {
        return this.horarioGenerado.find(a => a.id === id);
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

class InterfazHorarios {
    constructor() {
        this.gestor = new GestorHorarios();
        this.inicializarEventos();
        this.setupAddForms();
        this.actualizarEstadisticas();
    }

    inicializarEventos() {
        const btnGenerar = document.getElementById('generateScheduleBtn');
        const btnReset = document.getElementById('resetBtn');

        btnGenerar.addEventListener('click', () => this.generarHorario());
        btnReset.addEventListener('click', () => this.reiniciar());
    }

    setupAddForms() {
        const addTeacherBtn = document.getElementById('addTeacherBtn');
        const addSubjectBtn = document.getElementById('addSubjectBtn');
        const addGroupBtn = document.getElementById('addGroupBtn');

        if (addTeacherBtn) {
            addTeacherBtn.addEventListener('click', () => {
                const name = document.getElementById('newTeacherName').value.trim();
                const subs = document.getElementById('newTeacherSubjects').value.trim();
                if (!name) return alert('Ingrese nombre del docente');
                const materias = subs ? subs.split(',').map(s => s.trim()) : [];
                this.gestor.addDocente(name, materias);
                this.actualizarEstadisticas();
                this.renderizarHorariosDocentes();
            });
        }

        if (addSubjectBtn) {
            addSubjectBtn.addEventListener('click', () => {
                const id = document.getElementById('newSubjectId').value.trim();
                const nombre = document.getElementById('newSubjectName').value.trim();
                const horas = parseInt(document.getElementById('newSubjectHours').value, 10) || 2;
                if (!id || !nombre) return alert('Ingrese ID y nombre de la materia');
                this.gestor.addMateria(id, nombre, horas);
                this.actualizarEstadisticas();
                this.renderizarHorariosDocentes();
            });
        }

        if (addGroupBtn) {
            addGroupBtn.addEventListener('click', () => {
                const id = document.getElementById('newGroupId').value.trim();
                const subs = document.getElementById('newGroupSubjects').value.trim();
                if (!id) return alert('Ingrese ID del grupo');
                const materias = subs ? subs.split(',').map(s => s.trim()) : [];
                this.gestor.addGrupo(id, id, materias);
                this.actualizarEstadisticas();
                this.renderizarHorariosDocentes();
                this.renderAdminLists();
            });
        }
        this.renderAdminLists();
    }

    mostrarMensajes(mensajes) {
        const container = document.getElementById('messageContainer');
        container.innerHTML = '';

        const exitosos = mensajes.filter(m => m.tipo === 'success').length;
        const errores = mensajes.filter(m => m.tipo === 'error');

        if (exitosos > 0) {
            const msg = document.createElement('div');
            msg.className = 'message message-success';
            msg.innerHTML = `<span>✅</span><span>${exitosos} materias asignadas correctamente</span>`;
            container.appendChild(msg);
        }

        errores.forEach(error => {
            const msg = document.createElement('div');
            msg.className = 'message message-error';
            msg.innerHTML = `<span>⚠️</span><span>${error.mensaje}</span>`;
            container.appendChild(msg);
        });
    }

    actualizarEstadisticas() {
        const stats = this.gestor.obtenerEstadisticas();

        document.getElementById('teacherCount').textContent = stats.totalDocentes;
        document.getElementById('subjectCount').textContent = stats.totalMaterias;
        document.getElementById('groupCount').textContent = stats.totalGrupos;
        document.getElementById('assignedCount').textContent = stats.clasesAsignadas;
    }

    renderAdminLists() {
        const tc = document.getElementById('teachersContainer');
        const sc = document.getElementById('subjectsContainer');
        const gc = document.getElementById('groupsContainer');
        if (tc) tc.innerHTML = '';
        if (sc) sc.innerHTML = '';
        if (gc) gc.innerHTML = '';

        this.gestor.docentes.forEach(d => {
            const row = document.createElement('div');
            row.style.display = 'flex';
            row.style.justifyContent = 'space-between';
            row.style.alignItems = 'center';
            row.style.gap = '0.5rem';
            row.innerHTML = `<span>${d.nombre} (${d.id})</span>`;
            const btn = document.createElement('button');
            btn.className = 'btn-secondary';
            btn.textContent = 'Eliminar';
            btn.addEventListener('click', () => {
                if (!confirm(`Eliminar docente ${d.nombre}?`)) return;
                this.gestor.removeDocente(d.id);
                this.renderizarHorario();
                this.renderizarHorariosDocentes();
                this.actualizarEstadisticas();
                this.renderAdminLists();
            });
            row.appendChild(btn);
            tc.appendChild(row);
        });

        this.gestor.materias.forEach(m => {
            const row = document.createElement('div');
            row.style.display = 'flex';
            row.style.justifyContent = 'space-between';
            row.style.alignItems = 'center';
            row.style.gap = '0.5rem';
            row.innerHTML = `<span>${m.id} — ${m.nombre}</span>`;
            const btn = document.createElement('button');
            btn.className = 'btn-secondary';
            btn.textContent = 'Eliminar';
            btn.addEventListener('click', () => {
                if (!confirm(`Eliminar materia ${m.nombre}?`)) return;
                this.gestor.removeMateria(m.id);
                this.renderizarHorario();
                this.renderizarHorariosDocentes();
                this.actualizarEstadisticas();
                this.renderAdminLists();
            });
            row.appendChild(btn);
            sc.appendChild(row);
        });

        this.gestor.grupos.forEach(g => {
            const row = document.createElement('div');
            row.style.display = 'flex';
            row.style.justifyContent = 'space-between';
            row.style.alignItems = 'center';
            row.style.gap = '0.5rem';
            row.innerHTML = `<span>${g.id}</span>`;
            const btn = document.createElement('button');
            btn.className = 'btn-secondary';
            btn.textContent = 'Eliminar';
            btn.addEventListener('click', () => {
                if (!confirm(`Eliminar grupo ${g.id}?`)) return;
                this.gestor.removeGrupo(g.id);
                this.renderizarHorario();
                this.renderizarHorariosDocentes();
                this.actualizarEstadisticas();
                this.renderAdminLists();
            });
            row.appendChild(btn);
            gc.appendChild(row);
        });
    }

    renderizarHorario() {
        const container = document.getElementById('scheduleContainer');
        const tabla = this.gestor.obtenerHorarioTabla();

        let html = '<table class="schedule-table">';

        html += '<thead><tr><th>Hora \\ Día</th>';
        this.gestor.dias.forEach(dia => {
            html += `<th>${dia}</th>`;
        });
        html += '</tr></thead><tbody>';

        this.gestor.horas.forEach(hora => {
            html += `<tr><th>${hora}</th>`;

            this.gestor.dias.forEach(dia => {
                const asignaciones = tabla[dia][hora];

                if (asignaciones.length === 0) {
                    html += `<td data-dia="${dia}" data-hora="${hora}"><div class="cell-content"><span class="empty-cell">-</span></div></td>`;
                } else {
                    const cellClass = asignaciones.length > 1 ? 'conflict-cell' : '';
                    html += `<td class="${cellClass}" data-dia="${dia}" data-hora="${hora}">`;

                    asignaciones.forEach((asig, index) => {
                        if (index > 0) html += '<hr style="margin: 0.5rem 0; border-color: var(--border-color);">';

                        html += '<div class="cell-content">';
                        html += `<div class="assignment" draggable="true" data-id="${asig.id}">`;
                        html += `<span class="subject-name">${asig.materia.nombre}</span>`;
                        html += `<span class="teacher-name">${asig.docente.nombre}</span>`;
                        html += `<span class="group-name">${asig.grupo.nombre}</span>`;
                        html += `<span class="room-name">${asig.salon || ''}</span>`;
                        html += `</div>`;
                        html += '</div>';
                    });

                    html += '</td>';
                }
            });

            html += '</tr>';
        });

        html += '</tbody></table>';
        container.innerHTML = html;

        this.attachDragHandlers();
    }

    attachDragHandlers() {
        const container = document.getElementById('scheduleContainer');
        if (!container) return;

        container.querySelectorAll('.assignment').forEach(el => {
            el.addEventListener('dragstart', (e) => {
                e.dataTransfer.setData('text/plain', el.getAttribute('data-id'));
            });
        });

        container.querySelectorAll('td[data-dia][data-hora]').forEach(td => {
            td.addEventListener('dragover', (e) => e.preventDefault());
            td.addEventListener('drop', (e) => {
                e.preventDefault();
                const id = e.dataTransfer.getData('text/plain');
                const asignacion = this.gestor.getAsignacionById(id);
                if (!asignacion) return;
                const newDia = td.getAttribute('data-dia');
                const newHora = td.getAttribute('data-hora');

                if (asignacion.dia === newDia && asignacion.hora === newHora) return;

                const conflictos = this.gestor.verificarConflicto(newDia, newHora, asignacion.docente.id, asignacion.grupo.id);
                if (conflictos.length > 0) {
                    asignacion.conflicto = true;
                    asignacion.mensajeConflicto = conflictos.join('; ');
                    asignacion.dia = newDia;
                    asignacion.hora = newHora;
                    this.renderizarHorario();
                    this.renderizarHorariosDocentes();
                    this.actualizarEstadisticas();
                    return alert('Conflicto detectado: ' + conflictos.join('; '));
                }

                asignacion.conflicto = false;
                asignacion.mensajeConflicto = '';
                asignacion.dia = newDia;
                asignacion.hora = newHora;
                this.renderizarHorario();
                this.renderizarHorariosDocentes();
                this.actualizarEstadisticas();
            });
        });
    }

    attachMiniDragHandlers() {
        document.querySelectorAll('.mini-schedule td[data-dia][data-hora]').forEach(td => {
            td.addEventListener('dragover', (e) => e.preventDefault());
            td.addEventListener('dragenter', (e) => { td.classList.add('drag-over'); });
            td.addEventListener('dragleave', (e) => { td.classList.remove('drag-over'); });
            td.addEventListener('drop', (e) => {
                e.preventDefault();
                td.classList.remove('drag-over');
                const id = e.dataTransfer.getData('text/plain');
                const asignacion = this.gestor.getAsignacionById(id);
                if (!asignacion) return;
                const newDia = td.getAttribute('data-dia');
                const newHora = td.getAttribute('data-hora');

                if (asignacion.dia === newDia && asignacion.hora === newHora) return;

                const conflictos = this.gestor.verificarConflicto(newDia, newHora, asignacion.docente.id, asignacion.grupo.id);
                if (conflictos.length > 0) {
                    asignacion.conflicto = true;
                    asignacion.mensajeConflicto = conflictos.join('; ');
                    asignacion.dia = newDia;
                    asignacion.hora = newHora;
                    this.renderizarHorario();
                    this.renderizarHorariosDocentes();
                    this.actualizarEstadisticas();
                    return alert('Conflicto detectado: ' + conflictos.join('; '));
                }

                asignacion.conflicto = false;
                asignacion.mensajeConflicto = '';
                asignacion.dia = newDia;
                asignacion.hora = newHora;
                this.renderizarHorario();
                this.renderizarHorariosDocentes();
                this.actualizarEstadisticas();
            });
        });
    }

    generarHorario() {
        const btn = document.getElementById('generateScheduleBtn');
        btn.disabled = true;
        btn.innerHTML = '<span class="loading"></span><span>Generando...</span>';

        setTimeout(() => {
            const resultado = this.gestor.generarHorario();

            this.mostrarMensajes(resultado.mensajes);
            this.renderizarHorario();
            this.renderizarHorariosDocentes();
            this.actualizarEstadisticas();

            btn.disabled = false;
            btn.innerHTML = '<span class="btn-icon">📅</span><span>Generar Horario</span>';
        }, 500);
    }

    reiniciar() {
        this.gestor.reiniciar();

        const container = document.getElementById('scheduleContainer');
        container.innerHTML = '<p class="empty-state">Presiona "Generar Horario" para crear la asignación</p>';

        const messageContainer = document.getElementById('messageContainer');
        messageContainer.innerHTML = '';

        const teacherSchedules = document.getElementById('teacherSchedulesContainer');
        if (teacherSchedules) teacherSchedules.innerHTML = '';
        const teacherGroupSchedules = document.getElementById('teacherGroupSchedulesContainer');
        if (teacherGroupSchedules) teacherGroupSchedules.innerHTML = '';

        this.actualizarEstadisticas();

        const msg = document.createElement('div');
        msg.className = 'message message-success';
        msg.innerHTML = '<span>🔄</span><span>Sistema reiniciado correctamente</span>';
        messageContainer.appendChild(msg);

        setTimeout(() => {
            messageContainer.innerHTML = '';
        }, 3000);
    }

    renderizarHorariosDocentes() {
        const container = document.getElementById('teacherSchedulesContainer');
        if (!container) return;
        container.innerHTML = '';

        this.gestor.docentes.forEach(doc => {
            const div = document.createElement('div');
            div.className = 'mini-schedule';
            let html = `<strong>${doc.nombre} (${doc.id})</strong>`;
            html += '<table class="mini-schedule-table">';
            html += '<thead><tr><th></th>';
            this.gestor.dias.forEach(d => { html += `<th>${d.slice(0,3)}</th>`; });
            html += '</tr></thead><tbody>';

            this.gestor.horas.forEach(h => {
                html += `<tr><th>${h.split('-')[0]}</th>`;
                    this.gestor.dias.forEach(d => {
                        const asign = this.gestor.horarioGenerado.find(a => a.docente.id === doc.id && a.dia === d && a.hora === h);
                        if (asign) {
                            const tdClass = asign.conflicto ? 'conflict-cell' : '';
                            html += `<td class="${tdClass}" data-dia="${d}" data-hora="${h}" data-owner-type="teacher" data-owner-id="${doc.id}">`;
                            const conflictCls = asign.conflicto ? 'assignment conflict' : 'assignment';
                            html += `<div class="${conflictCls}" draggable="true" data-id="${asign.id}">`;
                            html += `<span class="subject-name">${asign.materia.nombre}</span>`;
                            html += `<span class="group-name">${asign.grupo.nombre}</span>`;
                            html += `<span class="room-name">${asign.salon || ''}</span>`;
                            html += `</div></td>`;
                        } else {
                            html += `<td data-dia="${d}" data-hora="${h}" data-owner-type="teacher" data-owner-id="${doc.id}"><span class="empty-cell">-</span></td>`;
                        }
                    });
                html += '</tr>';
            });

            html += '</tbody></table>';
            div.innerHTML = html;
            container.appendChild(div);
        });

        this.attachMiniDragHandlers();

        this.renderizarHorariosDocentesPorGrupo();
    }

    renderizarHorariosDocentesPorGrupo() {
        const container = document.getElementById('teacherGroupSchedulesContainer');
        if (!container) return;
        container.innerHTML = '';

        this.gestor.docentes.forEach(doc => {
            this.gestor.grupos.forEach(gr => {
                const asigns = this.gestor.horarioGenerado.filter(a => a.docente.id === doc.id && a.grupo.id === gr.id);
                if (asigns.length === 0) return;

                const div = document.createElement('div');
                div.className = 'mini-schedule';
                let html = `<strong>${doc.nombre} — ${gr.nombre}</strong>`;
                html += '<table class="mini-schedule-table">';
                html += '<thead><tr><th></th>';
                this.gestor.dias.forEach(d => { html += `<th>${d.slice(0,3)}</th>`; });
                html += '</tr></thead><tbody>';

                this.gestor.horas.forEach(h => {
                    html += `<tr><th>${h.split('-')[0]}</th>`;
                    this.gestor.dias.forEach(d => {
                        const asign = this.gestor.horarioGenerado.find(a => a.docente.id === doc.id && a.grupo.id === gr.id && a.dia === d && a.hora === h);
                        if (asign) {
                            const tdClass = asign.conflicto ? 'conflict-cell' : '';
                            html += `<td class="${tdClass}" data-dia="${d}" data-hora="${h}" data-owner-type="teacher-group" data-owner-id="${doc.id}::${gr.id}">`;
                            const conflictCls = asign.conflicto ? 'assignment conflict' : 'assignment';
                            html += `<div class="${conflictCls}" draggable="true" data-id="${asign.id}">`;
                            html += `<span class="subject-name">${asign.materia.nombre}</span>`;
                            html += `<span class="room-name">${asign.salon || ''}</span>`;
                            html += `</div></td>`;
                        } else {
                            html += `<td data-dia="${d}" data-hora="${h}" data-owner-type="teacher-group" data-owner-id="${doc.id}::${gr.id}"><span class="empty-cell">-</span></td>`;
                        }
                    });
                    html += '</tr>';
                });

                html += '</tbody></table>';
                div.innerHTML = html;
                container.appendChild(div);
            });
        });

        this.attachMiniDragHandlers();
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new InterfazHorarios();
});