from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin
from django.db import models
import uuid


class UserManager(BaseUserManager):
    def create_user(self, email, password=None, **extra):
        if not email:
            raise ValueError("Email is required")
        email = self.normalize_email(email)
        user = self.model(email=email, **extra)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **extra):
        extra.setdefault("role", "admin")
        extra.setdefault("is_staff", True)
        extra.setdefault("is_superuser", True)
        return self.create_user(email, password, **extra)


class User(AbstractBaseUser, PermissionsMixin):
    class Role(models.TextChoices):
        CUSTOMER   = "customer",   "Customer"
        ADMIN      = "admin",      "Admin"
        MANAGER    = "manager",    "Manager"
        AGENT      = "agent",      "Support Agent"
        ACCOUNTANT = "accountant", "Accountant"

    id               = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    email            = models.EmailField(unique=True)
    full_name        = models.CharField(max_length=100)
    phone            = models.CharField(max_length=20, blank=True)
    role             = models.CharField(max_length=20, choices=Role.choices, default=Role.CUSTOMER)

    # Driver licence
    license_number   = models.CharField(max_length=50, blank=True, null=True, unique=True)
    license_expiry   = models.DateField(null=True, blank=True)
    license_verified = models.BooleanField(default=False)

    # Loyalty / blacklist
    loyalty_points   = models.PositiveIntegerField(default=0)
    is_blacklisted   = models.BooleanField(default=False)
    blacklist_reason = models.TextField(blank=True)

    avatar_url        = models.TextField(blank=True)
    license_photo_url = models.TextField(blank=True)
    is_active        = models.BooleanField(default=True)
    is_staff         = models.BooleanField(default=False)
    created_at       = models.DateTimeField(auto_now_add=True)
    updated_at       = models.DateTimeField(auto_now=True)

    USERNAME_FIELD  = "email"
    REQUIRED_FIELDS = ["full_name"]

    objects = UserManager()

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.full_name} <{self.email}>"

    @property
    def is_admin_role(self):
        return self.role in (self.Role.ADMIN, self.Role.MANAGER)
