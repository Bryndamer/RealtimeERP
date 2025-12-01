from django.urls import path
from django.contrib import admin
from .models import *
from .views import reporte_eficiencia

# Register your models here.
@admin.register(RegistroActividad)
class RegistroActividadAdmin(admin.ModelAdmin):
    list_display = ["nombre_pc","proceso","ventana_activa","fecha_inicio","codigo_empleado","nombre_empleado","tipo_app","navegador","created_at","updated_at",]
    list_filter = ["codigo_empleado",]

    def get_urls(self):
        urls = super().get_urls()
        mis_urls = [
            path("reporte_eficiencia_admin", self.admin_site.admin_view(reporte_eficiencia), name="reporte_eficiencia_admin"),
        ]

        return mis_urls + urls

@admin.register(SolicitudImagen)
class SolicitudImagenAdmin(admin.ModelAdmin):
    list_display = ["codigo_empleado","nombre_empleado","imagen_solicitada","created_at","updated_at",]

@admin.register(MensajeEmpleado)
class MensajeEmpleadoAdmin(admin.ModelAdmin):
    list_display = ["codigo_empleado","nombre_empleado","mensaje_enviado","created_at","updated_at",]
