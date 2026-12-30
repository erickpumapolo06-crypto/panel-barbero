const API_URL = 'http://localhost:3000/api';

// ==============================
// ELEMENTOS DEL PANEL
// ==============================

const appointmentsTable = document.getElementById('appointmentsTable');

const todayCount = document.getElementById('todayCount');
const completedCount = document.getElementById('completedCount');
const pendingCount = document.getElementById('pendingCount');

const nextAppointmentDetails = document.getElementById('nextAppointmentDetails');
const nextAppointmentTime = document.getElementById('nextAppointmentTime');

const refreshButton = document.getElementById('refreshButton');
const toggleAgendaButton = document.getElementById('toggleAgendaButton');
const message = document.getElementById('message');

const clientsTable = document.getElementById('clientsTable');
const clientsMessage = document.getElementById('clientsMessage');
const refreshClientsButton = document.getElementById('refreshClientsButton');
const clientSearchInput = document.getElementById('clientSearchInput');
const clearClientSearch = document.getElementById('clearClientSearch');
const clientDetailsModal = document.getElementById('clientDetailsModal');
const closeClientDetailsButton = document.getElementById('closeClientDetailsButton');
const closeClientDetailsFooter = document.getElementById('closeClientDetailsFooter');

const clientDetailsInitial = document.getElementById('clientDetailsInitial');
const clientDetailsName = document.getElementById('clientDetailsName');
const clientDetailsCode = document.getElementById('clientDetailsCode');
const clientDetailsPhone = document.getElementById('clientDetailsPhone');
const clientDetailsDate = document.getElementById('clientDetailsDate');

let currentClients = [];

const settingsForm = document.getElementById('settingsForm');
const businessNameInput = document.getElementById('businessName');
const businessAddressInput = document.getElementById('businessAddress');
const minimumAdvanceInput = document.getElementById('minimumAdvance');
const cancellationLimitInput = document.getElementById('cancellationLimit');
const reminderMinutesInput = document.getElementById('reminderMinutes');
const settingsMessage = document.getElementById('settingsMessage');
const saveSettingsButton = document.getElementById('saveSettingsButton');

const businessHoursContainer = document.getElementById('businessHoursContainer');
const businessHoursMessage = document.getElementById('businessHoursMessage');

const rescheduleModal = document.getElementById('rescheduleModal');
const rescheduleForm = document.getElementById('rescheduleForm');
const rescheduleAppointmentId = document.getElementById('rescheduleAppointmentId');
const newAppointmentDate = document.getElementById('newAppointmentDate');
const newAppointmentTime = document.getElementById('newAppointmentTime');
const rescheduleMessage = document.getElementById('rescheduleMessage');
const saveRescheduleButton = document.getElementById('saveRescheduleButton');
const closeRescheduleButton = document.getElementById('closeRescheduleButton');
const cancelRescheduleButton = document.getElementById('cancelRescheduleButton');

const weekdays = [
    'Domingo',
    'Lunes',
    'Martes',
    'Miércoles',
    'Jueves',
    'Viernes',
    'Sábado'
];

const navLinks = document.querySelectorAll('.nav-link');
const appointmentsView = document.getElementById('appointmentsView');
const clientsView = document.getElementById('clientsView');
const settingsView = document.getElementById('settingsView');
let incomesView = null;
const pageTitle = document.getElementById('pageTitle');
const pageDescription = document.getElementById('pageDescription');


let currentPayments = [];
let currentPaymentAppointmentId = null;

function ensurePaymentModal() {
    if (document.getElementById('paymentModal')) return;

    const modal = document.createElement('div');
    modal.id = 'paymentModal';
    modal.hidden = true;
    modal.innerHTML = `
        <div class="payment-modal-card" role="dialog" aria-modal="true">
            <button type="button" id="closePaymentModal" class="payment-modal-close">×</button>
            <h2>Registrar pago</h2>
            <p id="paymentAppointmentDetails"></p>
            <div class="payment-total">
                <span>Total del servicio</span>
                <strong id="paymentAmount"></strong>
            </div>
            <label for="paymentMethod">Método de pago</label>
            <select id="paymentMethod">
                <option value="cash">Efectivo</option>
                <option value="yape">Yape</option>
            </select>
            <p id="paymentMessage" role="status"></p>
            <div class="payment-modal-actions">
                <button type="button" id="cancelPaymentButton" class="cancel-button">Cancelar</button>
                <button type="button" id="confirmPaymentButton" class="payment-button">Confirmar pago</button>
            </div>
        </div>`;

    document.body.appendChild(modal);

    const style = document.createElement('style');
    style.textContent = `
        #paymentModal { position:fixed; inset:0; z-index:9999; display:flex; align-items:center; justify-content:center; padding:20px; background:rgba(0,0,0,.75); }
        #paymentModal[hidden] { display:none; }
        .payment-modal-card { position:relative; width:min(100%,430px); padding:28px; border:1px solid rgba(212,175,55,.4); border-radius:16px; background:#171717; color:#f5f5f5; box-shadow:0 20px 60px rgba(0,0,0,.4); }
        .payment-modal-card h2 { margin:0 30px 12px 0; color:#d4af37; }
        .payment-modal-card p { color:#ccc; }
        .payment-modal-close { position:absolute; top:10px; right:16px; border:0; background:transparent; color:white; font-size:28px; cursor:pointer; }
        .payment-total { display:flex; justify-content:space-between; align-items:center; margin:18px 0; padding:15px; border-radius:10px; background:#252525; }
        .payment-total strong { color:#d4af37; font-size:22px; }
        .payment-modal-card label { display:block; margin-bottom:8px; }
        .payment-modal-card select { width:100%; padding:12px; border:1px solid #555; border-radius:8px; background:#242424; color:white; }
        .payment-modal-actions { display:flex; justify-content:flex-end; gap:10px; margin-top:18px; }
        .payment-button { border:0; border-radius:8px; padding:10px 14px; background:#c5a13a; color:#111; font-weight:700; cursor:pointer; }
        .payment-button:disabled { opacity:.6; cursor:not-allowed; }
        .payment-paid-label { display:inline-block; padding:8px 12px; border-radius:7px; background:rgba(46,160,90,.15); color:#55cf83; font-weight:700; }
    `;

    document.head.appendChild(style);

    document.getElementById('closePaymentModal').addEventListener('click', closePaymentModal);
    document.getElementById('cancelPaymentButton').addEventListener('click', closePaymentModal);
    document.getElementById('confirmPaymentButton').addEventListener('click', submitPayment);

    modal.addEventListener('click', event => {
        if (event.target === modal) closePaymentModal();
    });
}

function openPaymentModal(appointment) {
    ensurePaymentModal();

    currentPaymentAppointmentId = appointment.id;

    document.getElementById('paymentAppointmentDetails').textContent =
        `${appointment.clients?.full_name || 'Cliente'} · ${appointment.services?.name || 'Servicio'}`;

    document.getElementById('paymentAmount').textContent =
        `S/ ${Number(appointment.price_at_booking).toFixed(2)}`;

    document.getElementById('paymentMethod').value = 'cash';
    document.getElementById('paymentMessage').textContent = '';
    document.getElementById('confirmPaymentButton').disabled = false;
    document.getElementById('paymentModal').hidden = false;
}

function closePaymentModal() {
    const modal = document.getElementById('paymentModal');

    if (modal) modal.hidden = true;

    currentPaymentAppointmentId = null;
}

