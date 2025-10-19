// ===== VARIABLES GLOBALES =====
let displayResultado = document.getElementById('displayResultado');
let displayOperacion = document.getElementById('displayOperacion');

let operacionActual = '';
let operacionCompleta = '';
let operadorPendiente = '';
let valorAnterior = 0;
let nuevoNumero = true;
let resultadoMostrado = false;

// ===== FUNCIONES PRINCIPALES =====

/**
 * Agrega un número o punto decimal a la operación
 * @param {string} num - Número o punto decimal a agregar
 */
function agregarNumero(num) {
    // Remover estado de error
    displayResultado.classList.remove('error');

    // Si se mostró un resultado, iniciar nueva operación
    if (resultadoMostrado) {
        operacionActual = '';
        operacionCompleta = '';
        resultadoMostrado = false;
    }

    // Validación: solo un punto decimal por número
    if (num === '.') {
        if (operacionActual === '' || nuevoNumero) {
            operacionActual = '0.';
            nuevoNumero = false;
        } else if (operacionActual.includes('.')) {
            return; // Ya existe un punto decimal
        } else {
            operacionActual += '.';
        }
    } else {
        // Agregar número
        if (nuevoNumero || operacionActual === '0') {
            operacionActual = num;
            nuevoNumero = false;
        } else {
            operacionActual += num;
        }
    }

    actualizarDisplay(operacionActual);
}

/**
 * Agrega un operador a la operación
 * @param {string} operador - Operador (+, -, *, /)
 */
function agregarOperador(operador) {
    displayResultado.classList.remove('error');

    // Si ya hay un operador pendiente, calcular primero
    if (operadorPendiente && !nuevoNumero && !resultadoMostrado) {
        calcular();
    }

    // Guardar valor anterior y operador
    valorAnterior = parseFloat(operacionActual) || 0;
    operadorPendiente = operador;

    // Actualizar operación completa
    const simboloOperador = operador === '*' ? '×' : operador;
    operacionCompleta = `${valorAnterior} ${simboloOperador}`;
    
    displayOperacion.textContent = operacionCompleta;
    nuevoNumero = true;
    resultadoMostrado = false;
}

/**
 * Realiza el cálculo de la operación
 */
function calcular() {
    if (!operadorPendiente || nuevoNumero) return;

    const numero2 = parseFloat(operacionActual);
    let resultado = 0;

    // Validación: división por cero
    if (operadorPendiente === '/' && numero2 === 0) {
        mostrarError('Error: No se puede dividir por 0');
        return;
    }

    // Realizar la operación según el operador
    switch(operadorPendiente) {
        case '+':
            resultado = valorAnterior + numero2;
            break;
        case '-':
            resultado = valorAnterior - numero2;
            break;
        case '*':
            resultado = valorAnterior * numero2;
            break;
        case '/':
            resultado = valorAnterior / numero2;
            break;
        default:
            return;
    }

    // Redondear para evitar problemas de punto flotante
    resultado = Math.round(resultado * 1000000000) / 1000000000;

    // Mostrar operación completa
    const simboloOperador = operadorPendiente === '*' ? '×' : operadorPendiente;
    operacionCompleta = `${valorAnterior} ${simboloOperador} ${numero2} =`;
    displayOperacion.textContent = operacionCompleta;

    // Actualizar valores
    operacionActual = resultado.toString();
    actualizarDisplay(operacionActual);
    
    operadorPendiente = '';
    nuevoNumero = true;
    resultadoMostrado = true;
}

/**
 * Limpia toda la calculadora
 */
function limpiar() {
    operacionActual = '';
    operacionCompleta = '';
    operadorPendiente = '';
    valorAnterior = 0;
    nuevoNumero = true;
    resultadoMostrado = false;
    
    displayResultado.classList.remove('error');
    displayOperacion.textContent = '';
    actualizarDisplay('0');
}

/**
 * Borra el último carácter ingresado
 */
function borrarUltimo() {
    if (resultadoMostrado) {
        limpiar();
        return;
    }

    if (operacionActual.length > 0) {
        operacionActual = operacionActual.slice(0, -1);
        
        if (operacionActual === '' || operacionActual === '-') {
            operacionActual = '0';
            nuevoNumero = true;
        }
        
        actualizarDisplay(operacionActual);
    }
}

/**
 * Actualiza el display principal
 * @param {string} valor - Valor a mostrar
 */
function actualizarDisplay(valor) {
    displayResultado.textContent = valor || '0';
}

/**
 * Muestra un mensaje de error
 * @param {string} mensaje - Mensaje de error
 */
function mostrarError(mensaje) {
    displayResultado.textContent = mensaje;
    displayResultado.classList.add('error');
    
    // Limpiar después de 2 segundos
    setTimeout(() => {
        limpiar();
    }, 2000);
}

// ===== SOPORTE PARA TECLADO =====

/**
 * Maneja los eventos del teclado
 */
document.addEventListener('keydown', function(evento) {
    const tecla = evento.key;

    // Prevenir comportamiento por defecto para ciertas teclas
    if (['Enter', '/', '*', '-', '+'].includes(tecla)) {
        evento.preventDefault();
    }

    // Números del 0 al 9
    if (tecla >= '0' && tecla <= '9') {
        agregarNumero(tecla);
    }
    // Punto decimal
    else if (tecla === '.' || tecla === ',') {
        agregarNumero('.');
    }
    // Operadores
    else if (tecla === '+') {
        agregarOperador('+');
    }
    else if (tecla === '-') {
        agregarOperador('-');
    }
    else if (tecla === '*') {
        agregarOperador('*');
    }
    else if (tecla === '/') {
        agregarOperador('/');
    }
    // Calcular
    else if (tecla === 'Enter' || tecla === '=') {
        calcular();
    }
    // Limpiar
    else if (tecla === 'Escape' || tecla.toLowerCase() === 'c') {
        limpiar();
    }
    // Borrar
    else if (tecla === 'Backspace') {
        borrarUltimo();
    }
});

// ===== FUNCIONES AUXILIARES =====

/**
 * Formatea números grandes para mejor visualización
 * @param {number} num - Número a formatear
 * @returns {string} Número formateado
 */
function formatearNumero(num) {
    const partes = num.toString().split('.');
    partes[0] = partes[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return partes.join('.');
}

// ===== INICIALIZACIÓN =====
// Mostrar 0 al cargar la página
actualizarDisplay('0');

console.log('🧮 Calculadora profesional cargada correctamente');
console.log('💡 Usa tu teclado para mayor rapidez:');
console.log('   • Números: 0-9');
console.log('   • Operadores: + - * /');
console.log('   • Enter o = para calcular');
console.log('   • Escape o C para limpiar');
console.log('   • Backspace para borrar');