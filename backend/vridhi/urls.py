from pathlib import Path
from django.urls import path, include, re_path
from django.http import FileResponse, JsonResponse, Http404
from django.conf import settings

DIST = (settings.BASE_DIR.parent / 'frontend' / 'dist').resolve()

def health(request):
    return JsonResponse({'status':'ok'})

def spa(request, route=''):
    if request.method not in ('GET','HEAD') or route.startswith(('api/', 'static/', 'media/')):
        raise Http404
    candidate=(DIST / route).resolve()
    if not candidate.is_relative_to(DIST):
        raise Http404
    if candidate.is_file():
        return FileResponse(candidate.open('rb'))
    if (DIST / 'index.html').is_file():
        return FileResponse((DIST / 'index.html').open('rb'), content_type='text/html')
    raise Http404('Frontend not built')

urlpatterns = [
    path('health', health),
    path('api/auth/', include('users.urls')),
    path('api/mentors/', include('courses.mentor_urls')),
    path('api/batches/', include('courses.urls')),
    path('api/enrollments/', include('courses.enrollment_urls')),
    path('api/wellness/', include('mental_health.urls')),
    path('api/legacy/', include('legacy.urls')),
    path('api/payments/', include('payments.urls')),
    path('api/admin/', include('users.admin_urls')),
    re_path(r'^(?P<route>.*)$', spa),
]
