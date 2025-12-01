"""
URL configuration for realtime_erp project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/5.2/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.contrib import admin
from django.urls import path
from django.conf import settings
from django.conf.urls.static import static
from app.views import dashboardView, DashboardTrackingView, DashboardTrackingSupView

urlpatterns = [
    path('admin/', admin.site.urls),
    path("dashboard/", dashboardView, name="dashboard"),
    path("DashboardTracking/", DashboardTrackingView.as_view(), name="dashboard_tracking"),
    path("DashboardTrackingUi/", DashboardTrackingSupView.as_view(), name="dashboard_tracking_ui"),
]


if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)