async function submitPayment() {
    if (!currentPaymentAppointmentId) return;

    const button = document.getElementById('confirmPaymentButton');
    const status = document.getElementById('paymentMessage');

    button.disabled = true;
    status.textContent = 'Registrando pago...';

    try {
        const response = await fetch(`${API_URL}/payments/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                appointmentId: currentPaymentAppointmentId,
                paymentMethod: document.getElementById('paymentMethod').value
            })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || 'No se pudo registrar el pago.');
        }

        status.textContent = 'Pago registrado correctamente.';

        await loadDashboard();

        setTimeout(closePaymentModal, 900);

    } catch (error) {
        console.error(error);
        status.textContent = error.message;
        button.disabled = false;
    }
}

// ==============================
// FUNCIONES DE FECHA Y HORA
// ==============================

function toISOStringWithOffset(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}T00:00:00-05:00`;
}

function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString('es-PE', {
        timeZone: 'America/Lima',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    });
}

function formatTime(dateString) {
    return new Date(dateString).toLocaleTimeString('es-PE', {
        timeZone: 'America/Lima',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
    });
}

function getLimaDateTime(dateString) {
    const date = new Date(dateString);

    const parts = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'America/Lima',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23'
    }).formatToParts(date);

    return Object.fromEntries(parts.map(part => [part.type, part.value]));
}

function getTodayInLima() {
    const parts = getLimaDateTime(new Date().toISOString());

    return `${parts.year}-${parts.month}-${parts.day}`;
}

// ==============================
// CONSULTAS A LA API
// ==============================

async function getServices() {
    const response = await fetch(`${API_URL}/services`);

    if (!response.ok) {
        throw new Error('No se pudieron consultar los servicios');
    }

    return response.json();
}

async function getAppointments() {
    const now = new Date();
    const startDate = toISOStringWithOffset(now);

    const end = new Date(now);
    end.setDate(end.getDate() + 31);

    const endDate = toISOStringWithOffset(end);

    const url = `${API_URL}/appointments/by-date?startDate=${encodeURIComponent(startDate)}&endDate=${encodeURIComponent(endDate)}`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error('No se pudieron consultar las citas');
    }

    return response.json();
}

async function getPayments() {
    const response = await fetch(`${API_URL}/payments`);
    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || 'No se pudieron consultar los pagos');
    }

    return result;
}


async function getClients() {
    const response = await fetch(`${API_URL}/clients`);

    if (!response.ok) {
        throw new Error('No se pudieron consultar los clientes');
    }

    return response.json();
}

async function getSettings() {
    const response = await fetch(`${API_URL}/appointments/settings`);
    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || 'No se pudo consultar la configuración');
    }

    return result;
}

async function updateSettings(settings) {
    const response = await fetch(`${API_URL}/appointments/settings`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings)
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.error || result.message || 'No se pudo actualizar la configuración');
    }

    return result;
}

async function getBusinessHours() {
    const response = await fetch(`${API_URL}/appointments/business-hours`);
    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || 'No se pudieron consultar los horarios');
    }

    return result;
}

