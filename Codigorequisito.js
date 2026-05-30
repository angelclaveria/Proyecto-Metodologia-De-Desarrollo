const BaseDeDatos = {
    docentes: new Set(["D-101", "D-102"]),
    alumnos: new Set(["A-501", "A-502", "A-503", "A-504"]),
    vehiculos: new Set(["V-99", "V-88"]),
    clasesAgendadas: []
};

const ServicioNotificacion = {
    enviarAlDocente(idDocente, mensaje) {
        console.log(`[NOTIFICACIÓN] Enviada a Docente (${idDocente}): "${mensaje}"`);
    }
};

class ControlAgendaClases {
    static registrarClase(datosFormulario) {
        const { 
            descripcion, 
            tipoClase, 
            horarioInicio, 
            horarioTermino, 
            idDocente, 
            estudiantes, 
            idVehiculo 
        } = datosFormulario;

        try {
            if (!BaseDeDatos.docentes.has(idDocente)) {
                throw new Error(`El docente con ID ${idDocente} no está inscrito en el sistema.`);
            }

            const listaEstudiantes = Array.isArray(estudiantes) ? estudiantes : [estudiantes];

            for (const idAlumno of listaEstudiantes) {
                if (!BaseDeDatos.alumnos.has(idAlumno)) {
                    throw new Error(`El alumno con ID ${idAlumno} no está inscrito en el sistema.`);
                }
            }

            let detallesEspecificos = {};

            if (tipoClase.toLowerCase() === 'practica') {
                if (!idVehiculo) {
                    throw new Error("Las clases prácticas requieren obligatoriamente el identificador del vehículo.");
                }
                if (!BaseDeDatos.vehiculos.has(idVehiculo)) {
                    throw new Error(`El vehículo ${idVehiculo} no está registrado en la flota.`);
                }
                detallesEspecificos = { idVehiculo, modalidad: 'Práctica' };

            } else if (tipoClase.toLowerCase() === 'teorica') {
                detallesEspecificos = { 
                    totalEstudiantes: listaEstudiantes.length, 
                    modalidad: 'Teórica' 
                };
            } else {
                throw new Error("Tipo de clase no válido. Debe ser 'practica' o 'teorica'.");
            }

            const nuevaClase = {
                idClase: `CLASE-${Date.now()}`,
                descripcion,
                horarioInicio,
                horarioTermino,
                idDocente,
                estudiantes: listaEstudiantes,
                ...detallesEspecificos,
                fechaRegistro: new Date().toISOString()
            };

            BaseDeDatos.clasesAgendadas.push(nuevaClase);

            const mensajeNotificacion = `Se ha agendado una nueva sesión ("${descripcion}") el ${horarioInicio}. Por favor, revise su agenda por si requiere realizar alguna modificación.`;
            ServicioNotificacion.enviarAlDocente(idDocente, mensajeNotificacion);

            return { exito: true, clase: nuevaClase };

        } catch (error) {
            return { exito: false, error: error.message };
        }
    }
}


console.log("--- INICIANDO SISTEMA DE AGENDAMIENTO ---");

const pruebaPractica = ControlAgendaClases.registrarClase({
    descripcion: "Clase de estacionamiento en reversa",
    tipoClase: "practica",
    horarioInicio: "2026-06-01 09:00",
    horarioTermino: "2026-06-01 10:30",
    idDocente: "D-101",
    estudiantes: "A-501", 
    idVehiculo: "V-99"    
});
console.log("Resultado Práctica:", pruebaPractica);

console.log("\n-----------------------------------------");

const pruebaTeorica = ControlAgendaClases.registrarClase({
    descripcion: "Leyes de tránsito y señalética",
    tipoClase: "teorica",
    horarioInicio: "2026-06-02 11:00",
    horarioTermino: "2026-06-02 13:00",
    idDocente: "D-102",
    estudiantes: ["A-501", "A-502", "A-503"] 
});
console.log("Resultado Teórica:", pruebaTeorica);

console.log("\n--- ESTADO FINAL DE LA BASE DE DATOS ---");
console.log(BaseDeDatos.clasesAgendadas);