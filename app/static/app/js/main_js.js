// Actualizar hora en tiempo real
function updateTime() {
    const now = new Date();
    const timeString = now.toLocaleTimeString('es-ES', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });
    document.getElementById('currentTime').textContent = timeString;
}

// Actualizar hora cada segundo
setInterval(updateTime, 1000);
updateTime(); // Llamar al inicio

// Simular actualización de actividades (opcional)
document.querySelectorAll('.action-button').forEach(button => {
    button.addEventListener('click', function () {
        console.log('Botón clickeado:', this.textContent);
        // Aquí puedes agregar tu lógica de interacción
    });
});

const socket = new WebSocket("ws://127.0.0.1:8000/ws/activity/");

var list_user_active = [];

socket.onmessage = (e) => {
    const data = JSON.parse(e.data);

    document.getElementById("activeUsers").innerHTML = list_user_active.length;

    if (list_user_active.includes(data.user)){
        let update_process_activity = document.getElementById(`process_${data.user}`);
        let update_window_activity = document.getElementById(`window_${data.user}`);

        update_process_activity.innerHTML = data.process
        update_window_activity.innerHTML = data.window
    }else{

        const user = createUserCard({
            initials: 'CM',
            name: data.name,
            account: 'CMORALES001',
            code: data.user,
            statusText: 'En línea',
            isActive: true,
            currentProcess: data.process,
            activeWindow: data.window,
            connectedTime: '03:45:22',
            lastUpdate: data.timestamp,
            user: data.user,
        });
    
        const gridUser = document.getElementById("userGridDiv");
    
        gridUser.appendChild(user);
        list_user_active.push(data.user);
    }

}

socket.onopen = () => {
    console.log("Conectado al WebSocket");
}

socket.onclose = () => {
    console.log("WebSocket Cerrado");
}

function sendMessageSocket(user){
    console.log(`usuario: ${user}`);
    const sendMensajeClient = {
        "type": "SendMessage",
        "user": user,
        "message": "Hola mensaje de prueba",
    }
    socket.send(JSON.stringify(sendMensajeClient));
}

function createUserCard({
    initials,
    name,
    account,
    code,
    statusText,
    isActive,
    currentProcess,
    activeWindow,
    connectedTime,
    lastUpdate,
    user
}) {
    // Crear contenedor principal
    const userCard = document.createElement('div');
    userCard.classList.add('user-card');

    // ======================
    // HEADER
    // ======================
    const header = document.createElement('div');
    header.classList.add('user-card-header');

    // --- user-info ---
    const userInfo = document.createElement('div');
    userInfo.classList.add('user-info');

    // Avatar
    const avatar = document.createElement('div');
    avatar.classList.add('user-avatar');
    avatar.textContent = initials;

    // Detalles del usuario
    const userDetails = document.createElement('div');
    userDetails.classList.add('user-details');

    // Nombre
    const userName = document.createElement('div');
    userName.classList.add('user-name');
    userName.textContent = name;

    // Cuenta
    const userMeta1 = document.createElement('div');
    userMeta1.classList.add('user-meta');
    userMeta1.textContent = `Cuenta: ${account}`;

    // Código
    const userMeta2 = document.createElement('div');
    userMeta2.classList.add('user-meta');
    userMeta2.textContent = `Código: ${code}`;

    // Estado
    const userStatus = document.createElement('div');
    userStatus.classList.add('user-status');
    if (isActive) userStatus.classList.add('active');

    const statusDot = document.createElement('div');
    statusDot.classList.add('status-dot');
    if (isActive) statusDot.classList.add('active');

    userStatus.appendChild(statusDot);
    userStatus.appendChild(document.createTextNode(` ${statusText}`));

    // Agregar detalles
    userDetails.appendChild(userName);
    userDetails.appendChild(userMeta1);
    userDetails.appendChild(userMeta2);
    userDetails.appendChild(userStatus);

    // Agregar avatar + detalles
    userInfo.appendChild(avatar);
    userInfo.appendChild(userDetails);

    // Badge
    const userBadge = document.createElement('div');
    userBadge.classList.add('user-status-badge');
    if (isActive) userBadge.classList.add('active');
    userBadge.textContent = isActive ? '✓' : '⏸';

    header.appendChild(userInfo);
    header.appendChild(userBadge);

    // ======================
    // CONTENT
    // ======================
    const content = document.createElement('div');
    content.classList.add('user-card-content');

    // Proceso actual
    const activitySection1 = document.createElement('div');
    activitySection1.classList.add('activity-section');

    const activityLabel1 = document.createElement('div');
    activityLabel1.classList.add('activity-label');
    activityLabel1.textContent = 'Proceso Actual';

    const activityDetail1 = document.createElement('div');
    activityDetail1.id = `process_${user}`;
    activityDetail1.classList.add('activity-detail');
    activityDetail1.textContent = currentProcess;

    activitySection1.appendChild(activityLabel1);
    activitySection1.appendChild(activityDetail1);

    // Ventana activa
    const activitySection2 = document.createElement('div');
    activitySection2.classList.add('activity-section');

    const activityLabel2 = document.createElement('div');
    activityLabel2.classList.add('activity-label');
    activityLabel2.textContent = 'Ventana Activa';

    const activityDetail2 = document.createElement('div');
    activityDetail2.id = `window_${user}`;
    activityDetail2.classList.add('activity-detail', 'secondary');
    activityDetail2.textContent = activeWindow;

    activitySection2.appendChild(activityLabel2);
    activitySection2.appendChild(activityDetail2);

    // Time Info
    const timeInfo = document.createElement('div');
    timeInfo.classList.add('time-info');

    const timeLabel = document.createElement('span');
    timeLabel.classList.add('time-info-label');
    timeLabel.textContent = `Tiempo conectado: ${connectedTime}`;

    const lastUpdateSpan = document.createElement('span');
    lastUpdateSpan.textContent = `Última actualización: ${lastUpdate}`;

    timeInfo.appendChild(timeLabel);
    timeInfo.appendChild(lastUpdateSpan);

    // Agregar contenido
    content.appendChild(activitySection1);
    content.appendChild(activitySection2);
    content.appendChild(timeInfo);

    // ======================
    // ACTIONS
    // ======================
    const actions = document.createElement('div');
    actions.classList.add('user-card-actions');

    const btnMessage = document.createElement('button');
    btnMessage.id = "btnAction";
    btnMessage.setAttribute("onclick", `sendMessageSocket('${user}')`);
    btnMessage.classList.add('action-button');
    btnMessage.textContent = '💬 Mensaje';

    const btnCapture = document.createElement('button');
    btnCapture.classList.add('action-button', 'primary');
    btnCapture.textContent = '📸 Captura';

    const btnActivity = document.createElement('button');
    btnActivity.classList.add('action-button', 'danger');
    btnActivity.textContent = '⚙️ Actividad';

    actions.appendChild(btnMessage);
    actions.appendChild(btnCapture);
    actions.appendChild(btnActivity);

    // ======================
    // ENSAMBLAR TODO
    // ======================
    userCard.appendChild(header);
    userCard.appendChild(content);
    userCard.appendChild(actions);

    return userCard;
}
