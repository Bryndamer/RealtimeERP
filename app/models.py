from django.db import models

# Create your models here.
class RegistroActividad(models.Model):
    TIPO_APP_CHOICES = (
        (1, "Productiva"),
        (2, "Auxiliares"),
        (3, "Inproductiva"),
    )

    nombre_pc = models.CharField(max_length=255)
    proceso = models.CharField(max_length=255)
    ventana_activa = models.CharField(max_length=255)
    fecha_inicio = models.DateTimeField()
    codigo_empleado = models.CharField(max_length=50)
    nombre_empleado = models.CharField(max_length=255)
    tipo_app = models.IntegerField(choices=TIPO_APP_CHOICES)
    navegador = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.nombre_pc} - {self.nombre_empleado}"


class SolicitudImagen(models.Model):
    codigo_empleado = models.CharField(max_length=50)
    nombre_empleado = models.CharField(max_length=255)
    imagen_solicitada = models.FileField(upload_to='imagenes_solicitadas/')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.codigo_empleado} - {self.nombre_empleado}"
    

class MensajeEmpleado(models.Model):
    codigo_empleado = models.CharField(max_length=50)
    nombre_empleado = models.CharField(max_length=255)
    mensaje_enviado = models.TextField()  # Texto grande
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.codigo_empleado} - {self.nombre_empleado}"

