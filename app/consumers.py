import os
import base64
import json
from django.core.files.base import ContentFile
from asgiref.sync import sync_to_async
from datetime import datetime
from channels.generic.websocket import AsyncWebsocketConsumer

from .models import *

class ActivityConsumer(AsyncWebsocketConsumer):

    async def connect(self):
        self.group_name = "activity_group"

        await self.channel_layer.group_add(
            self.group_name,
            self.channel_name
        )

        await self.accept()

    async def disconnect(self, close_code):
        await self.channel_layer.group_discard(
            self.group_name,
            self.channel_name
        )

    async def receive(self, text_data=None, bytes_data=None):

        info_message = json.loads(text_data)

        if "imageBase64" in info_message:
            fecha_hoy = datetime.now()
            print("nueva imagen", info_message.get("machine"), "-", info_message.get("user_code"))

            file_name = f'screenshot_{info_message.get("user_code")}_{fecha_hoy.strftime("%d_%m_%Y__%H_%M_%S")}.png'
            file_path = os.path.join('captures', file_name)
            # file_path = os.path.join('captures', f'screenshot.png')
            os.makedirs('captures', exist_ok=True)
            image_base64 = info_message.get("imageBase64")
            image_bytes = base64.b64decode(image_base64)

            image_file = ContentFile(image_bytes, name=file_name)
            with open(file_path, 'wb') as f:
                f.write(image_bytes)

            nuevo_solicitud_imagen = SolicitudImagen(
                codigo_empleado = info_message.get("user_code"),
                nombre_empleado = "TBE",
                imagen_solicitada = image_file
            )

            await sync_to_async(nuevo_solicitud_imagen.save)()

            print(f"Imagenes guardada en {file_path}")
        else:
            data = json.loads(text_data)
            print(f"Actividad recibida: {data}")
            if "type" in data:
                match data.get("type"):
                    case "SendMessage":

                        nuevo_send_message = MensajeEmpleado(
                            codigo_empleado = data.get("user"),
                            nombre_empleado = "TBE",
                            mensaje_enviado = data.get("message"),
                        )

                        await sync_to_async(nuevo_send_message.save)()

                        await self.channel_layer.group_send(
                            self.group_name,
                            {
                                "type": "send_message",
                                "message": json.dumps({
                                    "type": "mensaje_pantalla",
                                    "user": data.get("user"),
                                    "message": data.get("message"),
                                })
                            }
                        )
                    case "GetCapture":
                        await self.channel_layer.group_send(
                            self.group_name,
                            {
                                "type": "send_message",
                                "message": json.dumps({
                                    "type": "get_captura_pantalla",
                                    "user": data.get("user"),
                                    "message": "Obtener Captura",
                                })
                            }
                        )
            else:

                nuevo_registro_activadad = RegistroActividad(
                    nombre_pc=data.get("pc_name"),
                    proceso=data.get("process"),
                    ventana_activa=data.get("window"),
                    fecha_inicio=data.get("timestamp"),
                    codigo_empleado=data.get("user"),
                    nombre_empleado=data.get("name"),
                    tipo_app=data.get("type_activity"),
                    navegador=True
                )
                await sync_to_async(nuevo_registro_activadad.save)()

                await self.channel_layer.group_send(
                    self.group_name,
                    {
                        "type": "send_activity",
                        "message": json.dumps({
                            "process": data.get("process"),
                            "window": data.get("window"),
                            "timestamp": data.get("timestamp"),
                            "user": data.get("user"),
                            "name": data.get("name"),
                        })
                    }
                )


    
    async def send_activity(self, event):
        message = event["message"]
        await self.send(text_data=message)

    async def send_message(self, event):
        message = event["message"]
        await self.send(text_data=message)