async function updateBusinessHours(weekday, settings) {
    const response = await fetch(`${API_URL}/appointments/business-hours/${weekday}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings)
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.error || result.message || 'No se pudo actualizar el horario');
    }

    return result;
}

// ==============================
// NAVEGACIÓN
// ==============================

function showView(view) {
    appointmentsView.hidden = view !== 'appointments';
    clientsView.hidden = view !== 'clients';
    settingsView.hidden = view !== 'settings';

    if (incomesView) {
        incomesView.hidden = view !== 'incomes';
    }

    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.toggle('active', link.dataset.view === view);
    });

    if (view === 'appointments') {
        pageTitle.textContent = 'Panel de citas';
        pageDescription.textContent = 'Administra las reservas de tu barbería.';
        loadDashboard();
    }

    if (view === 'clients') {
        pageTitle.textContent = 'Panel de clientes';
        pageDescription.textContent = 'Consulta tus clientes registrados.';
        loadClients();
    }

    if (view === 'settings') {
        pageTitle.textContent = 'Configuración';
        pageDescription.textContent = 'Administra la configuración de tu barbería.';
        loadSettings();
        loadBusinessHours();
    }

    if (view === 'incomes') {
        pageTitle.textContent = 'Ingresos';
        pageDescription.textContent = 'Consulta la recaudación y el historial de pagos.';
        loadIncomeReport();
    }
}

navLinks.forEach(link => {
    link.addEventListener('click', event => {
        event.preventDefault();
        showView(link.dataset.view);
    });
});


// ==============================
// NAVEGACIÓN
// ==============================

function showView(view) {
    appointmentsView.hidden = view !== 'appointments';
    clientsView.hidden = view !== 'clients';
    settingsView.hidden = view !== 'settings';

    if (incomesView) {
        incomesView.hidden = view !== 'incomes';
    }

    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.toggle('active', link.dataset.view === view);
    });

    if (view === 'appointments') {
        pageTitle.textContent = 'Panel de citas';
        pageDescription.textContent = 'Administra las reservas de tu barbería.';
        loadDashboard();
    }

    if (view === 'clients') {
        pageTitle.textContent = 'Panel de clientes';
        pageDescription.textContent = 'Consulta tus clientes registrados.';
        loadClients();
    }

    if (view === 'settings') {
        pageTitle.textContent = 'Configuración';
        pageDescription.textContent = 'Administra la configuración de tu barbería.';
        loadSettings();
        loadBusinessHours();
    }

    if (view === 'incomes') {
        pageTitle.textContent = 'Ingresos';
        pageDescription.textContent = 'Consulta la recaudación y el historial de pagos.';
        loadIncomeReport();
    }
}

navLinks.forEach(link => {
    link.addEventListener('click', event => {
        event.preventDefault();
        showView(link.dataset.view);
    });
});

// ==============================
// MOSTRAR CITAS
// ==============================

function renderAppointments(appointments, services) {
    appointmentsTable.innerHTML = '';

    if (appointments.length === 0) {
        appointmentsTable.innerHTML = '<tr><td colspan="8">No hay citas próximas.</td></tr>';
        return;
    }

    appointments.forEach(appointment => {
        const service = services.find(item => item.id === appointment.service_id);

        const payment = currentPayments.find(item =>
            String(item.appointment_id) === String(appointment.id) &&
            item.status === 'paid'
        );

        const row = document.createElement('tr');

        const statusLabels = {
            confirmed: payment ? 'Pagada' : 'Confirmada',
            completed: payment ? 'Completada · Pagada' : 'Completada',
            no_show: 'No asistió',
            cancelled: 'Cancelada'
        };

        const values = [
            appointment.clients?.full_name || 'Sin nombre',
            appointment.clients?.phone || 'Sin teléfono',
            service ? service.name : 'Servicio no encontrado',
            formatDate(appointment.appointment_start),
            formatTime(appointment.appointment_start),
            `S/ ${appointment.price_at_booking}`,
            statusLabels[appointment.status] || appointment.status
        ];

        values.forEach(value => {
            const cell = document.createElement('td');
            cell.textContent = value;
            row.appendChild(cell);
        });

        const actionsCell = document.createElement('td');

        if (appointment.clients?.phone) {
            const callButton = document.createElement('a');
            callButton.textContent = 'Llamar';
            callButton.className = 'call-client-button';
            callButton.href = `tel:${String(appointment.clients.phone).replace(/[^\d+]/g, '')}`;
            actionsCell.appendChild(callButton);
        }

        if (appointment.status === 'confirmed') {

    // Mostrar el botón solo cuando llegue la hora de la cita.
    if (Date.now() >= new Date(appointment.appointment_start).getTime()) {
        const completeButton = document.createElement('button');
        completeButton.textContent = 'Completar cita';
        completeButton.className = 'complete-button';
        completeButton.dataset.action = 'complete';
        completeButton.dataset.appointmentId = appointment.id;
        actionsCell.appendChild(completeButton);
    }

    const rescheduleButton = document.createElement('button');
    rescheduleButton.textContent = 'Reprogramar';
    rescheduleButton.className = 'reschedule-button';
    rescheduleButton.dataset.action = 'reschedule';
    rescheduleButton.dataset.appointmentId = appointment.id;
    actionsCell.appendChild(rescheduleButton);

    const cancelButton = document.createElement('button');
    cancelButton.textContent = 'Cancelar';
    cancelButton.className = 'cancel-button';
    cancelButton.dataset.action = 'cancel';
    cancelButton.dataset.appointmentId = appointment.id;
    actionsCell.appendChild(cancelButton);

    if (Date.now() >= new Date(appointment.appointment_start).getTime()) {
        const noShowButton = document.createElement('button');
        noShowButton.textContent = 'No asistió';
        noShowButton.className = 'no-show-button';
        noShowButton.dataset.action = 'no-show';
        noShowButton.dataset.appointmentId = appointment.id;
        actionsCell.appendChild(noShowButton);
    }
}

        if (appointment.status === 'completed' && !payment) {
            const payButton = document.createElement('button');
            payButton.textContent = 'Registrar pago';
            payButton.className = 'payment-button';
            payButton.dataset.action = 'payment';
            payButton.dataset.appointmentId = appointment.id;
            actionsCell.appendChild(payButton);
        }

        if (payment) {
            const paid = document.createElement('span');
            paid.className = 'payment-paid-label';
            paid.textContent = 'Pagado';
            actionsCell.appendChild(paid);
        }

        if (
            appointment.status !== 'confirmed' &&
            appointment.status !== 'completed' &&
            !payment
        ) {
            actionsCell.textContent = 'Sin acciones';
        }

        row.appendChild(actionsCell);
        appointmentsTable.appendChild(row);
    });
}

// ==============================
// COMPLETAR CITA
// ==============================

async function completeAppointmentFromPanel(appointmentId) {
    const confirmed = window.confirm(
        '¿Confirmas que el servicio de esta cita ya terminó?'
    );

    if (!confirmed) return;

    message.textContent = 'Marcando cita como completada...';

    try {
        const response = await fetch(
            `${API_URL}/appointments/${appointmentId}/complete`,
            { method: 'PATCH' }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || result.message || 'No se pudo completar la cita');
        }

        message.textContent = 'Cita completada correctamente.';
        await loadDashboard();

    } catch (error) {
        console.error(error);
        message.textContent = error.message;
    }
}

// ==============================
// MODAL DE REPROGRAMACIÓN
// ==============================

function openRescheduleModal(appointmentId, appointmentStart) {
    const dateTime = getLimaDateTime(appointmentStart);

    rescheduleAppointmentId.value = appointmentId;

    newAppointmentDate.value =
        `${dateTime.year}-${dateTime.month}-${dateTime.day}`;

    newAppointmentTime.value =
        `${dateTime.hour}:${dateTime.minute}`;

    newAppointmentDate.min = getTodayInLima();
    rescheduleMessage.textContent = '';

    rescheduleModal.hidden = false;
}

function closeRescheduleModal() {
    rescheduleModal.hidden = true;
    rescheduleForm.reset();
    rescheduleAppointmentId.value = '';
    rescheduleMessage.textContent = '';
}

async function submitReschedule(event) {
    event.preventDefault();

    const appointmentId = rescheduleAppointmentId.value;
    const date = newAppointmentDate.value;
    const time = newAppointmentTime.value;

    if (!appointmentId || !date || !time) {
        rescheduleMessage.textContent = 'Debes seleccionar una fecha y hora.';
        return;
    }

    if (date < getTodayInLima()) {
        rescheduleMessage.textContent = 'No puedes seleccionar una fecha pasada.';
        return;
    }

    const newAppointmentStart = `${date}T${time}:00-05:00`;

    saveRescheduleButton.disabled = true;
    rescheduleMessage.textContent = 'Validando y reprogramando cita...';

    try {
        const response = await fetch(
            `${API_URL}/appointments/${appointmentId}/reschedule`,
            {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ newAppointmentStart })
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || result.message || 'No se pudo reprogramar la cita');
        }

        rescheduleMessage.textContent =
            result.message || 'Cita reprogramada correctamente.';

        await loadDashboard();

        setTimeout(() => {
            closeRescheduleModal();
        }, 1200);

    } catch (error) {
        console.error(error);
        rescheduleMessage.textContent = error.message;

    } finally {
        saveRescheduleButton.disabled = false;
    }
}

rescheduleForm.addEventListener('submit', submitReschedule);
closeRescheduleButton.addEventListener('click', closeRescheduleModal);
cancelRescheduleButton.addEventListener('click', closeRescheduleModal);

rescheduleModal.addEventListener('click', event => {
    if (event.target === rescheduleModal) {
        closeRescheduleModal();
    }
});

// ==============================
// CANCELAR CITA
// ==============================

async function cancelAppointment(appointmentId) {
    const confirmed = window.confirm(
        '¿Estás seguro de que deseas cancelar esta cita?'
    );

    if (!confirmed) return;

    message.textContent = 'Cancelando cita...';

    try {
        const response = await fetch(
            `${API_URL}/appointments/${appointmentId}/cancel`,
            { method: 'PATCH' }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || result.message);
        }

        message.textContent = 'Cita cancelada correctamente.';
        await loadDashboard();

    } catch (error) {
        console.error(error);
        message.textContent = error.message;
    }
}

// ==============================
// MARCAR INASISTENCIA
// ==============================

async function markNoShow(appointmentId) {
    const confirmed = window.confirm(
        '¿Confirmas que el cliente no asistió a esta cita?'
    );

    if (!confirmed) return;

    message.textContent = 'Registrando inasistencia...';

    try {
        const response = await fetch(
            `${API_URL}/appointments/${appointmentId}/no-show`,
            { method: 'PATCH' }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || result.message);
        }

        message.textContent = 'La cita fue marcada como No asistió.';
        await loadDashboard();

    } catch (error) {
        console.error(error);
        message.textContent = error.message;
    }
}

// ==============================
// ACCIONES DE LA TABLA
// ==============================

appointmentsTable.addEventListener('click', event => {
    const button = event.target.closest('button[data-action]');

    if (!button) return;

    const appointmentId = button.dataset.appointmentId;
    const action = button.dataset.action;

    if (action === 'cancel') {
        cancelAppointment(appointmentId);
    }

    if (action === 'no-show') {
        markNoShow(appointmentId);
    }

    if (action === 'complete') {
        completeAppointmentFromPanel(appointmentId);
    }

    if (action === 'payment') {
        const appointment = currentAppointments.find(
            item => String(item.id) === String(appointmentId)
        );

        if (appointment) openPaymentModal(appointment);
    }

    if (action === 'reschedule') {
        const appointment = currentAppointments.find(
            item => String(item.id) === String(appointmentId)
        );

        if (appointment) {
            openRescheduleModal(
                appointmentId,
                appointment.appointment_start
            );
        }
    }
});

let currentAppointments = [];

// ==============================
// CARGAR PANEL DE CITAS
// ==============================

async function loadDashboard() {
    message.textContent = 'Actualizando información...';

    try {
        const [appointments, services, payments] = await Promise.all([
            getAppointments(),
            getServices(),
            getPayments()
        ]);

        currentAppointments = appointments;
        currentPayments = payments;

        const currentDate = getTodayInLima();

        // Citas correspondientes al día de hoy.
        const today = appointments.filter(appointment => {
            const appointmentDate = getLimaDateTime(
                appointment.appointment_start
            );

            const date = `${appointmentDate.year}-${appointmentDate.month}-${appointmentDate.day}`;

            return date === currentDate &&
                appointment.status !== 'cancelled';
        });

        // Citas completadas durante el día.
        const completed = today.filter(appointment =>
            appointment.status === 'completed'
        );

        // Citas que todavía están pendientes.
        const pending = today.filter(appointment =>
            appointment.status === 'confirmed'
        );

        todayCount.textContent = today.length;
        completedCount.textContent = completed.length;
        pendingCount.textContent = pending.length;

        // Buscar la próxima cita confirmada.
        const upcoming = appointments
            .filter(appointment =>
                appointment.status === 'confirmed' &&
                new Date(appointment.appointment_start).getTime() >= Date.now()
            )
            .sort((a, b) =>
                new Date(a.appointment_start) -
                new Date(b.appointment_start)
            );

        if (upcoming.length > 0) {
            const next = upcoming[0];

            const service = services.find(item =>
                item.id === next.service_id
            );

            const clientName = next.clients?.full_name || 'Cliente';
            const serviceName = service ? service.name : 'Servicio';

            nextAppointmentDetails.textContent =
                `${clientName} · ${serviceName}`;

            nextAppointmentTime.textContent =
                formatTime(next.appointment_start);

        } else {
            nextAppointmentDetails.textContent =
                'No tienes próximas citas.';

            nextAppointmentTime.textContent = '--:--';
        }

        renderAppointments(appointments, services);

        message.textContent = 'Información actualizada correctamente.';

    } catch (error) {
        console.error(error);

        message.textContent =
            'No se pudo cargar la información. Verifica que el servidor esté funcionando.';
    }
}
// ==============================
// MOSTRAR CLIENTES
// ==============================



function renderClients(clients) {
    clientsTable.innerHTML = '';

    if (clients.length === 0) {
        clientsTable.innerHTML = `
            <tr>
                <td colspan="4">
                    ${
                        currentClients.length === 0
                            ? 'Todavía no hay clientes registrados.'
                            : 'No se encontraron clientes con esa búsqueda.'
                    }
                </td>
            </tr>
        `;
        return;
    }

    clients.forEach(client => {
        const row = document.createElement('tr');
        const cell = document.createElement('td');

        cell.colSpan = 4;

        const card = document.createElement('div');
        card.className = 'client-compact-card';

        const profile = document.createElement('div');
        profile.className = 'client-compact-profile';

        const avatar = document.createElement('div');
        avatar.className = 'client-compact-avatar';
        avatar.textContent =
            (client.full_name || 'C').trim().charAt(0).toUpperCase();

        const information = document.createElement('div');
        information.className = 'client-compact-information';

        const name = document.createElement('strong');
        name.textContent = client.full_name || 'Cliente sin nombre';

        const phone = document.createElement('span');
        phone.textContent = client.phone || 'Sin teléfono';

        information.appendChild(name);
        information.appendChild(phone);

        const code = document.createElement('span');
        code.className = 'client-compact-code';
        code.textContent = `Cliente #${client.id}`;

        profile.appendChild(avatar);
        profile.appendChild(information);
        profile.appendChild(code);

        const footer = document.createElement('div');
        footer.className = 'client-compact-footer';

        const registration = document.createElement('span');
        registration.textContent =
            `Registrado: ${formatDate(client.created_at)}`;

        const detailsButton = document.createElement('button');
        detailsButton.type = 'button';
        detailsButton.className = 'client-details-button';
        detailsButton.textContent = 'Ver detalles';
        detailsButton.dataset.clientId = client.id;

        footer.appendChild(registration);
        footer.appendChild(detailsButton);

        card.appendChild(profile);
        card.appendChild(footer);

        cell.appendChild(card);
        row.appendChild(cell);
        clientsTable.appendChild(row);
    });
}




