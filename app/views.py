import os
import time
from django.contrib.admin.views.decorators import staff_member_required
from django.contrib import admin
from django.conf import settings
from django.shortcuts import render
from django.views import View

def dashboardView(request):
    return render(request, 'dashboard.html')

@staff_member_required
def reporte_eficiencia(request):
    contexto = dict(
        admin.site.each_context(request),
        titulo="Mi Vista Personalizada",
    )

    return render(request, "admin/efficenty_report.html", contexto)

#diseño de dashboard anterior
class DashboardTrackingView(View):

    def get(self, request):
        return render(request, "dashboard_ui.html", {})

# Dashboard Supervisor
class DashboardTrackingSupView(View):

    def get(self, request):
        return render(request, "dashboard_bootstrap.html", {})
    
    def post(self, request, *args, **kwargs):
        codigo_empleado = request.POST.get("user_id")
        print("obteniendo codigo de empleado:", codigo_empleado)
        #tiempo de espera para captura
        time.sleep(2)
        # buscar carpeta
        carpeta = os.path.join(settings.MEDIA_ROOT)
        archivos = [os.path.join(carpeta, f) for f in os.listdir(carpeta) if f.endswith(('.png', '.jpg')) and codigo_empleado in f]

        if archivos:
            archivos.sort(key=os.path.getmtime, reverse=True)
            imagen_mas_reciente = archivos[0]

            imagen_url = imagen_mas_reciente.replace(settings.MEDIA_ROOT, settings.MEDIA_URL)
            return render(request, 'partials/recent_capture.html', {'image_url': imagen_url})
        else:
            return render(request, 'partials/recent_capture.html', {'image_url': None})