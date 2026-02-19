from django.db.models.signals import post_save
from django.dispatch import receiver
from django.core.mail import send_mail
from django.conf import settings
from .models import Alert, Notification
from servers.models import Server
from accounts.models import CustomUser

@receiver(post_save, sender=Alert)
def alert_post_save(sender, instance, created, **kwargs):
    # Determine recipients (example: all superusers, or customize as needed)
    recipients = list(CustomUser.objects.filter(is_superuser=True, is_active=True).values_list('email', flat=True))
    if not recipients:
        return

    # Notification message
    alert_message = f"Alert: {instance.alert_type}\nSeverity: {instance.severity}\nServer: {instance.server.name}\nMessage: {instance.message}\nStatus: {instance.status}"

    # Only create notification/email on creation or status change
    if created:
        notif_type = 'created'
        notif_text = f"New alert created: {instance.alert_type} on {instance.server.name}"
    else:
        notif_type = f'status_{instance.status}'
        notif_text = f"Alert {instance.alert_type} on {instance.server.name} status changed to {instance.status}"

    # In-app notification
    Notification.objects.create(
        user=CustomUser.objects.filter(is_superuser=True).first(),  # Or loop for all
        alert=instance,
        notification_type='in_app',
        message=notif_text
    )

    # Email notification
    try:
        send_mail(
            subject=f"[Facility Monitoring] {notif_text}",
            message=alert_message,
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=recipients,
            fail_silently=False,
        )
        # Optionally, create a Notification object of type 'email' for tracking
        Notification.objects.create(
            user=CustomUser.objects.filter(is_superuser=True).first(),
            alert=instance,
            notification_type='email',
            message=notif_text
        )
    except Exception as e:
        # Log error (print for now)
        print(f"Failed to send alert email: {e}")