async function loadClients() {
    clientsMessage.textContent = 'Cargando clientes...';

    try {
        const clients = await getClients();

        // Guardar todos los clientes.
        currentClients = clients;

        // Ordenar: los registrados más recientemente primero.
        currentClients.sort((a, b) =>
            new Date(b.created_at).getTime() -
            new Date(a.created_at).getTime()
        );

        // Mostrar la lista inicial.
        renderClients(currentClients);

        clientsMessage.textContent =
            `${currentClients.length} cliente(s) registrado(s).`;

    } catch (error) {
        console.error(error);

        clientsMessage.textContent =
            'No se pudieron cargar los clientes. Verifica que el servidor esté funcionando.';
    }
}

function normalizeClientSearch(value) {
    return String(value || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim();
}

clientSearchInput.addEventListener('input', () => {
    const search = normalizeClientSearch(clientSearchInput.value);

    const filteredClients = currentClients.filter(client => {
        const name = normalizeClientSearch(client.full_name);
        const phone = normalizeClientSearch(client.phone);

        return name.includes(search) || phone.includes(search);
    });

    renderClients(filteredClients);

    clearClientSearch.hidden = search.length === 0;

    clientsMessage.textContent = search
        ? `${filteredClients.length} resultado(s) encontrado(s).`
        : `${currentClients.length} cliente(s) registrado(s).`;
});

clearClientSearch.addEventListener('click', () => {
    clientSearchInput.value = '';
    clientSearchInput.dispatchEvent(new Event('input'));
    clientSearchInput.focus();
});


function openClientDetails(clientId) {
    const client = currentClients.find(
        item => String(item.id) === String(clientId)
    );

    if (!client) return;

    clientDetailsInitial.textContent =
        (client.full_name || 'C').trim().charAt(0).toUpperCase();

    clientDetailsName.textContent =
        client.full_name || 'Cliente sin nombre';

    clientDetailsCode.textContent =
        `Cliente #${client.id}`;

    clientDetailsPhone.textContent =
        client.phone || 'No registrado';

    clientDetailsDate.textContent =
        formatDate(client.created_at);

    clientDetailsModal.hidden = false;
}

function closeClientDetails() {
    clientDetailsModal.hidden = true;
}

clientsTable.addEventListener('click', event => {
    const button = event.target.closest('.client-details-button');

    if (!button) return;

    openClientDetails(button.dataset.clientId);
});

closeClientDetailsButton.addEventListener(
    'click',
    closeClientDetails
);

closeClientDetailsFooter.addEventListener(
    'click',
    closeClientDetails
);

clientDetailsModal.addEventListener('click', event => {
    if (event.target === clientDetailsModal) {
        closeClientDetails();
    }
});


// ==============================
// CONFIGURACIÓN DE LA BARBERÍA
// ==============================

async function loadSettings() {
    settingsMessage.textContent = 'Cargando configuración...';
    saveSettingsButton.disabled = true;

    try {
        const settings = await getSettings();

        businessNameInput.value = settings.business_name || '';
        businessAddressInput.value = settings.address || '';
        minimumAdvanceInput.value = settings.minimum_advance_minutes;
        cancellationLimitInput.value = settings.cancellation_limit_minutes;
        reminderMinutesInput.value = settings.reminder_minutes;

        settingsMessage.textContent = 'Configuración cargada correctamente.';

    } catch (error) {
        console.error(error);
        settingsMessage.textContent = error.message;

    } finally {
        saveSettingsButton.disabled = false;
    }
}

settingsForm.addEventListener('submit', async event => {
    event.preventDefault();

    const settings = {
        business_name: businessNameInput.value.trim(),
        address: businessAddressInput.value.trim(),
        minimum_advance_minutes: Number(minimumAdvanceInput.value),
        cancellation_limit_minutes: Number(cancellationLimitInput.value),
        reminder_minutes: Number(reminderMinutesInput.value)
    };

    if (
        !settings.business_name ||
        !Number.isInteger(settings.minimum_advance_minutes) ||
        !Number.isInteger(settings.cancellation_limit_minutes) ||
        !Number.isInteger(settings.reminder_minutes) ||
        settings.minimum_advance_minutes < 0 ||
        settings.cancellation_limit_minutes < 0 ||
        settings.reminder_minutes < 0
    ) {
        settingsMessage.textContent =
            'Revisa los datos. Todos los campos numéricos deben ser enteros iguales o mayores a cero.';
        return;
    }

    saveSettingsButton.disabled = true;
    settingsMessage.textContent = 'Guardando configuración...';

    try {
        const result = await updateSettings(settings);
        const updatedSettings = result.settings;

        businessNameInput.value = updatedSettings.business_name || '';
        businessAddressInput.value = updatedSettings.address || '';
        minimumAdvanceInput.value = updatedSettings.minimum_advance_minutes;
        cancellationLimitInput.value = updatedSettings.cancellation_limit_minutes;
        reminderMinutesInput.value = updatedSettings.reminder_minutes;

        settingsMessage.textContent =
            result.message || 'Configuración guardada correctamente.';

    } catch (error) {
        console.error(error);
        settingsMessage.textContent = error.message;

    } finally {
        saveSettingsButton.disabled = false;
    }
});

// ==============================
// HORARIOS DE ATENCIÓN
// ==============================

function formatInputTime(time) {
    if (!time) return '';

    return time.substring(0, 5);
}

function renderBusinessHours(hours) {
    businessHoursContainer.innerHTML = '';

    if (!Array.isArray(hours) || hours.length !== 7) {
        businessHoursContainer.textContent =
            'No se pudieron cargar correctamente los siete días.';
        return;
    }

    hours.forEach(day => {
        const dayName = weekdays[day.weekday];

        const card = document.createElement('div');
        card.className = 'business-hours-card';
        card.dataset.weekday = day.weekday;

        card.innerHTML = `
            <div class="business-hours-header" role="button" tabindex="0" aria-expanded="false">
                <h3>${dayName}</h3>
                <label class="business-hours-toggle">
                    <input type="checkbox" class="day-open"
                        ${day.is_open ? 'checked' : ''}>
                    <span>Atiende este día</span>
                </label>
            </div>
            <div class="business-hours-preview">
                <span class="preview-clock">◷</span>
                <span>
                    ${day.is_open
                        ? `${formatInputTime(day.opening_time)} – ${day.closing_time ? formatInputTime(day.closing_time) : 'Sin hora fija'}`
                        : 'Día de descanso'}
                </span>
            </div>
            <div class="business-hours-fields">
                <div class="form-group">
                    <label>Hora de apertura</label>
                    <input type="time" class="opening-time"
                        value="${formatInputTime(day.opening_time)}"
                        ${!day.is_open ? 'disabled' : ''}>
                </div>

                <div class="form-group">
                    <label>Hora de cierre</label>
                    <input type="time" class="closing-time"
                        value="${formatInputTime(day.closing_time)}"
                        ${!day.is_open ? 'disabled' : ''}>
                    <small>Déjalo vacío si no tienes una hora fija de cierre.</small>
                </div>

                <div class="form-group">
                    <label>Inicio del almuerzo</label>
                    <input type="time" class="break-start"
                        value="${formatInputTime(day.break_start)}"
                        ${!day.is_open ? 'disabled' : ''}>
                </div>

                <div class="form-group">
                    <label>Fin del almuerzo</label>
                    <input type="time" class="break-end"
                        value="${formatInputTime(day.break_end)}"
                        ${!day.is_open ? 'disabled' : ''}>
                </div>
            </div>

            <div class="business-hours-footer">
                <span class="day-status">
                    ${day.is_open ? 'Día de atención' : 'Día de descanso'}
                </span>
                <button type="button" class="save-day-button">
                    Guardar horario
                </button>
            </div>
        `;

        initializeBusinessHoursAccordion(card);
        businessHoursContainer.appendChild(card);
    });
}
// ==========================================
// CONFIGURACIÓN — TARJETAS DESPLEGABLES
// ==========================================

document.querySelectorAll(
    '#settingsView .business-info-card, #settingsView .booking-rules-card'
).forEach(card => {

    const header = card.querySelector('.settings-card-header');

    if (!header) return;

    function toggleCard() {
        const isCollapsed = card.classList.toggle('settings-collapsed');

        card.classList.toggle('settings-expanded', !isCollapsed);

        header.setAttribute(
            'aria-expanded',
            String(!isCollapsed)
        );
    }

    header.addEventListener('click', toggleCard);

    header.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            toggleCard();
        }
    });
});
// ==============================
// CONFIGURACIÓN — SECCIONES DESPLEGABLES
// ==============================

