from django.urls import path
from .views import ChatRoomListCreateView, ChatRoomDetailView, MessageListView, MarkReadView

urlpatterns = [
    path("rooms/",                           ChatRoomListCreateView.as_view(), name="room-list"),
    path("rooms/<uuid:pk>/",                 ChatRoomDetailView.as_view(),     name="room-detail"),
    path("rooms/<uuid:room_pk>/messages/",   MessageListView.as_view(),        name="message-list"),
    path("rooms/<uuid:room_pk>/read/",       MarkReadView.as_view(),           name="mark-read"),
]
