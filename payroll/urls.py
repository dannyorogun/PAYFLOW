from django.urls import path
from .views import AdminPayoutListView, CreatePayoutRequestView, AdminUpdatePayoutView, DashboardView, ExportPayoutCSVView, TransactionHistoryView, AdminSummaryView

urlpatterns = [
    path("request/", CreatePayoutRequestView.as_view(), name="payout-request"),
    path("admin/<int:pk>/", AdminUpdatePayoutView.as_view()),
    path("dashboard/", DashboardView.as_view(), name="dashboard"),
    path("transactions/", TransactionHistoryView.as_view()),
    path("admin/summary/", AdminSummaryView.as_view()),
    path("admin/payouts/", AdminPayoutListView.as_view()),
    path("admin/export/", ExportPayoutCSVView.as_view())
]