function initializeSettingsAccordions() {
    const settingsCards = settingsView.querySelectorAll(
        '.business-info-card, .booking-rules-card'
    );

    settingsCards.forEach(card => {
        const header = card.querySelector('.settings-card-header');

        if (!header) return;

        header.setAttribute('role', 'button');
        header.setAttribute('tabindex', '0');
        header.setAttribute('aria-expanded', 'false');

        card.classList.add('settings-collapsed');

        const toggleCard = () => {
            const isExpanded = card.classList.toggle('settings-expanded');

            card.classList.toggle('settings-collapsed', !isExpanded);
            header.setAttribute('aria-expanded', String(isExpanded));
        };

        header.addEventListener('click', toggleCard);

        header.addEventListener('keydown', event => {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                toggleCard();
            }
        });
    });
}

// ==============================
// HORARIOS — DÍAS DESPLEGABLES
// ==============================

function initializeBusinessHoursAccordion(card) {
    const header = card.querySelector('.business-hours-header');

    if (!header) return;

    header.setAttribute('role', 'button');
    header.setAttribute('tabindex', '0');
    header.setAttribute('aria-expanded', 'false');

    card.classList.remove('business-hours-expanded');

    const toggleDay = () => {
        const isExpanded = card.classList.toggle(
            'business-hours-expanded'
        );

        header.setAttribute('aria-expanded', String(isExpanded));
    };

    header.addEventListener('click', event => {
        // El interruptor de atención debe seguir funcionando normalmente.
        if (event.target.closest('.business-hours-toggle')) return;

        toggleDay();
    });

    header.addEventListener('keydown', event => {
        if (event.target.closest('.business-hours-toggle')) return;

        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            toggleDay();
        }
    });
}

// Inicializar las tarjetas de información y reglas.
initializeSettingsAccordions();

// ==========================================
// DESPLEGABLES DE CONFIGURACIÓN
// ==========================================

