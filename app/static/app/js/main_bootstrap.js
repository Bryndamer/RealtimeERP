function updateClock() {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');

    document.getElementById('clock').textContent = `${hours}:${minutes}:${seconds}`;

    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    const dateStr = now.toLocaleDateString('es-ES', options);
    document.getElementById('date').textContent = dateStr;
}

// Funciones de botones (pueden ser reemplazadas con tus funciones reales)

function cambiarActividad(userId) {
    const user = users.find(u => u.id === userId);
    alert(`Cambiar actividad de ${user.name}...`);
    console.log(`Cambiar actividad para usuario ${userId}`);
}

updateClock();
setInterval(updateClock, 1000);

const socket = new WebSocket("ws://127.0.0.1:8000/ws/activity/");

function enviarMensaje(userId) {
    const sendMensajeClient = {
        "type": "SendMessage",
        "user": userId,
        "message": "Hola mensaje de prueba",
    }
    socket.send(JSON.stringify(sendMensajeClient));
    console.log(`Mensaje enviado a usuario ${userId}`);
}

function solicitarCaptura(userId) {
    const sendMensajeClient = {
        "type": "GetCapture",
        "user": userId,
        "message": "SolicitarCaptura",
    }
    socket.send(JSON.stringify(sendMensajeClient));
    updateImageUser(userId)
}

function updateImageUser(userId) {
    /* let div_destino = document.getElementById("screenshotDiv");

    div_destino.innerHTML = "";

    let image = document.createElement("img");
    image.src = "/media/screenshot.png";
    image.setAttribute("class", "w-100");

    div_destino.append(image); */

    $.ajax({
        type: "POST",
        url: "/DashboardTrackingUi/",
        data: {
            'csrfmiddlewaretoken': $("#csrf_token").val(),
            "user_id": userId,
        },
        success: (response) => {
            $("#screenshotDiv").html(response)
        }
    })
}

var list_user_active = [];

socket.onmessage = (e) => {
    const data = JSON.parse(e.data);

    //document.getElementById("activeUsers").innerHTML = list_user_active.length;

    if (list_user_active.includes(data.user)) {
        let update_process_activity = document.getElementById(`process_${data.user}`);
        let update_window_activity = document.getElementById(`window_${data.user}`);
        let update_lastupdate_activity = document.getElementById(`lasupdate_${data.user}`);

        update_process_activity.innerHTML = data.process
        update_window_activity.innerHTML = data.window
        update_lastupdate_activity.innerHTML = data.timestamp

    } else {

        const user = {
            id: data.user,
            name: data.name,
            account: "jperez",
            code: data.user,
            status: "active",
            process: data.process,
            window: data.window,
            lastUpdate: data.timestamp
        };

        const card = crearUserCard(user);
        document.getElementById("usersContainer").appendChild(card);

        list_user_active.push(data.user);
    }

}

socket.onopen = () => {
    console.log("Conectado al WebSocket");
}

socket.onclose = () => {
    console.log("WebSocket Cerrado");
}

function sendMessageSocket(user) {
    console.log(`usuario: ${user}`);
    document.getElementById("user").value = user;
    /* const sendMensajeClient = {
        "type": "SendMessage",
        "user": user,
        "message": "Hola mensaje de prueba",
    }
    socket.send(JSON.stringify(sendMensajeClient)); */
}

function onSendMessage(){

    let user = document.getElementById("user").value;
    let mensaje = document.getElementById("Mensaje");

    const sendMensajeClient = {
        "type": "SendMessage",
        "user": user,
        "message": mensaje.value,
    }
    socket.send(JSON.stringify(sendMensajeClient));

    const modal = bootstrap.Modal.getInstance(document.getElementById('MensajeAgent'));
    document.getElementById("frmMensaje").reset();
    modal.hide();

}

function crearUserCard(user) {
    // Contenedor principal
    const card = document.createElement("div");
    card.className = "user-card";

    // HEADER
    const header = document.createElement("div");
    header.className = "user-card-header";

    const userInfo = document.createElement("div");
    userInfo.className = "user-info";

    const h5 = document.createElement("h5");
    h5.textContent = user.name;

    const pAccount = document.createElement("p");
    pAccount.innerHTML = `<strong>Cuenta:</strong> ${user.account}`;

    const pCode = document.createElement("p");
    pCode.innerHTML = `<strong>Código:</strong> ${user.code}`;

    userInfo.appendChild(h5);
    userInfo.appendChild(pAccount);
    userInfo.appendChild(pCode);

    const statusBadge = document.createElement("span");
    statusBadge.className = `status-badge ${user.status === "active" ? "status-active" : "status-inactive"}`;
    statusBadge.innerHTML = `
        <span class="status-dot ${user.status === "active" ? "status-dot-active" : "status-dot-inactive"}"></span>
        ${user.status === "active" ? "Activo" : "Inactivo"}
    `;

    header.appendChild(userInfo);
    header.appendChild(statusBadge);

    // BODY
    const body = document.createElement("div");
    body.className = "user-card-body";

    const section1 = crearSeccion("Proceso Actual", user.process, `process_${user.code}`);
    const section2 = crearSeccion("Ventana Activa", user.window, `window_${user.code}`);
    const section3 = crearSeccion("Última Actualización", user.lastUpdate, `lasupdate_${user.code}`);

    body.appendChild(section1);
    body.appendChild(section2);
    body.appendChild(section3);

    // FOOTER
    const footer = document.createElement("div");
    footer.className = "user-card-footer";

    const btnMsg = document.createElement("button");
    btnMsg.setAttribute("data-bs-toggle", "modal");
    btnMsg.setAttribute("data-bs-target", "#MensajeAgent");
    btnMsg.className = "btn-action";
    btnMsg.textContent = "📨 Mensaje";
    btnMsg.onclick = () => sendMessageSocket(user.id);

    const btnCambiar = document.createElement("button");
    btnCambiar.className = "btn-action";
    btnCambiar.textContent = "🔄 Cambiar";
    btnCambiar.onclick = () => cambiarActividad(user.id);

    const btnCaptura = document.createElement("button");
    btnCaptura.setAttribute("data-bs-toggle", "modal");
    btnCaptura.setAttribute("data-bs-target", "#GetScreenShot");
    btnCaptura.className = "btn-action btn-danger-alt";
    btnCaptura.textContent = "📸 Captura";
    btnCaptura.onclick = () => solicitarCaptura(user.id);

    footer.appendChild(btnMsg);
    footer.appendChild(btnCambiar);
    footer.appendChild(btnCaptura);

    // ARMAR TARJETA
    card.appendChild(header);
    card.appendChild(body);
    card.appendChild(footer);

    return card;
}

// Función auxiliar para crear secciones
function crearSeccion(label, content, user_id) {
    const section = document.createElement("div");
    section.className = "activity-section";

    const lbl = document.createElement("div");
    lbl.className = "activity-label";
    lbl.textContent = label;

    const cnt = document.createElement("div");
    cnt.className = "activity-content";
    cnt.id = user_id;
    cnt.textContent = content;

    section.appendChild(lbl);
    section.appendChild(cnt);

    return section;
}