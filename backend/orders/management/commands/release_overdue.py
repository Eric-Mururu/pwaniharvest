from datetime import timedelta

from django.core.management.base import BaseCommand
from django.db import transaction
from django.utils import timezone

from orders.models import Dispute, Order
from payments.models import Payment


class Command(BaseCommand):
    help = "Release held payments for orders delivered more than 48 hours ago."

    def handle(self, *args, **options):
        cutoff = timezone.now() - timedelta(hours=48)

        overdue = Order.objects.filter(
            status=Order.Status.DELIVERED,
            delivered_at__lt=cutoff,
            payment__status=Payment.Status.HELD,
        ).exclude(disputes__status=Dispute.Status.OPEN)

        released = 0
        for order in overdue:
            with transaction.atomic():
                order.status = Order.Status.FULFILLED
                order.save()
                order.payment.status = Payment.Status.RELEASED
                order.payment.save()
            released += 1

        self.stdout.write(self.style.SUCCESS(f"Released {released} order(s)."))