function toggleSettingsCard(card, header) {
    const isExpanded = card.classList.contains('settings-expanded');

    card.classList.toggle('settings-expanded', !isExpanded);
    card.classList.toggle('settings-collapsed', isExpanded);

    header.setAttribute('aria-expanded', String(!isExpanded));
}

function toggleBusinessDay(card, header) {
    const isExpanded = card.classList.contains('business-hours-expanded');

    card.classList.toggle('business-hours-expanded', !isExpanded);
    header.setAttribute('aria-expanded', String(!isExpanded));
}

// Abrir y cerrar con clic.
settingsView.addEventListener('click', event => {
    const settingsHeader = event.target.closest(
        '.settings-card-header[data-settings-toggle="true"]'
    );

    if (settingsHeader) {
        const card = settingsHeader.closest('.settings-card');

        if (card) {
            toggleSettingsCard(card, settingsHeader);
        }

        return;
    }

    const dayHeader = event.target.closest('.business-hours-header');

    if (dayHeader) {
        // Evita cerrar el día al tocar el checkbox.
        if (event.target.closest('.business-hours-toggle')) return;

        const card = dayHeader.closest('.business-hours-card');

        if (card) {
            toggleBusinessDay(card, dayHeader);
        }
    }
});

// Permitir abrir y cerrar con Enter o barra espaciadora.
settingsView.addEventListener('keydown', event => {
    if (event.key !== 'Enter' && event.key !== ' ') return;

    const header = event.target.closest(
        '.settings-card-header[data-settings-toggle="true"], .business-hours-header'
    );

    if (!header) return;

    event.preventDefault();
    header.click();
});

async function loadBusinessHours() {
    businessHoursMessage.textContent = 'Cargando horarios...';

    try {
        const hours = await getBusinessHours();

        renderBusinessHours(hours);

        businessHoursMessage.textContent =
            'Horarios cargados correctamente.';

    } catch (error) {
        console.error(error);
        businessHoursMessage.textContent = error.message;
    }
}
// ==========================================
// CONFIGURACIÓN — DESPLEGAR HORARIOS POR DÍA
// ==========================================

businessHoursContainer.addEventListener('click', event => {

    const header = event.target.closest('.business-hours-header');

    if (!header) return;

    // No desplegar al tocar el interruptor del día
    if (event.target.closest('.business-hours-toggle')) return;

    const card = header.closest('.business-hours-card');

    if (!card) return;

    const isExpanded = card.classList.toggle(
        'business-hours-expanded'
    );

    header.setAttribute(
        'aria-expanded',
        String(isExpanded)
    );
});
businessHoursContainer.addEventListener('change', event => {
    if (!event.target.classList.contains('day-open')) return;

    const card = event.target.closest('.business-hours-card');
    const isOpen = event.target.checked;

    card.querySelectorAll(
        '.opening-time, .closing-time, .break-start, .break-end'
    ).forEach(input => {
        input.disabled = !isOpen;
    });

    card.querySelector('.day-status').textContent =
        isOpen ? 'Día de atención' : 'Día de descanso';
});

businessHoursContainer.addEventListener('click', async event => {
    const button = event.target.closest('.save-day-button');

    if (!button) return;

    const card = button.closest('.business-hours-card');
    const weekday = Number(card.dataset.weekday);
    const isOpen = card.querySelector('.day-open').checked;

    const settings = {
        is_open: isOpen,
        opening_time: card.querySelector('.opening-time').value,
        closing_time: card.querySelector('.closing-time').value || null,
        break_start: card.querySelector('.break-start').value || null,
        break_end: card.querySelector('.break-end').value || null
    };

    if (isOpen && !settings.opening_time) {
        businessHoursMessage.textContent =
            'Debes indicar la hora de apertura.';
        return;
    }

    if (Boolean(settings.break_start) !== Boolean(settings.break_end)) {
        businessHoursMessage.textContent =
            'Debes indicar tanto el inicio como el fin del almuerzo.';
        return;
    }

    button.disabled = true;

    businessHoursMessage.textContent =
        `Guardando horario del ${weekdays[weekday]}...`;

    try {
        const result = await updateBusinessHours(weekday, settings);

        businessHoursMessage.textContent =
            result.message || 'Horario actualizado correctamente.';

        await loadBusinessHours();

    } catch (error) {
        console.error(error);
        businessHoursMessage.textContent = error.message;

    } finally {
        button.disabled = false;
    }
});
// ==============================
// MÓDULO DE INGRESOS Y ESTADÍSTICAS
// ==============================

function createIncomeView() {
    if (document.getElementById('incomesView')) {
        incomesView = document.getElementById('incomesView');

        const startInput = document.getElementById('incomeStartDate');
        const endInput = document.getElementById('incomeEndDate');
        const filterButton = document.getElementById('filterIncomeButton');

        const today = getTodayInLima();

        if (startInput && endInput) {
            if (!startInput.value) {
                startInput.value = `${today.slice(0, 7)}-01`;
            }

            if (!endInput.value) {
                endInput.value = today;
            }

            startInput.max = today;
            endInput.max = today;
        }

        if (filterButton && !filterButton.dataset.incomeInitialized) {
            filterButton.addEventListener('click', loadIncomeReport);
            filterButton.dataset.incomeInitialized = 'true';
        }
        return;
    }

    incomesView = document.createElement('section');
    incomesView.id = 'incomesView';
    incomesView.hidden = true;

    incomesView.innerHTML = `
        <div class="income-toolbar">
            <div>
                <label for="incomeStartDate">Desde</label>
                <input type="date" id="incomeStartDate">
            </div>
            <div>
                <label for="incomeEndDate">Hasta</label>
                <input type="date" id="incomeEndDate">
            </div>  
            <button type="button" id="filterIncomeButton">Filtrar</button>
        </div>

        <h2 class="stats-heading">Resumen de ingresos</h2>

        <div class="income-summary-grid">
            <article class="income-card income-card-main">
                <span>Hoy</span>
                <strong id="incomeToday">S/ 0.00</strong>
            </article>
            <article class="income-card">
                <span>Últimos 7 días</span>
                <strong id="incomeWeek">S/ 0.00</strong>
            </article>
            <article class="income-card">
                <span>Este mes</span>
                <strong id="incomeMonth">S/ 0.00</strong>
            </article>
        </div>

        <div class="income-summary-grid">
            <article class="income-card">
                <span>Total del periodo seleccionado</span>
                <strong id="incomeTotal">S/ 0.00</strong>
                <small id="incomePaymentCount">0 pagos</small>
            </article>
            <article class="income-card">
                <span>En efectivo</span>
                <strong id="incomeCash">S/ 0.00</strong>
            </article>
            <article class="income-card">
                <span>Por Yape</span>
                <strong id="incomeYape">S/ 0.00</strong>
            </article>
        </div>

        <div class="income-section">
            <h2>Historial de pagos</h2>
            <p id="incomeMessage">Cargando pagos...</p>
            <div class="table-container">
                <table>
                    <thead>
                        <tr>
                            <th>Fecha de pago</th>
                            <th>Cliente</th>
                            <th>Servicio</th>
                            <th>Método</th>
                            <th>Monto</th>
                        </tr>
                    </thead>
                    <tbody id="incomePaymentsTable">
                        <tr><td colspan="5">Cargando...</td></tr>
                    </tbody>
                </table>
            </div>
        </div>
    `;

    const referenceView = appointmentsView || clientsView || settingsView;

    if (referenceView && referenceView.parentElement) {
        referenceView.parentElement.appendChild(incomesView);
    } else {
        document.body.appendChild(incomesView);
    }

    const style = document.createElement('style');
    style.id = 'incomeModuleStyles';

    style.textContent = `
        .income-toolbar {
            display:flex;
            flex-wrap:wrap;
            align-items:end;
            gap:14px;
            margin-bottom:24px;
        }

        .income-toolbar > div {
            display:flex;
            flex-direction:column;
            gap:7px;
        }

        .income-toolbar label {
            color:#999;
            font-size:13px;
        }

        .income-toolbar input {
            min-height:40px;
            padding:8px 10px;
            border:1px solid #555;
            border-radius:8px;
            background:#242424;
            color:white;
        }

        .income-toolbar button {
            min-height:40px;
            padding:9px 18px;
            border:0;
            border-radius:8px;
            background:#c5a13a;
            color:#111;
            font-weight:700;
            cursor:pointer;
        }

        .stats-heading {
            color:#d4af37;
            margin:10px 0 15px;
        }

        .income-summary-grid {
            display:grid;
            grid-template-columns:repeat(auto-fit,minmax(190px,1fr));
            gap:16px;
            margin-bottom:25px;
        }

        .income-card {
            display:flex;
            flex-direction:column;
            gap:10px;
            padding:22px;
            border:1px solid rgba(212,175,55,.22);
            border-radius:14px;
            background:#171717;
            color:#eee;
        }

        .income-card span {
            color:#bbb;
            font-size:14px;
        }

        .income-card strong {
            color:#d4af37;
            font-size:25px;
        }

        .income-card small {
            color:#999;
        }

        .income-card-main {
            border-color:rgba(212,175,55,.55);
        }

        .income-section {
            margin:30px 0;
        }

        .income-section h2 {
            color:#d4af37;
            margin-bottom:16px;
        }

        .ranking-item {
            margin:12px 0;
            padding:15px;
            border:1px solid #333;
            border-radius:10px;
            background:#171717;
        }

        .ranking-info {
            display:flex;
            justify-content:space-between;
            gap:10px;
            margin-bottom:9px;
            color:#eee;
        }

        .ranking-info strong {
            color:#d4af37;
        }

        .ranking-track {
            height:9px;
            border-radius:10px;
            background:#333;
            overflow:hidden;
        }

        .ranking-fill {
            height:100%;
            border-radius:10px;
            background:#c5a13a;
        }

        .income-section .table-container {
            width:100%;
            overflow-x:auto;
        }

        #incomePaymentsTable td,
        #incomePaymentsTable th {
            white-space:nowrap;
        }

        @media(max-width:600px) {
            .income-toolbar > div,
            .income-toolbar input,
            .income-toolbar button {
                width:100%;
            }
        }
    `;

    if (!document.getElementById('incomeModuleStyles')) {
        document.head.appendChild(style);
    }

    const navContainer = navLinks.length
        ? navLinks[0].parentElement
        : null;

    if (
        navContainer &&
        !document.querySelector('.nav-link[data-view="incomes"]')
    ) {
        const incomeLink = document.createElement('a');

        incomeLink.href = '#';
        incomeLink.className = 'nav-link';
        incomeLink.dataset.view = 'incomes';
        incomeLink.textContent = 'Ingresos';

        const settingsLink = document.querySelector(
            '.nav-link[data-view="settings"]'
        );

        if (settingsLink && settingsLink.parentElement === navContainer) {
            navContainer.insertBefore(incomeLink, settingsLink);
        } else {
            navContainer.appendChild(incomeLink);
        }

        incomeLink.addEventListener('click', event => {
            event.preventDefault();
            showView('incomes');
        });
    }

    const today = getTodayInLima();

    document.getElementById('incomeStartDate').value =
        `${today.slice(0, 7)}-01`;

    document.getElementById('incomeEndDate').value = today;

    document.getElementById('filterIncomeButton').addEventListener(
        'click',
        loadIncomeReport
    );
}

function formatCurrency(amount) {
    return `S/ ${Number(amount || 0).toFixed(2)}`;
}

function getPaymentDate(payment) {
    if (!payment.paid_at) return '';

    const parts = getLimaDateTime(payment.paid_at);

    return `${parts.year}-${parts.month}-${parts.day}`;
}

function dateFromKey(dateKey) {
    return new Date(`${dateKey}T12:00:00-05:00`);
}

function shiftDate(dateKey, amount) {
    const date = dateFromKey(dateKey);
    date.setDate(date.getDate() + amount);

    const parts = getLimaDateTime(date.toISOString());

    return `${parts.year}-${parts.month}-${parts.day}`;
}

function getMonthKey(dateKey) {
    return dateKey.slice(0, 7);
}

function getMonthLabel(monthKey) {
    const date = new Date(`${monthKey}-01T12:00:00-05:00`);

    return date.toLocaleDateString('es-PE', {
        timeZone: 'America/Lima',
        month: 'short',
        year: '2-digit'
    });
}

function sumPayments(payments) {
    return payments.reduce(
        (total, payment) => total + Number(payment.amount || 0),
        0
    );
}

let currentIncomePayments = [];

function openIncomePaymentDetails(payment) {
    let modal = document.getElementById('incomePaymentDetailsModal');

    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'incomePaymentDetailsModal';
        modal.className = 'modal-overlay';

        modal.innerHTML = `
            <div class="modal-content income-payment-modal">

                <div class="section-header">
                    <div>
                        <h2>Detalles del pago</h2>
                        <p>Información del ingreso registrado.</p>
                    </div>

                    <button
                        type="button"
                        id="closeIncomePaymentModal"
                        class="cancel-button"
                    >
                        Cerrar
                    </button>
                </div>

                <div class="income-payment-amount">
                    <span>Monto recibido</span>
                    <strong id="detailPaymentAmount">S/ 0.00</strong>
                </div>

                <div class="client-details-information">

                    <div class="client-detail-row">
                        <span>Cliente</span>
                        <strong id="detailPaymentClient">-</strong>
                    </div>

                    <div class="client-detail-row">
                        <span>Fecha</span>
                        <strong id="detailPaymentDate">-</strong>
                    </div>

                    <div class="client-detail-row">
                        <span>Hora</span>
                        <strong id="detailPaymentTime">-</strong>
                    </div>

                    <div class="client-detail-row">
                        <span>Servicio</span>
                        <strong id="detailPaymentService">-</strong>
                    </div>

                    <div class="client-detail-row">
                        <span>Método de pago</span>
                        <strong id="detailPaymentMethod">-</strong>
                    </div>

                </div>

                <button
                    type="button"
                    id="closeIncomePaymentFooter"
                    class="client-details-close-footer"
                >
                    Cerrar detalles
                </button>

            </div>
        `;

        document.body.appendChild(modal);

        const closeModal = () => {
            modal.hidden = true;
        };

        modal.querySelector('#closeIncomePaymentModal')
            .addEventListener('click', closeModal);

        modal.querySelector('#closeIncomePaymentFooter')
            .addEventListener('click', closeModal);

        modal.addEventListener('click', event => {
            if (event.target === modal) {
                closeModal();
            }
        });
    }

    const client = payment.appointments?.clients?.full_name || 'Cliente';
    const service = payment.appointments?.services?.name || 'Servicio';

    modal.querySelector('#detailPaymentAmount').textContent =
        formatCurrency(payment.amount);

    modal.querySelector('#detailPaymentClient').textContent = client;

    modal.querySelector('#detailPaymentDate').textContent =
        formatDate(payment.paid_at);

    modal.querySelector('#detailPaymentTime').textContent =
        formatTime(payment.paid_at);

    modal.querySelector('#detailPaymentService').textContent = service;

    modal.querySelector('#detailPaymentMethod').textContent =
        payment.payment_method === 'yape' ? 'Yape' : 'Efectivo';

    modal.hidden = false;
}

async function loadIncomeReport() {
    const messageElement = document.getElementById('incomeMessage');
    const table = document.getElementById('incomePaymentsTable');

    if (!table.dataset.detailsInitialized) {
    table.addEventListener('click', event => {
        const button = event.target.closest('.income-details-button');

        if (!button) return;

        const paymentIndex = Number(button.dataset.paymentIndex);
        const payment = currentIncomePayments[paymentIndex];

        if (payment) {
            openIncomePaymentDetails(payment);
        }
    });

    table.dataset.detailsInitialized = 'true';
}
    if (!messageElement || !table) return;

    const startDate = document.getElementById('incomeStartDate').value;
    const endDate = document.getElementById('incomeEndDate').value;

    if (!startDate || !endDate || startDate > endDate) {
        messageElement.textContent =
            'Selecciona un rango de fechas válido.';
        return;
    }

    messageElement.textContent = 'Consultando pagos...';
    table.innerHTML =
        '<tr><td colspan="5">Cargando pagos...</td></tr>';

    try {
        const payments = await getPayments();

        const paidPayments = payments.filter(
            payment => payment.status === 'paid' && payment.paid_at
        );

        const today = getTodayInLima();
        const weekStart = shiftDate(today, -6);
        const monthStart = `${today.slice(0, 7)}-01`;

        const todayPayments = paidPayments.filter(
            payment => getPaymentDate(payment) === today
        );

        const weekPayments = paidPayments.filter(payment => {
            const date = getPaymentDate(payment);
            return date >= weekStart && date <= today;
        });

        const monthPayments = paidPayments.filter(payment => {
            const date = getPaymentDate(payment);
            return date >= monthStart && date <= today;
        });

        document.getElementById('incomeToday').textContent =
            formatCurrency(sumPayments(todayPayments));

        document.getElementById('incomeWeek').textContent =
            formatCurrency(sumPayments(weekPayments));

        document.getElementById('incomeMonth').textContent =
            formatCurrency(sumPayments(monthPayments));

        const filteredPayments = paidPayments.filter(payment => {
            const date = getPaymentDate(payment);
            return date >= startDate && date <= endDate;
        });

        const total = sumPayments(filteredPayments);

        const cash = sumPayments(
            filteredPayments.filter(
                payment => payment.payment_method === 'cash'
            )
        );

        const yape = sumPayments(
            filteredPayments.filter(
                payment => payment.payment_method === 'yape'
            )
        );

        document.getElementById('incomeTotal').textContent =
            formatCurrency(total);

        document.getElementById('incomeCash').textContent =
            formatCurrency(cash);

        document.getElementById('incomeYape').textContent =
            formatCurrency(yape);

        document.getElementById('incomePaymentCount').textContent =
            `${filteredPayments.length} pago(s) registrado(s)`;

        table.innerHTML = '';

        if (filteredPayments.length === 0) {
            table.innerHTML =
                '<tr><td colspan="5">No hay pagos en este periodo.</td></tr>';
        } else {
            filteredPayments.sort(
                (a, b) => new Date(b.paid_at) - new Date(a.paid_at)
            );
            currentIncomePayments = filteredPayments;

            
filteredPayments.forEach((payment, index) => {  
    const row = document.createElement('tr');

    const values = [
        `${formatDate(payment.paid_at)} · ${formatTime(payment.paid_at)}`,
        payment.appointments?.clients?.full_name || 'Cliente',
        payment.appointments?.services?.name || 'Servicio',
        payment.payment_method === 'yape' ? 'Yape' : 'Efectivo',
        formatCurrency(payment.amount)
    ];

    values.forEach(value => {
        const cell = document.createElement('td');
        cell.textContent = value;
        row.appendChild(cell);
    });

    const detailsCell = document.createElement('td');

    const detailsButton = document.createElement('button');
    detailsButton.type = 'button';
    detailsButton.className = 'income-details-button';
    detailsButton.textContent = 'Ver detalles';
    detailsButton.dataset.paymentIndex = index;

    detailsCell.appendChild(detailsButton);
    row.appendChild(detailsCell);

    table.appendChild(row);
});

        }

        messageElement.textContent =
            `Mostrando ${filteredPayments.length} pago(s) entre ${formatDate(`${startDate}T12:00:00-05:00`)} y ${formatDate(`${endDate}T12:00:00-05:00`)}.`;

    } catch (error) {
        console.error(error);

        messageElement.textContent =
            error.message || 'No se pudo cargar el historial de pagos.';

        table.innerHTML =
            '<tr><td colspan="5">Error al consultar los pagos.</td></tr>';
    }
}

refreshButton.addEventListener('click', loadDashboard);
refreshClientsButton.addEventListener('click', loadClients);

createIncomeView();
loadDashboard();

// ==============================
// NAVEGACIÓN INFERIOR PARA CELULARES
// ==============================
function createMobileNavigation() {
    if (document.getElementById('mobileBottomNav')) return;

    const navigation = document.createElement('nav');
    navigation.id = 'mobileBottomNav';
    navigation.className = 'mobile-bottom-nav';
    navigation.setAttribute('aria-label', 'Navegación principal');

    const items = [
        { view: 'appointments', label: 'Citas', icon: '▦' },
        { view: 'clients', label: 'Clientes', icon: '♙' },
        { view: 'incomes', label: 'Ingresos', icon: 'S/' },
        { view: 'settings', label: 'Config.', icon: '⚙' }
    ];

    items.forEach(item => {
        const link = document.createElement('a');

        link.href = '#';
        link.className = 'nav-link mobile-nav-link';
        link.dataset.view = item.view;
        link.setAttribute('aria-label', item.label);

        link.innerHTML = `
            <span class="mobile-nav-icon" aria-hidden="true">${item.icon}</span>
            <span>${item.label}</span>
        `;

        link.addEventListener('click', event => {
            event.preventDefault();
            showView(item.view);
        });

        navigation.appendChild(link);
    });

    document.body.appendChild(navigation);
}

// ==============================
// ESTILOS DE LAS NUEVAS ACCIONES
// ==============================

(function addAppointmentActionStyles() {
    if (document.getElementById('appointmentActionStyles')) return;

    const style = document.createElement('style');
    style.id = 'appointmentActionStyles';

    style.textContent = `
        .complete-button, .call-client-button {
            display: inline-block;
            margin: 3px;
            padding: 8px 11px;
            border: 0;
            border-radius: 7px;
            background: #c5a13a;
            color: #111;
            font: inherit;
            font-weight: 700;
            text-decoration: none;
            cursor: pointer;
            white-space: nowrap;
        }

        .complete-button:hover, .call-client-button:hover {
            background: #e0bd55;
        }

        .call-client-button {
            background: #244b36;
            color: #e8fff0;
        }

        .call-client-button:hover {
            background: #326447;
        }

        .complete-button:disabled {
            opacity: .6;
            cursor: not-allowed;
        }
    `;

    document.head.appendChild(style);
})();

createMobileNavigation();